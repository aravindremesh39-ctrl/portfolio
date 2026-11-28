import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashPassword, verifyPassword, verifySignedToken } from './authHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_DATA_DIR = path.join(__dirname, 'data');
const TMP_DATA_DIR = '/tmp/portfolio-cms-data';
const STATIC_DATA_FILE = path.join(__dirname, '..', 'src', 'data', 'portfolioData.json');

// Determine whether repository directory is writable (localhost) or read-only (Vercel serverless)
let IS_READ_ONLY_FS = false;
let ACTIVE_DATA_DIR = REPO_DATA_DIR;

try {
  if (!fs.existsSync(REPO_DATA_DIR)) {
    fs.mkdirSync(REPO_DATA_DIR, { recursive: true });
  }
  const probeFile = path.join(REPO_DATA_DIR, `.write_probe_${process.pid}`);
  fs.writeFileSync(probeFile, 'ok', 'utf-8');
  fs.unlinkSync(probeFile);
} catch (_) {
  IS_READ_ONLY_FS = true;
  ACTIVE_DATA_DIR = TMP_DATA_DIR;
  try {
    if (!fs.existsSync(ACTIVE_DATA_DIR)) {
      fs.mkdirSync(ACTIVE_DATA_DIR, { recursive: true });
    }
  } catch (__) {}
}

export const isReadOnlyEnvironment = () => IS_READ_ONLY_FS;

/**
 * Atomic file write so watchers/readers never observe a half-written 0-byte file
 */
function writeAtomicSync(targetPath, content) {
  const dir = path.dirname(targetPath);
  const tmpPath = path.join(dir, `.tmp_${path.basename(targetPath)}_${Date.now()}_${process.pid}`);
  fs.writeFileSync(tmpPath, content, 'utf-8');
  fs.renameSync(tmpPath, targetPath);
}

const PUBLISHED_FILE = path.join(ACTIVE_DATA_DIR, 'portfolioData.json');
const DRAFT_FILE = path.join(ACTIVE_DATA_DIR, 'draftData.json');
const AUTH_FILE = path.join(ACTIVE_DATA_DIR, 'auth.json');
const SESSIONS_FILE = path.join(ACTIVE_DATA_DIR, 'sessions.json');

