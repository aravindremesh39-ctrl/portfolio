import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { isReadOnlyEnvironment } from './dataManager.js';
import { getAssetsDirPath } from './mediaManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_FILE = path.join(__dirname, 'data', 'githubConfig.json');

// Concurrency lock to prevent accidental duplicate commits
let isPublishLocked = false;

/**
 * Compute Git's exact SHA-1 blob hash ("blob <size>\0<content>")
 */
function computeGitBlobSha(buffer) {
  const header = `blob ${buffer.length}\0`;
  return crypto
    .createHash('sha1')
    .update(header)
    .update(buffer)
    .digest('hex');
}

/**
 * Strip timestamps and transient flags to compare semantic portfolio content accurately
 */
function canonicalPortfolioContent(data) {
  if (!data || typeof data !== 'object') return '';
  const copy = JSON.parse(JSON.stringify(data));
  if (copy.settings) {
    delete copy.settings.lastSaved;
    delete copy.settings.lastPublished;
    delete copy.settings.hasUnpublishedChanges;
  }
  return JSON.stringify(copy);
}

/**
 * Extract all /assets/... filenames referenced anywhere in portfolioData.json
 */
function extractReferencedAssetNames(obj, results = new Set()) {
  if (!obj) return results;
  if (typeof obj === 'string') {
    const match = obj.match(/^\/assets\/([^?#]+)/);
    if (match && match[1]) {
      try {
        results.add(decodeURIComponent(match[1]));
      } catch (_) {
        results.add(match[1]);
      }
    }
    return results;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item) => extractReferencedAssetNames(item, results));
    return results;
  }
  if (typeof obj === 'object') {
    Object.values(obj).forEach((val) => extractReferencedAssetNames(val, results));
  }
  return results;
}

/**
 * Read GitHub configuration from environment variables, config file, or .env file
 */
export function getGithubConfig() {
  let token = process.env.GITHUB_TOKEN || '';
  let owner = process.env.GITHUB_OWNER || 'aravindremesh39-ctrl';
  let repo = process.env.GITHUB_REPO || 'portfolio';
  let branch = process.env.GITHUB_BRANCH || 'main';

  // 1. Check server/data/githubConfig.json
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      if (saved.token && !token) token = saved.token;
      if (saved.owner && !process.env.GITHUB_OWNER) owner = saved.owner;
      if (saved.repo && !process.env.GITHUB_REPO) repo = saved.repo;
      if (saved.branch && !process.env.GITHUB_BRANCH) branch = saved.branch;
    } catch (_) {}
  }

  // 2. Read .env or .env.local if token not set
  if (!token) {
    const envFiles = ['.env.local', '.env'];
    for (const envFile of envFiles) {
      const fullPath = path.join(ROOT_DIR, envFile);
      if (fs.existsSync(fullPath)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const lines = content.split('\n');
          for (const line of lines) {
            const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
            if (match) {
              const key = match[1];
              let val = (match[2] || '').trim();
              if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                val = val.slice(1, -1);
              }
              if (key === 'GITHUB_TOKEN' && !token) token = val;
              if (key === 'GITHUB_OWNER' && !process.env.GITHUB_OWNER) owner = val;
              if (key === 'GITHUB_REPO' && !process.env.GITHUB_REPO) repo = val;
              if (key === 'GITHUB_BRANCH' && !process.env.GITHUB_BRANCH) branch = val;
            }
          }
        } catch (_) {}
      }
    }
  }

  return { token: token.trim(), owner: owner.trim(), repo: repo.trim(), branch: branch.trim() };
}

/**
 * Helper for GitHub REST API requests
 */
