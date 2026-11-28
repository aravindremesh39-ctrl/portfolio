import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CONFIG_FILE = path.join(__dirname, 'data', 'githubConfig.json');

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
    throw new Error('GitHub Personal Access Token is missing. Please configure GITHUB_TOKEN in Settings or .env.');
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
      error: 'GITHUB_TOKEN is not set. Please provide a GitHub Personal Access Token in Settings or your .env file.',
      config: { owner: config.owner, repo: config.repo, branch: config.branch }
    };
  }

  try {
    // 1. Verify user / token
    const user = await githubRequest('/user');
    
    // 2. Verify repository access & permissions
    const repoInfo = await githubRequest(`/repos/${config.owner}/${config.repo}`);
    
    // 3. Verify branch exists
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
      }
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
    // 1. Get latest commit on the target branch
    const branchData = await githubRequest(`/repos/${config.owner}/${config.repo}/branches/${config.branch}`);
    const latestCommit = branchData.commit;
    const commitSha = latestCommit.sha;
    const commitMessage = latestCommit.commit?.message || 'Latest commit';
    const commitDate = latestCommit.commit?.committer?.date || new Date().toISOString();

    // 2. Check check-runs (Vercel uses GitHub Check Runs for deployment tracking)
    let vercelState = 'unknown';
    let targetUrl = '';
    let checkName = 'Vercel';

    try {
      const checkRuns = await githubRequest(`/repos/${config.owner}/${config.repo}/commits/${commitSha}/check-runs`);
      if (checkRuns.check_runs && checkRuns.check_runs.length > 0) {
        // Look for Vercel check run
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

    // 3. Check commit statuses fallback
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

    // 4. Check deployments API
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
        state: vercelState, // 'ready' | 'in_progress' | 'queued' | 'failed' | 'unknown'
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
 * Identify any newly created or modified media files in public/assets/
 */
function getModifiedAssets() {
  const assetsDir = path.join(ROOT_DIR, 'public', 'assets');
  if (!fs.existsSync(assetsDir)) return [];

  const modified = [];

  // Check git status if git CLI is available
  try {
    const gitOutput = execSync('git status --porcelain public/assets', {
      cwd: ROOT_DIR,
      encoding: 'utf8'
    });

    const lines = gitOutput.trim().split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      const status = line.substring(0, 2).trim();
      const relativePath = line.substring(3).trim().replace(/"/g, '');
      const fullPath = path.join(ROOT_DIR, relativePath);

      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        const size = fs.statSync(fullPath).size;
        // Don't commit huge video files via base64 API if over 25MB (GitHub blob limit)
        if (size <= 25 * 1024 * 1024) {
          const buffer = fs.readFileSync(fullPath);
          modified.push({
            path: relativePath.replace(/\\/g, '/'),
            content: buffer.toString('base64'),
            encoding: 'base64'
          });
        }
      }
    }
  } catch (_) {
    // If git CLI not available, fallback: nothing uncommitted
  }

  return modified;
}

/**
 * Publish updated content to GitHub repository via GitHub Git Data API
 */
export async function publishToGithub({ contentJson, commitMessage = 'Update portfolio content from admin dashboard' } = {}) {
  const config = getGithubConfig();

  if (!config.token) {
    throw new Error('GitHub Personal Access Token is required to publish to GitHub. Please configure GITHUB_TOKEN in your .env or Vercel Environment Variables.');
  }

  const { owner, repo, branch } = config;

  // 1. Get latest commit SHA on the target branch
  const refData = await githubRequest(`/repos/${owner}/${repo}/git/ref/heads/${branch}`);
  const parentCommitSha = refData.object.sha;

  // 2. Get the commit to get its base tree
  const parentCommit = await githubRequest(`/repos/${owner}/${repo}/git/commits/${parentCommitSha}`);
  const baseTreeSha = parentCommit.tree.sha;

  // 3. Prepare files to commit
  const filesToCommit = [];

  // A. portfolioData.json
  const jsonContent = typeof contentJson === 'string'
    ? contentJson
    : JSON.stringify(contentJson, null, 2);

  filesToCommit.push({
    path: 'src/data/portfolioData.json',
    content: jsonContent,
    encoding: 'utf-8'
  });

  // B. Any modified / new media files in public/assets/
  const modifiedAssets = getModifiedAssets();
  for (const asset of modifiedAssets) {
    filesToCommit.push(asset);
  }

  // 4. Create blobs for each file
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
      mode: '100644', // normal file
      type: 'blob',
      sha: blobData.sha
    });
  }

  // 5. Create new Git tree based on parent tree
  const newTree = await githubRequest(`/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    body: {
      base_tree: baseTreeSha,
      tree: treeItems
    }
  });

  // 6. Create the commit
  const newCommit = await githubRequest(`/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    body: {
      message: commitMessage,
      tree: newTree.sha,
      parents: [parentCommitSha]
    }
  });

  // 7. Update branch reference to point to new commit
  await githubRequest(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
    method: 'PATCH',
    body: {
      sha: newCommit.sha,
      force: false
    }
  });

  return {
    success: true,
    commitSha: newCommit.sha.substring(0, 7),
    fullCommitSha: newCommit.sha,
    commitUrl: `https://github.com/${owner}/${repo}/commit/${newCommit.sha}`,
    branch,
    filesCommitted: filesToCommit.map(f => f.path),
    timestamp: new Date().toISOString()
  };
}

/**
 * Save GitHub settings locally (stored in server/data/githubConfig.json and synced to .env)
 */
export function saveGithubConfigLocally({ token, owner, repo, branch }) {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const config = {
    token: token || '',
    owner: owner || 'aravindremesh39-ctrl',
    repo: repo || 'portfolio',
    branch: branch || 'main',
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');

  // Update in-memory process.env
  process.env.GITHUB_TOKEN = token || '';
  if (owner) process.env.GITHUB_OWNER = owner;
  if (repo) process.env.GITHUB_REPO = repo;
  if (branch) process.env.GITHUB_BRANCH = branch;

  return { success: true };
}
