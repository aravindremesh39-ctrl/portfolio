import fs from 'fs';
import { parse as parseUrl } from 'url';
import { generateToken, signSessionToken } from './authHelper.js';
import {
  getPublishedData,
  getDraftData,
  saveDraftData,
  publishData,
  revertDraftData,
  resetToDefaultData,
  verifyAdminCredentials,
  updateAuthPassword,
  saveSession,
  getSession,
  destroySession,
  isReadOnlyEnvironment
} from './dataManager.js';
import {
  listMedia,
  saveMediaFile,
  deleteMediaFile,
  appendMediaChunk,
  assembleMediaChunks,
  getMediaFilePath,
  getMimeType,
  getMediaType,
  formatBytes
} from './mediaManager.js';
import {
  getGithubConfig,
  testGithubConnection,
  getDeploymentStatus,
  publishToGithub,
  saveGithubConfigLocally,
  uploadMediaToGithub,
  listGithubAssets,
  fetchRemotePortfolioJson
} from './githubService.js';
import {
  getGeminiApiKey,
  saveGeminiConfigLocally,
  analyzeProjectImages
} from './aiService.js';
import {
  trackVisitorEvent,
  getAnalyticsReport,
  resetAnalyticsStore
} from './analyticsManager.js';

const MAX_JSON_BODY = 60 * 1024 * 1024;    // 60 MB for legacy base64 uploads
const MAX_BINARY_BODY = 150 * 1024 * 1024; // 150 MB for streaming binary video uploads

// Read raw Buffer from incoming request
function parseRawBody(req, maxBytes = MAX_BINARY_BODY) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error(`Upload exceeds maximum allowed size (${Math.round(maxBytes / (1024 * 1024))}MB).`));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// Helper to parse JSON body
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > MAX_JSON_BODY) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

// Helper to respond with JSON
function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Filename, X-Upload-Id, X-Chunk-Index, X-Total-Chunks');
  res.end(JSON.stringify(data));
}

// Extract auth token from header or cookie
function extractToken(req) {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  const cookieHeader = req.headers['cookie'];
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map(c => c.trim());
    for (const c of cookies) {
      if (c.startsWith('admin_token=')) {
        return c.substring('admin_token='.length);
      }
    }
  }
  return null;
}

// Auth middleware check
function requireAuth(req, res) {
  const token = extractToken(req);
  if (!token) {
    sendJson(res, 401, { error: 'Authentication required' });
    return null;
  }
  const session = getSession(token);
  if (!session) {
    sendJson(res, 401, { error: 'Session expired or invalid' });
    return null;
  }
  return { token, session };
}

