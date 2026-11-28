/**
 * Theme customization utilities.
 * Converts hex color tokens into space-separated RGB channels (Tailwind v3 alpha compatible)
 * and injects them dynamically into :root or scoped preview containers.
 */

export const DEFAULT_DESIGN = {
  primaryColor: '#FF7A00',
  brightColor: '#FF8A1F',
  darkColor: '#C95F00',
  bgColor: '#0B0B0B',
  cardBg: '#151515',
  enableGalaxyAnimation: true,
  enableCustomCursor: true,
  enableGrainOverlay: true,
  starDensity: 'minimal',
  themePreset: 'Signature Luxury Orange',
};

export function normalizeHex(hex, fallback = '#FF7A00') {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(clean)) return clean;
  if (/^#[0-9A-Fa-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return fallback;
}

export function hexToRgbObject(hex, fallback = '#FF7A00') {
  const validHex = normalizeHex(hex, fallback);
  const num = parseInt(validHex.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgbString(hex, fallback = '#FF7A00') {
  const { r, g, b } = hexToRgbObject(hex, fallback);
  return `${r} ${g} ${b}`;
}

export function hexToRgbCommas(hex, fallback = '#FF7A00') {
  const { r, g, b } = hexToRgbObject(hex, fallback);
  return `${r}, ${g}, ${b}`;
}

/**
 * Derive a darker shade (~22% darker) or lighter tint from a hex color
 */
export function shadeHexColor(hex, percent) {
  const { r, g, b } = hexToRgbObject(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const factor = percent / 100;
  const nr = percent < 0 ? clamp(r * (1 + factor)) : clamp(r + (255 - r) * factor);
  const ng = percent < 0 ? clamp(g * (1 + factor)) : clamp(g + (255 - g) * factor);
  const nb = percent < 0 ? clamp(b * (1 + factor)) : clamp(b + (255 - b) * factor);
  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1).toUpperCase()}`;
}

export function getThemeCssVars(design = {}) {
  const merged = { ...DEFAULT_DESIGN, ...(design || {}) };
  const primary = normalizeHex(merged.primaryColor, DEFAULT_DESIGN.primaryColor);
  const bright = normalizeHex(merged.brightColor, shadeHexColor(primary, 15));
  const dark = normalizeHex(merged.darkColor, shadeHexColor(primary, -22));
  const bg = normalizeHex(merged.bgColor, DEFAULT_DESIGN.bgColor);
  const card = normalizeHex(merged.cardBg, DEFAULT_DESIGN.cardBg);

  return {
    '--theme-primary': primary,
    '--theme-primary-rgb': hexToRgbString(primary),
    '--theme-primary-commas': hexToRgbCommas(primary),
    '--theme-bright': bright,
    '--theme-bright-rgb': hexToRgbString(bright),
    '--theme-bright-commas': hexToRgbCommas(bright),
    '--theme-dark': dark,
    '--theme-dark-rgb': hexToRgbString(dark),
    '--theme-dark-commas': hexToRgbCommas(dark),
    '--theme-bg': bg,
    '--theme-bg-rgb': hexToRgbString(bg),
    '--theme-bg-commas': hexToRgbCommas(bg),
    '--theme-card': card,
    '--theme-card-rgb': hexToRgbString(card),
    '--theme-card-commas': hexToRgbCommas(card),
    // Backwards-compatible aliases
    '--color-primary': primary,
    '--color-primary-bright': bright,
    '--color-primary-dark': dark,
    '--color-bg': bg,
  };
}

/**
 * Apply theme CSS variables globally to documentElement (:root) and body.
 * On admin routes we preserve the crisp default dark luxury orange chrome so
 * experimental portfolio theme edits never make admin controls illegible.
 */
export function applyThemeToDocument(design, isAdminRoute = false) {
  if (typeof document === 'undefined') return;
  const activeDesign = isAdminRoute ? DEFAULT_DESIGN : (design || DEFAULT_DESIGN);
  const vars = getThemeCssVars(activeDesign);
  const root = document.documentElement;

  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  if (document.body) {
    document.body.style.backgroundColor = vars['--theme-bg'];
  }
}