// Default extensions for services, testimonials, process, design, seo, sections
const DEFAULT_EXTENSIONS = {
  services: [
    {
      id: 1,
      title: 'UI/UX Interface Design',
      description: 'Designing intuitive, user-centric digital products, web apps, and mobile experiences with modern design systems.',
      icon: 'Figma',
      features: ['Wireframing & Prototyping', 'Component Design Systems', 'User Journey Mapping', 'Mobile & Desktop Interfaces'],
      visible: true
    },
    {
      id: 2,
      title: '3D Art & Visualization',
      description: 'High-poly and low-poly 3D asset modeling, realistic product visualization, cinematic lighting, and texturing.',
      icon: 'Layers',
      features: ['Hard Surface Modeling', 'PBR Materials & Shading', 'Cinematic Lighting', 'Product Rendering'],
      visible: true
    },
    {
      id: 3,
      title: 'Brand Identity & Visual Design',
      description: 'Distinctive brand guidelines, logo systems, typography palettes, and visual marketing collaterals.',
      icon: 'Palette',
      features: ['Brand Guidelines & Style Guides', 'Custom Logo Systems', 'Poster & Editorial Design', 'Vector Illustration'],
      visible: true
    },
    {
      id: 4,
      title: 'Motion Graphics & Animation',
      description: 'High-energy 60fps kinetic typography, logo intro stingers, and engaging promo video edits.',
      icon: 'Film',
      features: ['Logo Intro Animation', 'Kinetic Typography', 'Social Media Motion Kits', 'Micro-interactions'],
      visible: true
    }
  ],
  testimonials: [
    {
      id: 1,
      name: 'Kyurius Studio Lead',
      designation: 'Creative Director',
      company: 'Kyurius Tech Studios',
      content: 'Aravind consistently produces high-impact visual artwork, pristine UI designs, and extraordinary 3D renders. His sense of aesthetics and speed are second to none.',
      rating: 5,
      avatar: '/assets/portrait.png',
      visible: true
    },
    {
      id: 2,
      name: 'Elena Rostova',
      designation: 'Product Manager',
      company: 'CyberPulse Media',
      content: 'Working with Aravind on our brand launch and digital assets was smooth and inspiring. The attention to futuristic typography and glowing aesthetics was flawless.',
      rating: 5,
      avatar: '/assets/aravind.png',
      visible: true
    }
  ],
  process: [
    { number: '01', title: 'Research & Moodboard', description: 'Deep dive into brand goals, competitive aesthetic benchmarks, and visual direction.' },
    { number: '02', title: 'Concept Exploration', description: 'Rapid wireframing, composition sketching, and iterative layout prototyping.' },
    { number: '03', title: 'Design & Crafting', description: 'High-fidelity UI creation, precise vector typography, and 3D modeling passes.' },
    { number: '04', title: 'Refinement & Delivery', description: 'Micro-interactions, animation polish, and asset delivery across all formats.' }
  ],
  sections: {
    hero: { visible: true, title: 'Hero', order: 1 },
    about: { visible: true, title: 'Biography', order: 2 },
    skills: { visible: true, title: 'Skills & Toolkit', order: 3 },
    experience: { visible: true, title: 'Experience & Education', order: 4 },
    services: { visible: false, title: 'Services', order: 5 },
    process: { visible: false, title: 'Process', order: 6 },
    projects: { visible: true, title: 'Selected Projects', order: 7 },
    testimonials: { visible: false, title: 'Testimonials', order: 8 },
    contact: { visible: true, title: 'Contact', order: 9 }
  },
  design: {
    primaryColor: '#FF7A00',
    brightColor: '#FF8A1F',
    darkColor: '#C95F00',
    bgColor: '#0B0B0B',
    cardBg: '#151515',
    enableGalaxyAnimation: true,
    enableCustomCursor: true,
    enableGrainOverlay: true,
    starDensity: 'minimal',
    themePreset: 'Signature Luxury Orange'
  },
  seo: {
    title: 'Aravind Ramesh | UI/UX Designer & Graphic Artist',
    description: 'Portfolio of Aravind Ramesh, UI/UX Designer and Graphic Artist specializing in modern digital experiences, 3D graphics, and branding.',
    keywords: 'UI/UX Designer, Graphic Artist, 3D Modeling, Blender, Figma, Bengaluru, Portfolio',
    ogTitle: 'Aravind Ramesh • Creative Portfolio',
    ogDescription: 'I design beautiful digital experiences, modern interfaces, 3D graphics, and branding.',
    ogImage: '/assets/portrait.png',
    canonicalUrl: 'https://aravindramesh.design'
  },
  settings: {
    siteName: 'Aravind Ramesh Portfolio',
    siteUrl: 'http://localhost:5173',
    adminEmail: 'aravindmr1347@gmail.com',
    lastSaved: new Date().toISOString(),
    lastPublished: new Date().toISOString(),
    hasUnpublishedChanges: false,
    version: '2.5.0'
  }
};

/**
 * Load canonical bundled static JSON (works in both localhost and Vercel)
 */
async function loadBaseStaticData() {
  let base = {};
  try {
    if (fs.existsSync(STATIC_DATA_FILE)) {
      base = JSON.parse(fs.readFileSync(STATIC_DATA_FILE, 'utf-8'));
    }
  } catch (err) {
    console.warn('Fallback loading base static data:', err.message);
  }

  return {
    ...base,
    services: base.services || DEFAULT_EXTENSIONS.services,
    testimonials: base.testimonials || DEFAULT_EXTENSIONS.testimonials,
    process: base.process || DEFAULT_EXTENSIONS.process,
    sections: { ...DEFAULT_EXTENSIONS.sections, ...(base.sections || {}) },
    design: { ...DEFAULT_EXTENSIONS.design, ...(base.design || {}) },
    seo: { ...DEFAULT_EXTENSIONS.seo, ...(base.seo || {}) },
    settings: { ...DEFAULT_EXTENSIONS.settings, ...(base.settings || {}) }
  };
}

/**
 * Initialize files safely (handles read-only serverless gracefully)
 */