export async function handleApiRequest(req, res) {
  const parsed = parseUrl(req.url, true);
  const pathname = parsed.pathname;
  const method = req.method;

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Filename, X-Upload-Id, X-Chunk-Index, X-Total-Chunks');
    return res.end();
  }

  try {
    // ── Public Routes ────────────────────────────────────────────────────────

    // GET /api/portfolio
    if (method === 'GET' && pathname === '/api/portfolio') {
      const isPreview = parsed.query.preview === 'true';
      if (isPreview) {
        const token = extractToken(req);
        if (token && getSession(token)) {
          const draft = await getDraftData();
          return sendJson(res, 200, draft);
        }
      }
      if (isReadOnlyEnvironment()) {
        const remote = await fetchRemotePortfolioJson();
        if (remote) return sendJson(res, 200, remote);
      }
      const published = await getPublishedData();
      return sendJson(res, 200, published);
    }

    // GET /api/media/file/:filename (serves temp or newly uploaded files, supporting video byte ranges)
    if (method === 'GET' && pathname.startsWith('/api/media/file/')) {
      const fileName = pathname.replace('/api/media/file/', '');
      const diskPath = getMediaFilePath(fileName);
      if (!diskPath) {
        res.statusCode = 404;
        return res.end('Asset not found');
      }

      const stat = fs.statSync(diskPath);
      const mime = getMimeType(diskPath);
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
        const chunksize = (end - start) + 1;
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', chunksize);
        res.setHeader('Content-Type', mime);
        return fs.createReadStream(diskPath, { start, end }).pipe(res);
      } else {
        res.statusCode = 200;
        res.setHeader('Content-Length', stat.size);
        res.setHeader('Content-Type', mime);
        res.setHeader('Accept-Ranges', 'bytes');
        return fs.createReadStream(diskPath).pipe(res);
      }
    }

    // POST /api/auth/login
    if (method === 'POST' && pathname === '/api/auth/login') {
      const { username, password } = await parseJsonBody(req);
      const verifiedUser = verifyAdminCredentials(username, password);

      if (!verifiedUser) {
        return sendJson(res, 401, { error: 'Invalid username or password' });
      }

      // Sign stateless HMAC token (works seamlessly across serverless containers + local server)
      const token = signSessionToken(verifiedUser, 48);
      saveSession(token, verifiedUser);

      res.setHeader('Set-Cookie', `admin_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=172800`);
      return sendJson(res, 200, {
        success: true,
        token,
        user: verifiedUser
      });
    }

    // POST /api/auth/logout
    if (method === 'POST' && pathname === '/api/auth/logout') {
      const token = extractToken(req);
      if (token) destroySession(token);
      res.setHeader('Set-Cookie', 'admin_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT');
      return sendJson(res, 200, { success: true });
    }

    // GET /api/auth/me
    if (method === 'GET' && pathname === '/api/auth/me') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      return sendJson(res, 200, { user: authResult.session });
    }

    // POST /api/analytics/track (Public privacy-conscious visitor & pageview tracker)
    if (method === 'POST' && pathname === '/api/analytics/track') {
      const body = await parseJsonBody(req).catch(() => ({}));
      const result = trackVisitorEvent({
        visitorId: body.visitorId,
        path: body.path,
        referrer: body.referrer,
        screenWidth: body.screenWidth,
        eventType: body.eventType || 'pageview',
        headers: req.headers
      });
      return sendJson(res, 200, { ok: true, ...result });
    }

    // ── Protected Admin Routes ───────────────────────────────────────────────

    // POST /api/auth/change-password
    if (method === 'POST' && pathname === '/api/auth/change-password') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { currentPassword, newPassword } = await parseJsonBody(req);

      if (!verifyAdminCredentials(authResult.session.username, currentPassword)) {
        return sendJson(res, 400, { error: 'Current password is incorrect' });
      }

      if (!newPassword || newPassword.length < 6) {
        return sendJson(res, 400, { error: 'New password must be at least 6 characters long' });
      }

      updateAuthPassword(newPassword);
      return sendJson(res, 200, { success: true, message: 'Password updated successfully' });
    }

    // GET /api/admin/portfolio/draft
    if (method === 'GET' && pathname === '/api/admin/portfolio/draft') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      // If serverless & no local draft yet, sync latest from GitHub
      if (isReadOnlyEnvironment()) {
        const existingDraft = await getDraftData();
        if (!existingDraft?.settings?.hasUnpublishedChanges) {
          const remote = await fetchRemotePortfolioJson();
          if (remote) return sendJson(res, 200, remote);
        }
      }
      const draft = await getDraftData();
      return sendJson(res, 200, draft);
    }

    // POST /api/admin/portfolio/save-draft
    if (method === 'POST' && pathname === '/api/admin/portfolio/save-draft') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const payload = await parseJsonBody(req);
      const updated = await saveDraftData(payload);
      return sendJson(res, 200, { success: true, data: updated });
    }

    // POST /api/admin/portfolio/publish
    if (method === 'POST' && pathname === '/api/admin/portfolio/publish') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const body = await parseJsonBody(req).catch(() => ({}));
      const commitMsg = body.commitMessage || 'Update portfolio content from admin dashboard';
      const incomingData = body.data && typeof body.data === 'object' ? body.data : null;

      // Basic server-side content validation
      if (incomingData && (!incomingData.personalInfo || !incomingData.personalInfo.name?.trim())) {
        return sendJson(res, 400, { error: 'Validation error: Display Name cannot be empty.' });
      }

      const published = await publishData(incomingData);

      // Push directly to GitHub to trigger automatic Vercel build
      const ghConfig = getGithubConfig();
      let githubResult = null;
      let githubError = null;

      if (ghConfig.token) {
        try {
          githubResult = await publishToGithub({
            contentJson: published,
            commitMessage: commitMsg
          });
        } catch (err) {
          console.error('GitHub Publish Error:', err);
          githubError = err.message;
          const status = err.status === 409 ? 409 : 500;
          return sendJson(res, status, {
            success: false,
            error: `GitHub publish failed: ${err.message}`,
            data: published,
            hasGithubIntegration: true
          });
        }
      }

      const hasGithub = !!ghConfig.token;
      let message = 'Saved locally. Configure GITHUB_TOKEN in Settings to enable automatic Vercel deployments.';
      if (githubResult?.skippedCommit) {
        message = githubResult.message;
      } else if (githubResult) {
        message = 'Published to GitHub! Vercel deployment triggered automatically.';
      }

      return sendJson(res, 200, {
        success: true,
        message,
        data: published,
        github: githubResult,
        githubError,
        hasGithubIntegration: hasGithub
      });
    }

    // POST /api/admin/portfolio/revert
    if (method === 'POST' && pathname === '/api/admin/portfolio/revert') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const reverted = await revertDraftData();
      return sendJson(res, 200, { success: true, message: 'Draft reverted to published version', data: reverted });
    }

    // POST /api/admin/portfolio/reset-default
    if (method === 'POST' && pathname === '/api/admin/portfolio/reset-default') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const reset = await resetToDefaultData();
      return sendJson(res, 200, { success: true, message: 'Portfolio reset to default state', data: reset });
    }

    // ── GitHub & Vercel Publishing Management Routes ────────────────────────

    // GET /api/admin/github/status
    if (method === 'GET' && pathname === '/api/admin/github/status') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const status = await testGithubConnection();
      return sendJson(res, 200, status);
    }

    // GET /api/admin/github/deployment
    if (method === 'GET' && pathname === '/api/admin/github/deployment') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const deployment = await getDeploymentStatus();
      return sendJson(res, 200, deployment);
    }

    // POST /api/admin/github/config
    if (method === 'POST' && pathname === '/api/admin/github/config') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { token, owner, repo, branch } = await parseJsonBody(req);
      saveGithubConfigLocally({ token, owner, repo, branch });
      const connection = await testGithubConnection();
      return sendJson(res, 200, { success: true, connection });
    }

    // ── AI Project Content Generation Routes ─────────────────────────────────

    // GET /api/admin/ai/status
    if (method === 'GET' && pathname === '/api/admin/ai/status') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      return sendJson(res, 200, { configured: !!getGeminiApiKey() });
    }

    // POST /api/admin/ai/config
    if (method === 'POST' && pathname === '/api/admin/ai/config') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { apiKey } = await parseJsonBody(req);
      const status = saveGeminiConfigLocally(apiKey);
      return sendJson(res, 200, { success: true, ...status });
    }

    // POST /api/admin/ai/analyze-project
    if (method === 'POST' && pathname === '/api/admin/ai/analyze-project') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { imageUrls, hintTitle } = await parseJsonBody(req);
      const generated = await analyzeProjectImages({ imageUrls, hintTitle });
      return sendJson(res, 200, { success: true, generated });
    }

    // ── Protected Website Analytics Routes ──────────────────────────────────

    // GET /api/admin/analytics?range=7d|30d|90d|custom&start=YYYY-MM-DD&end=YYYY-MM-DD
    if (method === 'GET' && pathname === '/api/admin/analytics') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const report = getAnalyticsReport({
        range: parsed.query.range || '7d',
        start: parsed.query.start || '',
        end: parsed.query.end || ''
      });
      return sendJson(res, 200, report);
    }

    // POST /api/admin/analytics/reset
    if (method === 'POST' && pathname === '/api/admin/analytics/reset') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      resetAnalyticsStore();
      return sendJson(res, 200, { success: true, message: 'Analytics data cleared' });
    }

    // ── Media Management Routes ─────────────────────────────────────────────

    // GET /api/admin/media
    if (method === 'GET' && pathname === '/api/admin/media') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const localFiles = listMedia();

      // Merge with GitHub remote public/assets on read-only serverless environment
      if (isReadOnlyEnvironment()) {
        const ghFiles = await listGithubAssets();
        const localNames = new Set(localFiles.map((f) => f.name));
        for (const gh of ghFiles) {
          if (!localNames.has(gh.name)) {
            const ext = gh.name.includes('.') ? gh.name.split('.').pop().toUpperCase() : '';
            localFiles.push({
              id: gh.name,
              name: gh.name,
              url: `/assets/${encodeURIComponent(gh.name)}`,
              previewUrl: gh.download_url || `/assets/${encodeURIComponent(gh.name)}`,
              path: `/assets/${gh.name}`,
              size: gh.size || 0,
              sizeFormatted: formatBytes(gh.size || 0),
              type: getMediaType(gh.name),
              mimeType: getMimeType(gh.name),
              extension: ext,
              modified: new Date().toISOString(),
              source: 'github'
            });
          }
        }
      }

      return sendJson(res, 200, { files: localFiles });
    }

    // POST /api/admin/media/upload-chunk (for chunked video uploads cleanly overcoming Vercel 4.5MB body cap)
    if (method === 'POST' && pathname === '/api/admin/media/upload-chunk') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;

      const uploadId = req.headers['x-upload-id'] || parsed.query.uploadId;
      const chunkIndex = parseInt(req.headers['x-chunk-index'] ?? parsed.query.chunkIndex, 10);
      const totalChunks = parseInt(req.headers['x-total-chunks'] ?? parsed.query.totalChunks, 10);
      const rawFilename = req.headers['x-filename'] || parsed.query.filename;
      const filename = rawFilename ? decodeURIComponent(rawFilename) : '';

      if (!uploadId || Number.isNaN(chunkIndex) || Number.isNaN(totalChunks) || !filename) {
        return sendJson(res, 400, { error: 'Missing required chunk upload headers (x-upload-id, x-chunk-index, x-total-chunks, x-filename).' });
      }

      const chunkBuf = await parseRawBody(req, 5 * 1024 * 1024);
      appendMediaChunk(uploadId, chunkIndex, chunkBuf);

      if (chunkIndex < totalChunks - 1) {
        return sendJson(res, 200, { success: true, chunkIndex, completed: false });
      }

      // Final chunk received -> assemble file & verify integrity
      const saved = assembleMediaChunks(uploadId, filename, totalChunks);

      // If running on Vercel read-only FS, also commit directly to GitHub so file persists
      if (isReadOnlyEnvironment()) {
        const ghConfig = getGithubConfig();
        if (!ghConfig.token) {
          return sendJson(res, 400, {
            error: 'Server filesystem is read-only. Configure GITHUB_TOKEN in Vercel Environment Variables to store uploaded videos/images in your repository.'
          });
        }
        const ghUpload = await uploadMediaToGithub({ filename: saved.name, buffer: saved.buffer });
        saved.committedToGithub = true;
        saved.github = ghUpload;
        saved.previewUrl = `/api/media/file/${encodeURIComponent(saved.name)}`;
      }

      const { buffer: _omit, ...clientFile } = saved;
      return sendJson(res, 200, { success: true, completed: true, file: clientFile });
    }

    // POST /api/admin/media/upload (supports both raw binary application/octet-stream AND legacy JSON base64)
    if (method === 'POST' && pathname === '/api/admin/media/upload') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;

      const contentType = (req.headers['content-type'] || '').toLowerCase();
      let filename = '';
      let buffer = null;

      if (contentType.includes('application/json')) {
        const body = await parseJsonBody(req);
        filename = body.filename;
        if (!filename || !body.base64) {
          return sendJson(res, 400, { error: 'Filename and base64 data required' });
        }
        const cleaned = body.base64.includes(',') ? body.base64.split(',')[1] : body.base64;
        buffer = Buffer.from(cleaned, 'base64');
      } else {
        const rawHeaderName = req.headers['x-filename'] || parsed.query.filename;
        filename = rawHeaderName ? decodeURIComponent(rawHeaderName) : '';
        if (!filename) {
          return sendJson(res, 400, { error: 'Missing X-Filename header for binary media upload.' });
        }
        buffer = await parseRawBody(req, MAX_BINARY_BODY);
      }

      const saved = saveMediaFile(filename, buffer);

      // On read-only serverless environment (Vercel), push to GitHub automatically
      if (isReadOnlyEnvironment()) {
        const ghConfig = getGithubConfig();
        if (!ghConfig.token) {
          return sendJson(res, 400, {
            error: 'Server filesystem is read-only. Configure GITHUB_TOKEN in Vercel Environment Variables so uploaded media can persist to GitHub.'
          });
        }
        const ghUpload = await uploadMediaToGithub({ filename: saved.name, buffer: saved.buffer || buffer });
        saved.committedToGithub = true;
        saved.github = ghUpload;
        saved.previewUrl = `/api/media/file/${encodeURIComponent(saved.name)}`;
      }

      const { buffer: _omit, ...clientFile } = saved;
      return sendJson(res, 200, { success: true, file: clientFile });
    }

    // DELETE /api/admin/media/:filename
    if (method === 'DELETE' && pathname.startsWith('/api/admin/media/')) {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const fileName = decodeURIComponent(pathname.replace('/api/admin/media/', ''));
      const deleted = deleteMediaFile(fileName);
      if (deleted) {
        return sendJson(res, 200, { success: true, message: `File ${fileName} deleted successfully` });
      } else {
        return sendJson(res, 404, { error: 'File not found or could not be deleted' });
      }
    }

    // ── Backup / Export / Import Routes ─────────────────────────────────────

    // GET /api/admin/export
    if (method === 'GET' && pathname === '/api/admin/export') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const published = await getPublishedData();
      res.setHeader('Content-Disposition', `attachment; filename="portfolio-backup-${Date.now()}.json"`);
      return sendJson(res, 200, published);
    }

    // POST /api/admin/import
    if (method === 'POST' && pathname === '/api/admin/import') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const importedData = await parseJsonBody(req);

      if (!importedData || typeof importedData !== 'object' || !importedData.personalInfo) {
        return sendJson(res, 400, { error: 'Invalid backup JSON file structure' });
      }

      await saveDraftData(importedData);
      const published = await publishData(importedData);
      return sendJson(res, 200, { success: true, message: 'Backup restored and published successfully', data: published });
    }

    // 404 Not Found for unhandled API paths
    sendJson(res, 404, { error: 'API endpoint not found' });

  } catch (err) {
    console.error('API Error:', err);
    if (!res.headersSent) {
      sendJson(res, err.status || 500, { error: err.message || 'Internal server error' });
    }
  }
}
