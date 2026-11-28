import { parse as parseUrl } from 'url';
import { verifyPassword, generateToken } from './authHelper.js';
import {
  getPublishedData,
  getDraftData,
  saveDraftData,
  publishData,
  revertDraftData,
  resetToDefaultData,
  getAuthInfo,
  updateAuthPassword,
  saveSession,
  getSession,
  destroySession
} from './dataManager.js';
import { listMedia, saveMediaFile, deleteMediaFile } from './mediaManager.js';
import {
  getGithubConfig,
  testGithubConnection,
  getDeploymentStatus,
  publishToGithub,
  saveGithubConfigLocally
} from './githubService.js';

// Helper to parse JSON body
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 50 * 1024 * 1024) { // 50MB limit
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
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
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
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.end();
  }

  try {
    // ── Public Routes ────────────────────────────────────────────────────────

    // GET /api/portfolio (returns published, or draft if ?preview=true with valid session)
    if (method === 'GET' && pathname === '/api/portfolio') {
      const isPreview = parsed.query.preview === 'true';
      if (isPreview) {
        const token = extractToken(req);
        if (token && getSession(token)) {
          const draft = await getDraftData();
          return sendJson(res, 200, draft);
        }
      }
      const published = await getPublishedData();
      return sendJson(res, 200, published);
    }

    // POST /api/auth/login
    if (method === 'POST' && pathname === '/api/auth/login') {
      const { username, password } = await parseJsonBody(req);
      const auth = getAuthInfo();

      if (!auth || username !== auth.username) {
        return sendJson(res, 401, { error: 'Invalid username or password' });
      }

      const isValid = verifyPassword(password, auth.salt, auth.hash);
      if (!isValid) {
        return sendJson(res, 401, { error: 'Invalid username or password' });
      }

      const token = generateToken();
      saveSession(token, { username: auth.username, name: auth.name, email: auth.email });

      res.setHeader('Set-Cookie', `admin_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=172800`);
      return sendJson(res, 200, {
        success: true,
        token,
        user: { username: auth.username, name: auth.name, email: auth.email }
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

    // ── Protected Admin Routes ───────────────────────────────────────────────

    // POST /api/auth/change-password
    if (method === 'POST' && pathname === '/api/auth/change-password') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { currentPassword, newPassword } = await parseJsonBody(req);
      const auth = getAuthInfo();

      if (!verifyPassword(currentPassword, auth.salt, auth.hash)) {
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

    // POST /api/admin/portfolio/publish (Saves data locally + commits to GitHub to trigger Vercel deployment)
    if (method === 'POST' && pathname === '/api/admin/portfolio/publish') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const body = await parseJsonBody(req).catch(() => ({}));
      const commitMsg = body.commitMessage || 'Update portfolio content from admin dashboard';

      const published = await publishData();

      // Check GitHub integration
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
        }
      }

      const hasGithub = !!ghConfig.token;
      let message = 'Website published locally.';
      if (githubResult) {
        message = '🚀 Published to GitHub! Vercel deployment triggered automatically.';
      } else if (githubError) {
        message = `Saved locally, but GitHub sync failed: ${githubError}`;
      } else {
        message = 'Saved locally. Add GITHUB_TOKEN in Settings to enable automatic Vercel deployments.';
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

    // GET /api/admin/github/status (Test connection and view configured repo)
    if (method === 'GET' && pathname === '/api/admin/github/status') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const status = await testGithubConnection();
      return sendJson(res, 200, status);
    }

    // GET /api/admin/github/deployment (Query latest commit and Vercel build status)
    if (method === 'GET' && pathname === '/api/admin/github/deployment') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const deployment = await getDeploymentStatus();
      return sendJson(res, 200, deployment);
    }

    // POST /api/admin/github/config (Save GitHub credentials securely into .env)
    if (method === 'POST' && pathname === '/api/admin/github/config') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { token, owner, repo, branch } = await parseJsonBody(req);
      saveGithubConfigLocally({ token, owner, repo, branch });
      const connection = await testGithubConnection();
      return sendJson(res, 200, { success: true, connection });
    }

    // ── Media Management Routes ─────────────────────────────────────────────

    // GET /api/admin/media
    if (method === 'GET' && pathname === '/api/admin/media') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const files = listMedia();
      return sendJson(res, 200, { files });
    }

    // POST /api/admin/media/upload (accepts JSON { filename, base64 } or dataUri)
    if (method === 'POST' && pathname === '/api/admin/media/upload') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const { filename, base64 } = await parseJsonBody(req);

      if (!filename || !base64) {
        return sendJson(res, 400, { error: 'Filename and base64 data required' });
      }

      // Strip data URL header if present (e.g. data:image/png;base64,...)
      const cleaned = base64.includes(',') ? base64.split(',')[1] : base64;
      const buffer = Buffer.from(cleaned, 'base64');

      const saved = saveMediaFile(filename, buffer);
      return sendJson(res, 200, { success: true, file: saved });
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
      const published = await publishData();
      return sendJson(res, 200, { success: true, message: 'Backup restored and published successfully', data: published });
    }

    // 404 Not Found for unhandled API paths
    sendJson(res, 404, { error: 'API endpoint not found' });

  } catch (err) {
    console.error('API Error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err.message || 'Internal server error' });
    }
  }
}
