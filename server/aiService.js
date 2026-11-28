import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getMediaFilePath, getMimeType } from './mediaManager.js';
import { isReadOnlyEnvironment } from './dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const AI_CONFIG_FILE = path.join(__dirname, 'data', 'aiConfig.json');

const VALID_CATEGORIES = [
  'Graphic Design',
  'UI/UX',
  '2D',
  '3D',
  'Animation',
  'Videos',
  'Branding',
  'Company Works'
];

export function getGeminiApiKey() {
  let key = process.env.GEMINI_API_KEY || '';

  if (!key && fs.existsSync(AI_CONFIG_FILE)) {
    try {
      const saved = JSON.parse(fs.readFileSync(AI_CONFIG_FILE, 'utf8'));
      if (saved.geminiApiKey) key = saved.geminiApiKey;
    } catch (_) {}
  }

  if (!key) {
    for (const envFile of ['.env.local', '.env']) {
      const fullPath = path.join(ROOT_DIR, envFile);
      if (fs.existsSync(fullPath)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          for (const line of content.split('\n')) {
            const match = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.*)?\s*$/);
            if (match && match[1]) {
              let val = match[1].trim();
              if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                val = val.slice(1, -1);
              }
              if (val) {
                key = val;
                break;
              }
            }
          }
          if (key) break;
        } catch (_) {}
      }
    }
  }

  return key.trim();
}

export function saveGeminiConfigLocally(apiKey) {
  if (!isReadOnlyEnvironment()) {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(
      AI_CONFIG_FILE,
      JSON.stringify({ geminiApiKey: (apiKey || '').trim(), updatedAt: new Date().toISOString() }, null, 2),
      'utf8'
    );
  }
  process.env.GEMINI_API_KEY = (apiKey || '').trim();
  return { configured: !!process.env.GEMINI_API_KEY };
}

/**
 * Resolve image URL/path to Gemini inlineData part { mimeType, data }
 */
async function resolveImagePart(mediaUrl) {
  if (!mediaUrl || typeof mediaUrl !== 'string') return null;
  const trimmed = mediaUrl.trim();

  // Skip video files for vision inlineData
  if (/\.(mp4|webm|mov|m4v|ogg|ogv|mkv|avi)(\?.*)?$/i.test(trimmed)) {
    return null;
  }

  // 1. Data URI
  if (trimmed.startsWith('data:image/')) {
    const [header, b64] = trimmed.split(',');
    const mimeMatch = header.match(/data:([^;]+);/);
    return {
      inlineData: {
        mimeType: mimeMatch ? mimeMatch[1] : 'image/jpeg',
        data: b64
      }
    };
  }

  // 2. Local /assets/... or /api/media/file/...
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/api/media/file/')) {
    const fileName = trimmed.replace(/^\/assets\//, '').replace(/^\/api\/media\/file\//, '').split('?')[0];
    const diskPath = getMediaFilePath(fileName);
    if (diskPath && fs.existsSync(diskPath)) {
      const stat = fs.statSync(diskPath);
      if (stat.size > 0 && stat.size <= 15 * 1024 * 1024) {
        const buf = fs.readFileSync(diskPath);
        const mime = getMimeType(diskPath);
        if (mime.startsWith('image/')) {
          return {
            inlineData: {
              mimeType: mime,
              data: buf.toString('base64')
            }
          };
        }
      }
    }
  }

  // 3. Remote http(s) URL
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const res = await fetch(trimmed);
      if (res.ok) {
        const mime = res.headers.get('content-type') || 'image/jpeg';
        if (mime.startsWith('image/')) {
          const arrBuf = await res.arrayBuffer();
          if (arrBuf.byteLength > 0 && arrBuf.byteLength <= 15 * 1024 * 1024) {
            return {
              inlineData: {
                mimeType: mime.split(';')[0],
                data: Buffer.from(arrBuf).toString('base64')
              }
            };
          }
        }
      }
    } catch (_) {}
  }

  return null;
}

/**
 * Analyze uploaded project images with Gemini Vision API
 */
export async function analyzeProjectImages({ imageUrls = [], hintTitle = '' }) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in System Settings, .env, or Vercel Environment Variables to use AI generation.'
    );
    err.status = 400;
    throw err;
  }

  const parts = [];
  for (const url of imageUrls.slice(0, 4)) {
    const part = await resolveImagePart(url);
    if (part) parts.push(part);
  }

  if (parts.length === 0) {
    const err = new Error('Please upload or select at least one project image so AI can analyze the visual work.');
    err.status = 400;
    throw err;
  }

  const promptText = `You are a creative director and portfolio copywriter analyzing uploaded design/artwork images for a designer's portfolio.
Look closely at the actual visual content in the attached image(s) (colors, typography, subject matter, layout, 3D/2D style, UI elements, product, branding, etc.).
${hintTitle ? `Optional user title hint: "${hintTitle}"` : ''}

Write accurate, specific portfolio metadata grounded strictly in what you observe in the image(s). Do NOT invent fake client names, fake statistics, or unrelated details.

Return ONLY valid JSON matching this exact structure:
{
  "title": "Concise, punchy project title (3 to 7 words)",
  "description": "Sharp 1-2 sentence summary describing the actual visual design shown (max 180 chars)",
  "overview": "Detailed 2-3 sentence case-study overview explaining the visual style, composition, typography/colors, and design intent visible in the images",
  "category": "MUST be exactly one of: ${VALID_CATEGORIES.join(' | ')}",
  "tech": ["2 to 4 relevant design tools or tags such as Adobe Photoshop, Adobe Illustrator, Figma, Blender, Adobe XD, Adobe After Effects, Branding, UI/UX"]
}`;

  parts.push({ text: promptText });

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json'
      }
    })
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = payload?.error?.message || `Gemini API error (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('AI returned an empty response. Please try again.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (_) {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse AI response JSON.');
    parsed = JSON.parse(jsonMatch[0]);
  }

  const matchedCategory = VALID_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : 'Graphic Design';

  return {
    title: String(parsed.title || 'Creative Design Project').trim(),
    description: String(parsed.description || '').trim(),
    overview: String(parsed.overview || parsed.description || '').trim(),
    category: matchedCategory,
    tech: Array.isArray(parsed.tech) ? parsed.tech.map((t) => String(t).trim()).filter(Boolean).slice(0, 6) : ['Adobe Photoshop']
  };
}
