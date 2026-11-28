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

    // POST /api/admin/portfolio/publish
    if (method === 'POST' && pathname === '/api/admin/portfolio/publish') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const published = await publishData();
      return sendJson(res, 200, { success: true, message: 'Website published successfully', data: published });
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
      const filename = decodeURIComponent(pathname.replace('/api/admin/media/', ''));
      const success = deleteMediaFile(filename);
      if (!success) {
        return sendJson(res, 404, { error: 'File not found' });
      }
      return sendJson(res, 200, { success: true, message: 'File deleted' });
    }

    // GET /api/admin/export
    if (method === 'GET' && pathname === '/api/admin/export') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const draft = await getDraftData();
      res.setHeader('Content-Disposition', `attachment; filename="portfolio_backup_${Date.now()}.json"`);
      return sendJson(res, 200, draft);
    }

    // POST /api/admin/import
    if (method === 'POST' && pathname === '/api/admin/import') {
      const authResult = requireAuth(req, res);
      if (!authResult) return;
      const importedData = await parseJsonBody(req);
      if (!importedData || !importedData.personalInfo || !importedData.projects) {
        return sendJson(res, 400, { error: 'Invalid portfolio backup file structure' });
      }
      const saved = await saveDraftData(importedData);
      return sendJson(res, 200, { success: true, message: 'Data imported into draft', data: saved });
    }

    // Unknown API route
    return sendJson(res, 404, { error: 'API endpoint not found' });
  } catch (error) {
    console.error('API Error:', error);
    return sendJson(res, 500, { error: error.message || 'Internal server error' });
  }
}
