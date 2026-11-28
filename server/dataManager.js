import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashPassword } from './authHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const PUBLISHED_FILE = path.join(DATA_DIR, 'portfolioData.json');
const DRAFT_FILE = path.join(DATA_DIR, 'draftData.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const STATIC_DATA_FILE = path.join(__dirname, '..', 'src', 'data', 'portfolioData.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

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
 * Build initial master data from portfolioData.js
 */
async function loadBaseStaticData() {
  const mod = await import('../src/data/portfolioData.js');
  const base = mod.portfolioData || {};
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
 * Initialize files on startup if missing
 */
export async function initializeDataStore() {
  // 1. Initialize Auth
  if (!fs.existsSync(AUTH_FILE)) {
    const { hash, salt } = hashPassword('adminPassword123!');
    const defaultAuth = {
      username: 'admin',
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
    const initialData = await loadBaseStaticData();
    fs.writeFileSync(PUBLISHED_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    fs.writeFileSync(DRAFT_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    try {
      fs.writeFileSync(STATIC_DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    } catch (_) {}
  } else if (!fs.existsSync(DRAFT_FILE)) {
    const pub = fs.readFileSync(PUBLISHED_FILE, 'utf-8');
    fs.writeFileSync(DRAFT_FILE, pub, 'utf-8');
  }
}

/**
 * Read published data
 */
export async function getPublishedData() {
  await initializeDataStore();
  try {
    const raw = fs.readFileSync(PUBLISHED_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading published data:', err);
    return await loadBaseStaticData();
  }
}

/**
 * Read draft data
 */
export async function getDraftData() {
  await initializeDataStore();
  try {
    const raw = fs.readFileSync(DRAFT_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading draft data:', err);
    return await getPublishedData();
  }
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
  fs.writeFileSync(DRAFT_FILE, JSON.stringify(updatedDraft, null, 2), 'utf-8');
  return updatedDraft;
}

/**
 * Publish draft data to production
 */
export async function publishData() {
  await initializeDataStore();
  const draft = await getDraftData();
  const now = new Date().toISOString();
  const published = {
    ...draft,
    settings: {
      ...(draft.settings || {}),
      lastSaved: now,
      lastPublished: now,
      hasUnpublishedChanges: false
    }
  };

  fs.writeFileSync(PUBLISHED_FILE, JSON.stringify(published, null, 2), 'utf-8');
  fs.writeFileSync(DRAFT_FILE, JSON.stringify(published, null, 2), 'utf-8');

  // Also sync to src/data/portfolioData.json for static bundle fallback
  try {
    fs.writeFileSync(STATIC_DATA_FILE, JSON.stringify(published, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write static data file:', err.message);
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
  fs.writeFileSync(DRAFT_FILE, JSON.stringify(reverted, null, 2), 'utf-8');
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

  fs.writeFileSync(PUBLISHED_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  fs.writeFileSync(DRAFT_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  try {
    fs.writeFileSync(STATIC_DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  } catch (_) {}

  return initialData;
}

/**
 * Auth user & session operations
 */
export function getAuthInfo() {
  if (!fs.existsSync(AUTH_FILE)) return null;
  return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
}

export function updateAuthPassword(newPassword) {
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
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  return expiresAt;
}

export function getSession(token) {
  if (!token || !fs.existsSync(SESSIONS_FILE)) return null;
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
    delete sessions[token];
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  } catch (_) {}
}
