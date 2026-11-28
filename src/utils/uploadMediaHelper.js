/**
 * Shared binary & chunked media uploader for Admin Dashboard.
 * - Uses raw binary application/octet-stream (zero 33% base64 bloat)
 * - Uses 3 MB chunks via /api/admin/media/upload-chunk for files > 3.5 MB
 *   so videos work cleanly on both localhost and Vercel Serverless!
 * - Reports real progress & throws explicit errors if upload fails.
 */

const CHUNK_THRESHOLD_BYTES = 3.5 * 1024 * 1024; // 3.5 MB
const CHUNK_SIZE_BYTES = 3 * 1024 * 1024;        // 3.0 MB (safely below Vercel 4.5MB limit)
const MAX_UPLOAD_BYTES = 65 * 1024 * 1024;       // 65 MB GitHub API blob ceiling

const ALLOWED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.avif',
  '.mp4', '.webm', '.mov', '.m4v', '.ogg', '.ogv', '.mkv', '.avi'
];

export async function uploadMediaFile(file, token, onProgress = null) {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    throw new Error(`Unsupported file format for "${file.name}". Supported: images and MP4/WebM/MOV/M4V/OGG videos.`);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB, which exceeds the 65 MB repository upload limit. Please compress the video first.`
    );
  }

  // Direct single binary upload for <= 3.5MB files
  if (file.size <= CHUNK_THRESHOLD_BYTES) {
    if (onProgress) onProgress(15);
    const res = await fetch('/api/admin/media/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Filename': encodeURIComponent(file.name),
        'Authorization': `Bearer ${token}`
      },
      body: file
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success || !json.file) {
      throw new Error(json.error || `Upload failed (HTTP ${res.status})`);
    }
    if (onProgress) onProgress(100);
    return json.file;
  }

  // Chunked binary upload for > 3.5MB videos
  const uploadId = `up_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE_BYTES);
  let finalResponse = null;

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE_BYTES;
    const end = Math.min(start + CHUNK_SIZE_BYTES, file.size);
    const chunkBlob = file.slice(start, end);

    const res = await fetch('/api/admin/media/upload-chunk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Upload-Id': uploadId,
        'X-Chunk-Index': String(i),
        'X-Total-Chunks': String(totalChunks),
        'X-Filename': encodeURIComponent(file.name),
        'Authorization': `Bearer ${token}`
      },
      body: chunkBlob
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.error || `Chunk ${i + 1}/${totalChunks} upload failed (HTTP ${res.status})`);
    }

    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalChunks) * 100));
    }

    if (i === totalChunks - 1) {
      finalResponse = json;
    }
  }

  if (!finalResponse || !finalResponse.completed || !finalResponse.file) {
    throw new Error('Server did not confirm completed video upload.');
  }

  return finalResponse.file;
}
