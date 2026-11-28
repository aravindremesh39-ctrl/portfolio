/**
 * Media utility helpers for detecting images vs videos consistently
 * across Admin Dashboard and Public Portfolio components.
 */

const VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v|ogg|mkv|avi)(\?.*)?$/i;

export function isVideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('data:video/')) return true;
  return VIDEO_EXT_REGEX.test(trimmed);
}

export function isVideoProject(project) {
  if (!project) return false;
  if (project.type === 'video') return true;
  const cover = getCoverUrl(project.coverImage);
  return isVideoUrl(cover);
}

export function getCoverUrl(coverImage) {
  if (Array.isArray(coverImage)) {
    return coverImage[0] || '';
  }
  return coverImage || '';
}

export function getCoverList(coverImage) {
  if (Array.isArray(coverImage)) {
    return coverImage.filter((item) => typeof item === 'string' && item.trim().length > 0);
  }
  if (typeof coverImage === 'string' && coverImage.trim().length > 0) {
    return [coverImage.trim()];
  }
  return [];
}

export function getVideoMimeType(url = '') {
  const lower = url.toLowerCase();
  if (lower.includes('.webm')) return 'video/webm';
  if (lower.includes('.mov')) return 'video/quicktime';
  if (lower.includes('.ogg') || lower.includes('.ogv')) return 'video/ogg';
  return 'video/mp4';
}
