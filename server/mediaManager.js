import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.join(__dirname, '..', 'public', 'assets');

// Ensure assets directory exists
if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

function formatBytes(bytes, decimals = 1) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function getMediaType(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.avif'].includes(ext)) {
    return 'image';
  }
  if (['.mp4', '.webm', '.mov', '.ogg'].includes(ext)) {
    return 'video';
  }
  return 'file';
}

export function listMedia() {
  if (!fs.existsSync(ASSETS_DIR)) return [];
  const files = fs.readdirSync(ASSETS_DIR);
  const mediaList = [];

  for (const file of files) {
    try {
      const filePath = path.join(ASSETS_DIR, file);
      const stat = fs.statSync(filePath);
      if (stat.isFile()) {
        mediaList.push({
          id: file,
          name: file,
          url: `/assets/${encodeURIComponent(file).replace(/%2F/g, '/')}`,
          path: `/assets/${file}`,
          size: stat.size,
          sizeFormatted: formatBytes(stat.size),
          type: getMediaType(file),
          extension: path.extname(file).replace('.', '').toUpperCase(),
          modified: stat.mtime.toISOString()
        });
      }
    } catch (_) {}
  }

  // Sort newest first
  return mediaList.sort((a, b) => new Date(b.modified) - new Date(a.modified));
}

export function saveMediaFile(originalName, buffer) {
  // Sanitize filename
  const ext = path.extname(originalName).toLowerCase();
  const base = path.basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  
  let finalName = `${base}${ext}`;
  let targetPath = path.join(ASSETS_DIR, finalName);

  // If file exists, append timestamp
  if (fs.existsSync(targetPath)) {
    finalName = `${base}_${Date.now()}${ext}`;
    targetPath = path.join(ASSETS_DIR, finalName);
  }

  fs.writeFileSync(targetPath, buffer);
  const stat = fs.statSync(targetPath);

  return {
    id: finalName,
    name: finalName,
    url: `/assets/${finalName}`,
    path: `/assets/${finalName}`,
    size: stat.size,
    sizeFormatted: formatBytes(stat.size),
    type: getMediaType(finalName),
    extension: ext.replace('.', '').toUpperCase(),
    modified: stat.mtime.toISOString()
  };
}

export function deleteMediaFile(fileName) {
  // Prevent directory traversal
  const safeName = path.basename(fileName);
  const targetPath = path.join(ASSETS_DIR, safeName);

  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
    return true;
  }
  return false;
}