export async function initializeDataStore() {
  try {
    if (!fs.existsSync(ACTIVE_DATA_DIR)) {
      fs.mkdirSync(ACTIVE_DATA_DIR, { recursive: true });
    }

    // 1. Initialize Auth if file doesn't exist yet
    if (!fs.existsSync(AUTH_FILE)) {
      const defaultPass = process.env.ADMIN_PASSWORD || 'adminPassword123!';
      const defaultUser = process.env.ADMIN_USERNAME || 'admin';
      const { hash, salt } = hashPassword(defaultPass);
      const defaultAuth = {
        username: defaultUser,
        name: 'Aravind Ramesh',
        email: 'aravindmr1347@gmail.com',
        salt,
        hash,
        createdAt: new Date().toISOString()
      };
      fs.writeFileSync(AUTH_FILE, JSON.stringify(defaultAuth, null, 2), 'utf-8');
    }

    // 2. Initialize Sessions
    if (!fs.existsSync(SESSIONS_FILE)) {
      fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}, null, 2), 'utf-8');
    }

    // 3. Initialize Published & Draft data
    if (!fs.existsSync(PUBLISHED_FILE)) {
      const repoPub = path.join(REPO_DATA_DIR, 'portfolioData.json');
      const initialData = fs.existsSync(repoPub)
        ? JSON.parse(fs.readFileSync(repoPub, 'utf-8'))
        : await loadBaseStaticData();

      fs.writeFileSync(PUBLISHED_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      fs.writeFileSync(DRAFT_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      if (!IS_READ_ONLY_FS) {
        try {
          fs.writeFileSync(STATIC_DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
        } catch (_) {}
      }
    } else if (!fs.existsSync(DRAFT_FILE)) {
      const pub = fs.readFileSync(PUBLISHED_FILE, 'utf-8');
      fs.writeFileSync(DRAFT_FILE, pub, 'utf-8');
    }
  } catch (err) {
    console.warn('initializeDataStore notice:', err.message);
  }
}

/**
 * Read published data
 */
export async function getPublishedData() {
  await initializeDataStore();
  try {
    if (fs.existsSync(PUBLISHED_FILE)) {
      return JSON.parse(fs.readFileSync(PUBLISHED_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error reading published data:', err);
  }
  return await loadBaseStaticData();
}

/**
 * Read draft data
 */
export async function getDraftData() {
  await initializeDataStore();
  try {
    if (fs.existsSync(DRAFT_FILE)) {
      return JSON.parse(fs.readFileSync(DRAFT_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error reading draft data:', err);
  }
  return await getPublishedData();
}

/**
 * Save draft data
 */
export async function saveDraftData(data) {
  await initializeDataStore();
  const currentDraft = await getDraftData();
  const updatedDraft = {
    ...currentDraft,
    ...data,
    settings: {
      ...(currentDraft.settings || {}),
      ...(data.settings || {}),
      lastSaved: new Date().toISOString(),
      hasUnpublishedChanges: true
    }
  };
  try {
    fs.writeFileSync(DRAFT_FILE, JSON.stringify(updatedDraft, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Draft file write warning:', err.message);
  }
  return updatedDraft;
}

/**
 * Publish draft data (accepts optional overrideData payload so serverless publishes accurately)
 */
export async function publishData(overrideData = null) {
  await initializeDataStore();
  const sourceDraft = overrideData ? { ...(await getDraftData()), ...overrideData } : await getDraftData();
  const now = new Date().toISOString();
  const published = {
    ...sourceDraft,
    settings: {
      ...(sourceDraft.settings || {}),
      lastSaved: now,
      lastPublished: now,
      hasUnpublishedChanges: false
    }
  };

  try {
    writeAtomicSync(PUBLISHED_FILE, JSON.stringify(published, null, 2));
    writeAtomicSync(DRAFT_FILE, JSON.stringify(published, null, 2));
  } catch (err) {
    console.warn('Server data file write warning:', err.message);
  }

  // Sync to src/data/portfolioData.json locally when filesystem is writable
  if (!IS_READ_ONLY_FS) {
    try {
      writeAtomicSync(STATIC_DATA_FILE, JSON.stringify(published, null, 2));
    } catch (err) {
      console.warn('Could not write static data file:', err.message);
    }
  }

  return published;
}

/**
 * Revert draft to published
 */
export async function revertDraftData() {
  await initializeDataStore();
  const published = await getPublishedData();
  const reverted = {
    ...published,
    settings: {
      ...(published.settings || {}),
      hasUnpublishedChanges: false
    }
  };
  try {
    fs.writeFileSync(DRAFT_FILE, JSON.stringify(reverted, null, 2), 'utf-8');
  } catch (_) {}
  return reverted;
}

/**
 * Reset to factory initial state
 */
export async function resetToDefaultData() {
  const initialData = await loadBaseStaticData();
  initialData.settings = {
    ...initialData.settings,
    lastSaved: new Date().toISOString(),
    lastPublished: new Date().toISOString(),
    hasUnpublishedChanges: false
  };

  try {
    fs.writeFileSync(PUBLISHED_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    fs.writeFileSync(DRAFT_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    if (!IS_READ_ONLY_FS) {
      fs.writeFileSync(STATIC_DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    }
  } catch (_) {}

  return initialData;
}

/**
 * Auth user & session operations
 * Supports environment-configured ADMIN_USERNAME/ADMIN_PASSWORD on Vercel as well as local auth.json
 */
export function getAuthInfo() {
  // Always prioritize Vercel/Env credentials if explicitly configured
  if (process.env.ADMIN_PASSWORD) {
    const envUser = process.env.ADMIN_USERNAME || 'admin';
    const { hash, salt } = hashPassword(process.env.ADMIN_PASSWORD);
    return {
      username: envUser,
      name: 'Aravind Ramesh',
      email: 'aravindmr1347@gmail.com',
      salt,
      hash
    };
  }

  if (fs.existsSync(AUTH_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
    } catch (_) {}
  }

  // Fallback ephemeral default
  const { hash, salt } = hashPassword('adminPassword123!');
  return {
    username: 'admin',
    name: 'Aravind Ramesh',
    email: 'aravindmr1347@gmail.com',
    salt,
    hash
  };
}

export function verifyAdminCredentials(username, password) {
  const auth = getAuthInfo();
  if (!auth || username !== auth.username) return null;
  const isValid = verifyPassword(password, auth.salt, auth.hash);
  if (!isValid) return null;
  return { username: auth.username, name: auth.name, email: auth.email };
}

export function updateAuthPassword(newPassword) {
  if (IS_READ_ONLY_FS) {
    throw new Error('On Vercel deployments, update the ADMIN_PASSWORD environment variable in Vercel Settings.');
  }
  const current = getAuthInfo();
  const { hash, salt } = hashPassword(newPassword);
  const updated = {
    ...current,
    salt,
    hash,
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return true;
}

export function saveSession(token, userData, ttlHours = 48) {
  let sessions = {};
  if (fs.existsSync(SESSIONS_FILE)) {
    try {
      sessions = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf-8'));
    } catch (_) {}
  }
  const expiresAt = Date.now() + ttlHours * 60 * 60 * 1000;
  sessions[token] = {
    username: userData.username,
    name: userData.name,
    email: userData.email,
    expiresAt
  };
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  } catch (_) {}
  return expiresAt;
}

export function getSession(token) {
  if (!token) return null;

  // 1. Verify stateless HMAC-signed session token first (works seamlessly on Vercel)
  const signedPayload = verifySignedToken(token);
  if (signedPayload) {
    return {
      username: signedPayload.username,
      name: signedPayload.name,
      email: signedPayload.email
    };
  }

  // 2. Backwards compatible lookup in local sessions.json
  if (!fs.existsSync(SESSIONS_FILE)) return null;
  try {
    const sessions = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf-8'));
    const session = sessions[token];
    if (!session) return null;
    if (session.expiresAt && Date.now() > session.expiresAt) {
      delete sessions[token];
      fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
      return null;
    }
    return session;
  } catch (_) {
    return null;
  }
}

export function destroySession(token) {
  if (!token || !fs.existsSync(SESSIONS_FILE)) return;
  try {
    const sessions = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf-8'));
    if (sessions[token]) {
      delete sessions[token];
      fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
    }
  } catch (_) {}
}
