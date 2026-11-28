import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isReadOnlyEnvironment } from './dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.join(__dirname, '..', 'public', 'assets');
const TMP_ASSETS_DIR = '/tmp/portfolio-cms-assets';
const TMP_CHUNKS_DIR = '/tmp/portfolio-cms-chunks';

const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.avif'];
const ALLOWED_VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.m4v', '.ogg', '.ogv', '.mkv', '.avi'];
const ALLOWED_EXTS = [...ALLOWED_IMAGE_EXTS, ...ALLOWED_VIDEO_EXTS];

// Ensure local directories exist
if (!isReadOnlyEnvironment() && !fs.existsSync(ASSETS_DIR)) {
  try {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  } catch (_) {}
}

export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function getMediaType(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  if (ALLOWED_IMAGE_EXTS.includes(ext)) return 'image';
  if (ALLOWED_VIDEO_EXTS.includes(ext)) return 'video';
  return 'file';
}

export function getMimeType(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  const map = {
    '.mp4': 'video/mp4',
    '.m4v': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.ogg': 'video/ogg',
    '.ogv': 'video/ogg',
    '.mkv': 'video/x-matroska',
    '.avi': 'video/x-msvideo',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.gif': 'image/gif',
    '.avif': 'image/avif'
  };
  return map[ext] || 'application/octet-stream';
}

export function sanitizeMediaFilename(originalName, existingNamesSet = null) {
  const ext = path.extname(originalName).toLowerCase();
  if (!ALLOWED_EXTS.includes(ext)) {
    const err = new Error(`Unsupported file format (${ext || 'unknown'}). Allowed formats: ${ALLOWED_EXTS.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const base = path.basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 60) || 'asset';

  let finalName = `${base}${ext}`;

  const existsLocally = (name) => fs.existsSync(path.join(ASSETS_DIR, name));
  const existsInSet = (name) => existingNamesSet && existingNamesSet.has(name);

  if (existsLocally(finalName) || existsInSet(finalName)) {
    finalName = `${base}_${Date.now()}${ext}`;
  }

  return finalName;
}

export function listMedia() {
  const mediaMap = new Map();

  const scanDir = (dirPath, isTemp = false) => {
    if (!fs.existsSync(dirPath)) return;
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      try {
        const filePath = path.join(dirPath, file);
        const stat = fs.statSync(filePath);
        if (stat.isFile()) {
          const encodedName = encodeURIComponent(file);
          mediaMap.set(file, {
            id: file,
            name: file,
            url: `/assets/${encodedName}`,
            previewUrl: isTemp ? `/api/media/file/${encodedName}` : `/assets/${encodedName}`,
            path: `/assets/${file}`,
            size: stat.size,
            sizeFormatted: formatBytes(stat.size),
            type: getMediaType(file),
            mimeType: getMimeType(file),
            extension: path.extname(file).replace('.', '').toUpperCase(),
            modified: stat.mtime.toISOString(),
            source: isTemp ? 'temp' : 'local'
          });
        }
      } catch (_) {}
    }
  };

  scanDir(ASSETS_DIR, false);
  scanDir(TMP_ASSETS_DIR, true);

  return Array.from(mediaMap.values()).sort(
    (a, b) => new Date(b.modified) - new Date(a.modified)
  );
}

/**
 * Save media buffer cleanly and verify byte integrity
 */
export function saveMediaFile(originalName, buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    const err = new Error('Cannot save empty file (0 bytes received).');
    err.status = 400;
    throw err;
  }

  const finalName = sanitizeMediaFilename(originalName);
  const readOnly = isReadOnlyEnvironment();
  const targetDir = readOnly ? TMP_ASSETS_DIR : ASSETS_DIR;

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const targetPath = path.join(targetDir, finalName);
  fs.writeFileSync(targetPath, buffer);

  // Strict verification that file actually exists and matches expected byte length
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Failed to persist uploaded file ${finalName} on disk.`);
  }
  const stat = fs.statSync(targetPath);
  if (stat.size !== buffer.length) {
    throw new Error(`Integrity check failed for ${finalName}: expected ${buffer.length} bytes, wrote ${stat.size} bytes.`);
  }

  const encodedName = encodeURIComponent(finalName);

  return {
    id: finalName,
    name: finalName,
    url: `/assets/${finalName}`,
    previewUrl: readOnly ? `/api/media/file/${encodedName}` : `/assets/${finalName}`,
    path: `/assets/${finalName}`,
    size: stat.size,
    sizeFormatted: formatBytes(stat.size),
    type: getMediaType(finalName),
    mimeType: getMimeType(finalName),
    extension: path.extname(finalName).replace('.', '').toUpperCase(),
    modified: stat.mtime.toISOString(),
    savedLocally: !readOnly,
    buffer: readOnly ? buffer : undefined
  };
}

/**
 * Handle chunked binary uploads (allows uploading >4.5MB videos cleanly even through serverless limits)
 */
export function appendMediaChunk(uploadId, chunkIndex, chunkBuffer) {
  const safeId = String(uploadId).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) throw new Error('Invalid uploadId');

  const dir = path.join(TMP_CHUNKS_DIR, safeId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const chunkPath = path.join(dir, `chunk_${String(chunkIndex).padStart(6, '0')}`);
  fs.writeFileSync(chunkPath, chunkBuffer);
  return { chunkIndex, bytes: chunkBuffer.length };
}

export function assembleMediaChunks(uploadId, originalName, totalChunks) {
  const safeId = String(uploadId).replace(/[^a-zA-Z0-9_-]/g, '');
  const dir = path.join(TMP_CHUNKS_DIR, safeId);
  if (!fs.existsSync(dir)) {
    throw new Error('Upload chunks directory not found or expired.');
  }

  const buffers = [];
  for (let i = 0; i < totalChunks; i++) {
    const chunkPath = path.join(dir, `chunk_${String(i).padStart(6, '0')}`);
    if (!fs.existsSync(chunkPath)) {
      throw new Error(`Missing upload chunk #${i}. Please retry upload.`);
    }
    buffers.push(fs.readFileSync(chunkPath));
  }

  const fullBuffer = Buffer.concat(buffers);
  const result = saveMediaFile(originalName, fullBuffer);

  // Cleanup temp chunks
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (_) {}

  return { ...result, buffer: fullBuffer };
}

export function getMediaFilePath(fileName) {
  const safeName = path.basename(decodeURIComponent(fileName));
  const tmpPath = path.join(TMP_ASSETS_DIR, safeName);
  if (fs.existsSync(tmpPath)) return tmpPath;
  const localPath = path.join(ASSETS_DIR, safeName);
  if (fs.existsSync(localPath)) return localPath;
  return null;
}

export function deleteMediaFile(fileName) {
  const safeName = path.basename(fileName);
  let deleted = false;

  const tmpPath = path.join(TMP_ASSETS_DIR, safeName);
  if (fs.existsSync(tmpPath)) {
    fs.unlinkSync(tmpPath);
    deleted = true;
  }

  if (!isReadOnlyEnvironment()) {
    const targetPath = path.join(ASSETS_DIR, safeName);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
      deleted = true;
    }
  }
  return deleted;
}

export function getAssetsDirPath() {
  return ASSETS_DIR;
}