async function githubRequest(endpoint, { method = 'GET', body = null, token } = {}) {
  const config = getGithubConfig();
  const authToken = token || config.token;

  if (!authToken) {
    throw new Error('GitHub Personal Access Token is missing. Please configure GITHUB_TOKEN in Settings, .env, or Vercel Environment Variables.');
  }

  const url = endpoint.startsWith('https://') ? endpoint : `https://api.github.com${endpoint}`;
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${authToken}`,
    'User-Agent': 'Aravind-Portfolio-CMS-Publish/1.0',
    'Content-Type': 'application/json'
  };

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data.message || `GitHub API error: ${res.status} ${res.statusText}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

/**
 * Test GitHub connection and check repository permissions
 */
export async function testGithubConnection() {
  const config = getGithubConfig();
  if (!config.token) {
    return {
      connected: false,
      configured: false,
      error: 'GITHUB_TOKEN is not set. Add your Personal Access Token in Settings or environment variables.',
      config: { owner: config.owner, repo: config.repo, branch: config.branch }
    };
  }

  try {
    const user = await githubRequest('/user');
    const repoInfo = await githubRequest(`/repos/${config.owner}/${config.repo}`);
    const branchInfo = await githubRequest(`/repos/${config.owner}/${config.repo}/branches/${config.branch}`);
    const hasPushAccess = repoInfo.permissions ? (repoInfo.permissions.push || repoInfo.permissions.admin) : true;

    return {
      connected: true,
      configured: true,
      user: {
        login: user.login,
        name: user.name,
        avatar_url: user.avatar_url
      },
      repo: {
        fullName: repoInfo.full_name,
        private: repoInfo.private,
        defaultBranch: repoInfo.default_branch,
        hasPushAccess,
        htmlUrl: repoInfo.html_url
      },
      branch: {
        name: config.branch,
        latestCommitSha: branchInfo.commit?.sha?.substring(0, 7) || ''
      },
      config: { owner: config.owner, repo: config.repo, branch: config.branch }
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      error: err.message,
      config: { owner: config.owner, repo: config.repo, branch: config.branch }
    };
  }
}

/**
 * Fetch latest published JSON directly from GitHub (helpful on Vercel cold starts)
 */
export async function fetchRemotePortfolioJson() {
  const config = getGithubConfig();
  if (!config.token) return null;

  try {
    const fileData = await githubRequest(
      `/repos/${config.owner}/${config.repo}/contents/src/data/portfolioData.json?ref=${encodeURIComponent(config.branch)}`
    );
    if (fileData?.content) {
      const decoded = Buffer.from(fileData.content, 'base64').toString('utf8');
      return JSON.parse(decoded);
    }
  } catch (_) {}
  return null;
}

/**
 * List assets from GitHub repository public/assets (to merge with local bundle on Vercel)
 */
export async function listGithubAssets() {
  const config = getGithubConfig();
  if (!config.token) return [];
  try {
    const items = await githubRequest(
      `/repos/${config.owner}/${config.repo}/contents/public/assets?ref=${encodeURIComponent(config.branch)}`
    );
    if (Array.isArray(items)) {
      return items.filter((item) => item.type === 'file');
    }
  } catch (_) {}
  return [];
}

/**
 * Get latest deployment status from GitHub and Vercel check-runs
 */
export async function getDeploymentStatus() {
  const config = getGithubConfig();
  if (!config.token) {
    return {
      configured: false,
      status: 'unconfigured',
      message: 'GitHub Token not configured'
    };
  }

  try {
    const branchData = await githubRequest(`/repos/${config.owner}/${config.repo}/branches/${config.branch}`);
    const latestCommit = branchData.commit;
    const commitSha = latestCommit.sha;
    const commitMessage = latestCommit.commit?.message || 'Latest commit';
    const commitDate = latestCommit.commit?.committer?.date || new Date().toISOString();

    let vercelState = 'unknown';
    let targetUrl = '';
    let checkName = 'Vercel';

    try {
      const checkRuns = await githubRequest(`/repos/${config.owner}/${config.repo}/commits/${commitSha}/check-runs`);
      if (checkRuns.check_runs && checkRuns.check_runs.length > 0) {
        const vercelCheck = checkRuns.check_runs.find(c =>
          (c.name && c.name.toLowerCase().includes('vercel')) ||
          (c.app && c.app.name && c.app.name.toLowerCase().includes('vercel'))
        ) || checkRuns.check_runs[0];

        if (vercelCheck) {
          checkName = vercelCheck.name;
          if (vercelCheck.status === 'completed') {
            vercelState = vercelCheck.conclusion === 'success' ? 'ready' : (vercelCheck.conclusion || 'failed');
          } else {
            vercelState = vercelCheck.status || 'in_progress';
          }
          targetUrl = vercelCheck.details_url || vercelCheck.html_url || '';
        }
      }
    } catch (_) {}

    if (vercelState === 'unknown') {
      try {
        const statuses = await githubRequest(`/repos/${config.owner}/${config.repo}/commits/${commitSha}/statuses`);
        if (Array.isArray(statuses) && statuses.length > 0) {
          const vStatus = statuses.find(s => s.context && s.context.toLowerCase().includes('vercel')) || statuses[0];
          if (vStatus) {
            vercelState = vStatus.state === 'success' ? 'ready' : (vStatus.state === 'pending' ? 'in_progress' : vStatus.state);
            targetUrl = vStatus.target_url || '';
          }
        }
      } catch (_) {}
    }

    let deploymentUrl = '';
    try {
      const deployments = await githubRequest(`/repos/${config.owner}/${config.repo}/deployments?per_page=1`);
      if (Array.isArray(deployments) && deployments.length > 0) {
        const dep = deployments[0];
        const depStatuses = await githubRequest(`/repos/${config.owner}/${config.repo}/deployments/${dep.id}/statuses`);
        if (Array.isArray(depStatuses) && depStatuses.length > 0) {
          deploymentUrl = depStatuses[0].environment_url || depStatuses[0].target_url || '';
          if (vercelState === 'unknown') {
            vercelState = depStatuses[0].state === 'success' ? 'ready' : depStatuses[0].state;
          }
        }
      }
    } catch (_) {}

    return {
      configured: true,
      commit: {
        sha: commitSha.substring(0, 7),
        fullSha: commitSha,
        message: commitMessage.split('\n')[0],
        date: commitDate,
        url: `https://github.com/${config.owner}/${config.repo}/commit/${commitSha}`
      },
      deployment: {
        state: vercelState,
        provider: checkName,
        url: deploymentUrl || targetUrl || `https://${config.repo}.vercel.app`
      }
    };
  } catch (err) {
    return {
      configured: true,
      status: 'error',
      error: err.message
    };
  }
}

/**
 * Upload a single asset file directly to GitHub (used on Vercel serverless uploads)
 */
export async function uploadMediaToGithub({ filename, buffer, commitMessage }) {
  const MAX_GITHUB_API_BYTES = 60 * 1024 * 1024;
  if (buffer.length > MAX_GITHUB_API_BYTES) {
    throw new Error(`File "${filename}" (${Math.round(buffer.length / (1024 * 1024))}MB) exceeds GitHub API single-file upload limit (60MB).`);
  }

  const config = getGithubConfig();
  const { owner, repo, branch } = config;
  const repoPath = `public/assets/${filename}`;

  // Check if file already exists to obtain its SHA for update
  let existingSha = undefined;
  try {
    const existing = await githubRequest(
      `/repos/${owner}/${repo}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}?ref=${encodeURIComponent(branch)}`
    );
    existingSha = existing?.sha;
  } catch (_) {}

  const res = await githubRequest(
    `/repos/${owner}/${repo}/contents/${encodeURIComponent(repoPath).replace(/%2F/g, '/')}`,
    {
      method: 'PUT',
      body: {
        message: commitMessage || `Upload media asset ${filename} from admin dashboard`,
        content: buffer.toString('base64'),
        branch,
        ...(existingSha ? { sha: existingSha } : {})
      }
    }
  );

  return {
    success: true,
    commitSha: res.commit?.sha?.substring(0, 7),
    commitUrl: res.commit?.html_url,
    path: `/${repoPath}`,
    publicUrl: `/assets/${encodeURIComponent(filename)}`
  };
}

/**
 * Identify all local / temp media assets in public/assets/ that are missing or modified vs GitHub tree
 */
async function collectChangedMediaAssets({ owner, repo, branch, baseTreeSha, publishedObj }) {
  const MAX_GITHUB_BLOB_BYTES = 65 * 1024 * 1024; // ~86MB base64 stays safely inside GitHub 100MB blob limit
  const candidateFiles = new Map(); // repoRelativePath -> fullDiskPath

  // 1. Check git status --porcelain if git CLI is present (captures newly uploaded unreferenced files too!)
  try {
    const gitOutput = execSync('git status --porcelain public/assets', {
      cwd: ROOT_DIR,
      encoding: 'utf8'
    });
    for (const line of gitOutput.trim().split('\n')) {
      if (!line.trim()) continue;
      const rel = line.substring(3).trim().replace(/^"|"$/g, '').replace(/\\/g, '/');
      const fullPath = path.join(ROOT_DIR, rel);
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        candidateFiles.set(rel, fullPath);
      }
    }
  } catch (_) {}

  // 2. Also inspect every /assets/... referenced in portfolioData.json (hero, projects, gallery, seo, testimonials)
  const referenced = extractReferencedAssetNames(publishedObj);
  const localAssetsDir = getAssetsDirPath();
  for (const assetName of referenced) {
    const tmpPath = path.join('/tmp/portfolio-cms-assets', assetName);
    const localPath = path.join(localAssetsDir, assetName);
    const diskPath = fs.existsSync(tmpPath) ? tmpPath : (fs.existsSync(localPath) ? localPath : null);
    if (diskPath && fs.statSync(diskPath).isFile()) {
      candidateFiles.set(`public/assets/${assetName}`, diskPath);
    }
  }

  if (candidateFiles.size === 0) return [];

  // 3. Fetch remote Git tree hashes so we ONLY upload files that actually differ or are missing on GitHub!
  const remoteShaMap = new Map();
  try {
    const treeData = await githubRequest(`/repos/${owner}/${repo}/git/trees/${baseTreeSha}?recursive=1`);
    if (Array.isArray(treeData?.tree)) {
      for (const item of treeData.tree) {
        if (item.path && item.path.startsWith('public/assets/')) {
          remoteShaMap.set(item.path, item.sha);
        }
      }
    }
  } catch (_) {}

  const changedFiles = [];
  for (const [repoPath, fullPath] of candidateFiles.entries()) {
    const stat = fs.statSync(fullPath);
    if (stat.size === 0) continue;

    if (stat.size > MAX_GITHUB_BLOB_BYTES) {
      throw new Error(
        `Media asset "${path.basename(repoPath)}" (${Math.round(stat.size / (1024 * 1024))}MB) exceeds GitHub's 65MB API upload limit. Compress the video or push it manually via Git LFS.`
      );
    }

    const buffer = fs.readFileSync(fullPath);
    const localBlobSha = computeGitBlobSha(buffer);
    const remoteBlobSha = remoteShaMap.get(repoPath);

    if (localBlobSha !== remoteBlobSha) {
      changedFiles.push({
        path: repoPath,
        content: buffer.toString('base64'),
        encoding: 'base64'
      });
    }
  }

  return changedFiles;
}

/**
 * Publish updated content + assets to GitHub repository via GitHub Git Data API.
 * Includes duplicate-commit guard and concurrency locking.
 */
export async function publishToGithub({ contentJson, commitMessage = 'Update portfolio content from admin dashboard' } = {}) {
  if (isPublishLocked) {
    const err = new Error('A publish operation is already in progress. Please wait for it to finish.');
    err.status = 409;
    throw err;
  }

  isPublishLocked = true;

  try {
    const config = getGithubConfig();
    if (!config.token) {
      throw new Error('GitHub Personal Access Token is required to publish to GitHub. Please configure GITHUB_TOKEN in Settings, .env, or Vercel Environment Variables.');
    }

    const { owner, repo, branch } = config;
    const publishedObj = typeof contentJson === 'string' ? JSON.parse(contentJson) : contentJson;

    // 1. Get latest commit SHA on the target branch
    const refData = await githubRequest(`/repos/${owner}/${repo}/git/ref/heads/${branch}`);
    const parentCommitSha = refData.object.sha;

    // 2. Get the commit to get its base tree
    const parentCommit = await githubRequest(`/repos/${owner}/${repo}/git/commits/${parentCommitSha}`);
    const baseTreeSha = parentCommit.tree.sha;

    // 3. Collect modified or new media assets in public/assets/
    const modifiedAssets = await collectChangedMediaAssets({
      owner,
      repo,
      branch,
      baseTreeSha,
      publishedObj
    });

    // 4. Duplicate commit protection: check if portfolioData.json on GitHub matches semantically
    let jsonChanged = true;
    try {
      const remoteJson = await fetchRemotePortfolioJson();
      if (remoteJson && canonicalPortfolioContent(remoteJson) === canonicalPortfolioContent(publishedObj)) {
        jsonChanged = false;
      }
    } catch (_) {}

    if (!jsonChanged && modifiedAssets.length === 0) {
      return {
        success: true,
        skippedCommit: true,
        noChanges: true,
        commitSha: parentCommitSha.substring(0, 7),
        fullCommitSha: parentCommitSha,
        commitUrl: `https://github.com/${owner}/${repo}/commit/${parentCommitSha}`,
        branch,
        filesCommitted: [],
        timestamp: new Date().toISOString(),
        message: 'Live repository already matches your latest content. Duplicate commit prevented.'
      };
    }

    // 5. Prepare files to commit
    const filesToCommit = [];
    if (jsonChanged) {
      const formattedJson = typeof contentJson === 'string'
        ? contentJson
        : JSON.stringify(publishedObj, null, 2);
      filesToCommit.push({
        path: 'src/data/portfolioData.json',
        content: formattedJson,
        encoding: 'utf-8'
      });
    }

    for (const asset of modifiedAssets) {
      filesToCommit.push(asset);
    }

    // 6. Create blobs for each file
    const treeItems = [];
    for (const file of filesToCommit) {
      const blobData = await githubRequest(`/repos/${owner}/${repo}/git/blobs`, {
        method: 'POST',
        body: {
          content: file.content,
          encoding: file.encoding || 'utf-8'
        }
      });

      treeItems.push({
        path: file.path,
        mode: '100644',
        type: 'blob',
        sha: blobData.sha
      });
    }

    // 7. Create new Git tree based on parent tree
    const newTree = await githubRequest(`/repos/${owner}/${repo}/git/trees`, {
      method: 'POST',
      body: {
        base_tree: baseTreeSha,
        tree: treeItems
      }
    });

    // 8. Create the commit
    const newCommit = await githubRequest(`/repos/${owner}/${repo}/git/commits`, {
      method: 'POST',
      body: {
        message: commitMessage,
        tree: newTree.sha,
        parents: [parentCommitSha]
      }
    });

    // 9. Update branch reference to point to new commit
    await githubRequest(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
      method: 'PATCH',
      body: {
        sha: newCommit.sha,
        force: false
      }
    });

    return {
      success: true,
      skippedCommit: false,
      noChanges: false,
      commitSha: newCommit.sha.substring(0, 7),
      fullCommitSha: newCommit.sha,
      commitUrl: `https://github.com/${owner}/${repo}/commit/${newCommit.sha}`,
      branch,
      filesCommitted: filesToCommit.map(f => f.path),
      timestamp: new Date().toISOString()
    };
  } finally {
    isPublishLocked = false;
  }
}

/**
 * Save GitHub settings locally (never saved inside git repo files when read-only)
 */
export function saveGithubConfigLocally({ token, owner, repo, branch }) {
  if (!isReadOnlyEnvironment()) {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Preserve previous token if empty string passed and user only updated repo/branch
    let existingToken = '';
    if (!token && fs.existsSync(CONFIG_FILE)) {
      try {
        existingToken = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')).token || '';
      } catch (_) {}
    }

    const finalToken = token !== undefined ? token : existingToken;

    const config = {
      token: finalToken,
      owner: owner || 'aravindremesh39-ctrl',
      repo: repo || 'portfolio',
      branch: branch || 'main',
      updatedAt: new Date().toISOString()
    };

    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
  }

  // Update in-memory process.env
  if (token !== undefined) process.env.GITHUB_TOKEN = token;
  if (owner) process.env.GITHUB_OWNER = owner;
  if (repo) process.env.GITHUB_REPO = repo;
  if (branch) process.env.GITHUB_BRANCH = branch;

  return { success: true };
}
