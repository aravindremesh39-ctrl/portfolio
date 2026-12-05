import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isReadOnlyEnvironment } from './dataManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPO_ANALYTICS_FILE = path.join(__dirname, 'data', 'analyticsData.json');
const TMP_ANALYTICS_FILE = '/tmp/portfolio-cms-data/analyticsData.json';
const ACTIVE_WINDOW_MS = 5 * 60 * 1000;      // 5 minutes for Currently Active Visitors
const SESSION_GAP_MS = 30 * 60 * 1000;     // 30 minutes gap marks a new session / returning visit
const MAX_PAGEVIEW_EVENTS = 50000;

function getAnalyticsFilePath() {
  return isReadOnlyEnvironment() ? TMP_ANALYTICS_FILE : REPO_ANALYTICS_FILE;
}

function writeAtomicSync(targetPath, content) {
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = path.join(dir, `.tmp_${path.basename(targetPath)}_${Date.now()}_${process.pid}`);
  fs.writeFileSync(tmpPath, content, 'utf-8');
  fs.renameSync(tmpPath, targetPath);
}

function getEmptyStore() {
  return {
    visitors: {},       // { [visitorId]: { firstSeen, lastSeen, lastSessionAt, visitCount, source, device, country } }
    pageViews: [],      // [{ ts, date, visitorId, path, source, device, country, isNewVisitor }]
    activeSessions: {}  // { [visitorId]: { lastPingTs, path, device, country } }
  };
}

function readAnalyticsStore() {
  const filePath = getAnalyticsFilePath();
  if (!fs.existsSync(filePath)) {
    return getEmptyStore();
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      visitors: parsed.visitors || {},
      pageViews: Array.isArray(parsed.pageViews) ? parsed.pageViews : [],
      activeSessions: parsed.activeSessions || {}
    };
  } catch (_) {
    return getEmptyStore();
  }
}

function saveAnalyticsStore(store) {
  // Prune stale active sessions (> 5 mins) before writing
  const cutoff = Date.now() - ACTIVE_WINDOW_MS;
  for (const [vid, info] of Object.entries(store.activeSessions)) {
    if (!info || info.lastPingTs < cutoff) {
      delete store.activeSessions[vid];
    }
  }

  // Cap pageViews array length safely
  if (store.pageViews.length > MAX_PAGEVIEW_EVENTS) {
    store.pageViews = store.pageViews.slice(-MAX_PAGEVIEW_EVENTS);
  }

  writeAtomicSync(getAnalyticsFilePath(), JSON.stringify(store, null, 2));
}

function toDateKey(ts = Date.now()) {
  return new Date(ts).toISOString().slice(0, 10); // YYYY-MM-DD
}

/**
 * Parse visitor referrer source cleanly
 */
export function classifySource(referrer = '', hostHeader = '') {
  if (!referrer || typeof referrer !== 'string') return 'Direct';
  const trimmed = referrer.trim();
  if (!trimmed) return 'Direct';

  try {
    const refUrl = new URL(trimmed);
    const refHost = refUrl.hostname.toLowerCase();
    const currentHost = (hostHeader || '').split(':')[0].toLowerCase();

    if (currentHost && refHost === currentHost) {
      return 'Direct';
    }
    if (refHost.includes('google.')) return 'Google';
    if (refHost.includes('instagram.')) return 'Instagram';
    if (refHost.includes('linkedin.') || refHost.includes('lnkd.in')) return 'LinkedIn';
    if (refHost.includes('behance.')) return 'Behance';
    if (refHost.includes('github.')) return 'GitHub';
    if (refHost.includes('twitter.') || refHost.includes('x.com') || refHost === 't.co') return 'X / Twitter';
    if (refHost.includes('facebook.') || refHost.includes('fb.')) return 'Facebook';
    if (refHost.includes('youtube.') || refHost.includes('youtu.be')) return 'YouTube';
    if (refHost.includes('bing.') || refHost.includes('duckduckgo.') || refHost.includes('yahoo.')) return 'Search';

    return `Referral (${refHost.replace(/^www\./, '')})`;
  } catch (_) {
    return 'Direct';
  }
}

/**
 * Classify device type from User-Agent + optional screenWidth
 */
export function classifyDevice(userAgent = '', screenWidth = null) {
  const ua = (userAgent || '').toLowerCase();
  if (/(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/i.test(ua)) {
    return 'Tablet';
  }
  if (/(mobi|ipod|iphone|android.*mobile|windows phone|blackberry|bb10|opera mini|iemobile)/i.test(ua)) {
    return 'Mobile';
  }
  if (typeof screenWidth === 'number' && screenWidth > 0) {
    if (screenWidth < 640) return 'Mobile';
    if (screenWidth < 1024) return 'Tablet';
  }
  return 'Desktop';
}

/**
 * Extract country code from trusted proxy/CDN headers (no raw IP stored!)
 */
export function extractCountry(headers = {}) {
  const raw =
    headers['x-vercel-ip-country'] ||
    headers['cf-ipcountry'] ||
    headers['x-country-code'] ||
    headers['x-geo-country'] ||
    '';

  const code = String(raw).trim().toUpperCase();
  if (code && /^[A-Z]{2}$/.test(code) && code !== 'XX') {
    return code;
  }
  return 'Local / Unknown';
}

const REGION_NAMES = (() => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' });
  } catch (_) {
    return null;
  }
})();

function formatCountryName(code) {
  if (!code || code === 'Local / Unknown') return 'Local / Unknown';
  try {
    return REGION_NAMES ? (REGION_NAMES.of(code) || code) : code;
  } catch (_) {
    return code;
  }
}

/**
 * Record a pageview or heartbeat event
 */
export function trackVisitorEvent({
  visitorId,
  path: pagePath = '/',
  referrer = '',
  screenWidth = null,
  eventType = 'pageview',
  headers = {}
}) {
  // Never track admin routes or preview frames
  const cleanPath = String(pagePath || '/').split('?')[0] || '/';
  if (cleanPath.startsWith('/admin') || cleanPath.startsWith('/api')) {
    return { tracked: false, reason: 'admin_excluded' };
  }

  // Respect Do Not Track header
  if (headers['dnt'] === '1') {
    return { tracked: false, reason: 'dnt' };
  }

  const cleanVisitorId = String(visitorId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!cleanVisitorId) {
    return { tracked: false, reason: 'missing_visitor_id' };
  }

  const now = Date.now();
  const dateKey = toDateKey(now);
  const device = classifyDevice(headers['user-agent'] || '', screenWidth);
  const country = extractCountry(headers);
  const source = classifySource(referrer, headers['host'] || '');

  const store = readAnalyticsStore();

  // Always update active session heartbeat
  store.activeSessions[cleanVisitorId] = {
    lastPingTs: now,
    path: cleanPath,
    device,
    country
  };

  const existingVisitor = store.visitors[cleanVisitorId];
  const isNewVisitor = !existingVisitor;

  if (!existingVisitor) {
    store.visitors[cleanVisitorId] = {
      firstSeen: now,
      lastSeen: now,
      lastSessionAt: now,
      visitCount: 1,
      source,
      device,
      country
    };
  } else {
    const isNewSession = (now - (existingVisitor.lastSeen || 0)) > SESSION_GAP_MS;
    existingVisitor.lastSeen = now;
    if (isNewSession) {
      existingVisitor.visitCount = (existingVisitor.visitCount || 1) + 1;
      existingVisitor.lastSessionAt = now;
    }
    if (country !== 'Local / Unknown') existingVisitor.country = country;
    if (device) existingVisitor.device = device;
  }

  if (eventType === 'pageview') {
    store.pageViews.push({
      ts: now,
      date: dateKey,
      visitorId: cleanVisitorId,
      path: cleanPath,
      source,
      device,
      country,
      isNewVisitor
    });
  }

  saveAnalyticsStore(store);

  return {
    tracked: true,
    isNewVisitor,
    date: dateKey
  };
}

/**
 * Compute date range bounds [startDateStr, endDateStr]
 */
function resolveDateRange(range = '7d', customStart = '', customEnd = '') {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  if (range === 'custom' && /^\d{4}-\d{2}-\d{2}$/.test(customStart) && /^\d{4}-\d{2}-\d{2}$/.test(customEnd)) {
    return customStart <= customEnd
      ? { startStr: customStart, endStr: customEnd }
      : { startStr: customEnd, endStr: customStart };
  }

  const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
  const days = daysMap[range] || 7;
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return {
    startStr: start.toISOString().slice(0, 10),
    endStr: todayStr
  };
}

/**
 * Build complete analytics report for Admin Dashboard
 */
export function getAnalyticsReport({ range = '7d', start = '', end = '' } = {}) {
  const store = readAnalyticsStore();
  const now = Date.now();
  const todayStr = toDateKey(now);
  const { startStr, endStr } = resolveDateRange(range, start, end);

  // 1. Prune and count active visitors (last 5 mins)
  const activeCutoff = now - ACTIVE_WINDOW_MS;
  let activeVisitors = 0;
  for (const session of Object.values(store.activeSessions)) {
    if (session && session.lastPingTs >= activeCutoff) {
      activeVisitors++;
    }
  }

  // 2. Global totals (all-time)
  const totalVisitors = Object.keys(store.visitors).length;
  const totalPageViews = store.pageViews.length;

  // Today's unique visitors
  const todayVisitorSet = new Set();
  for (const pv of store.pageViews) {
    if (pv.date === todayStr) {
      todayVisitorSet.add(pv.visitorId);
    }
  }
  const todayVisitors = todayVisitorSet.size;

  // 3. Filter pageViews within selected date range
  const rangeViews = store.pageViews.filter((pv) => pv.date >= startStr && pv.date <= endStr);

  // Generate continuous daily buckets from startStr to endStr
  const dailyMap = new Map();
  const cursor = new Date(`${startStr}T00:00:00Z`);
  const endDateObj = new Date(`${endStr}T00:00:00Z`);
  let safetyCounter = 0;
  while (cursor <= endDateObj && safetyCounter < 366) {
    const key = cursor.toISOString().slice(0, 10);
    dailyMap.set(key, {
      date: key,
      label: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      visitorSet: new Set(),
      newSet: new Set(),
      returningSet: new Set(),
      pageViews: 0
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    safetyCounter++;
  }

  const pageMap = new Map();     // path -> { views, visitors: Set }
  const sourceMap = new Map();   // source -> Set(visitorId)
  const deviceMap = new Map();   // device -> Set(visitorId)
  const countryMap = new Map();  // country -> Set(visitorId)
  const rangeVisitorIds = new Set();
  const newVisitorIds = new Set();
  const returningVisitorIds = new Set();

  for (const pv of rangeViews) {
    rangeVisitorIds.add(pv.visitorId);

    const visitorRecord = store.visitors[pv.visitorId];
    const firstSeenDate = visitorRecord ? toDateKey(visitorRecord.firstSeen) : pv.date;
    const isNewInPeriod = firstSeenDate >= startStr && firstSeenDate <= endStr;

    if (isNewInPeriod && pv.isNewVisitor) {
      newVisitorIds.add(pv.visitorId);
    } else if (!pv.isNewVisitor || (visitorRecord && visitorRecord.visitCount > 1)) {
      returningVisitorIds.add(pv.visitorId);
    }

    // Daily bucket
    const bucket = dailyMap.get(pv.date);
    if (bucket) {
      bucket.pageViews++;
      bucket.visitorSet.add(pv.visitorId);
      if (pv.isNewVisitor) bucket.newSet.add(pv.visitorId);
      else bucket.returningSet.add(pv.visitorId);
    }

    // Top pages
    if (!pageMap.has(pv.path)) {
      pageMap.set(pv.path, { path: pv.path, views: 0, visitors: new Set() });
    }
    const pEntry = pageMap.get(pv.path);
    pEntry.views++;
    pEntry.visitors.add(pv.visitorId);

    // Sources (attribute by visitor's first source in range or view source)
    const src = pv.source || 'Direct';
    if (!sourceMap.has(src)) sourceMap.set(src, new Set());
    sourceMap.get(src).add(pv.visitorId);

    // Devices
    const dev = pv.device || 'Desktop';
    if (!deviceMap.has(dev)) deviceMap.set(dev, new Set());
    deviceMap.get(dev).add(pv.visitorId);

    // Countries
    const ctry = pv.country || 'Local / Unknown';
    if (!countryMap.has(ctry)) countryMap.set(ctry, new Set());
    countryMap.get(ctry).add(pv.visitorId);
  }

  // Ensure visitors with only 1 new session aren't double counted as returning
  for (const vid of newVisitorIds) {
    const vRec = store.visitors[vid];
    if (vRec && (vRec.visitCount || 1) <= 1) {
      returningVisitorIds.delete(vid);
    }
  }
  // Anyone in range not in newVisitorIds is returning
  for (const vid of rangeVisitorIds) {
    if (!newVisitorIds.has(vid)) {
      returningVisitorIds.add(vid);
    }
  }

  const series = Array.from(dailyMap.values()).map((b) => ({
    date: b.date,
    label: b.label,
    visitors: b.visitorSet.size,
    pageViews: b.pageViews,
    newVisitors: b.newSet.size,
    returningVisitors: b.returningSet.size
  }));

  const topPages = Array.from(pageMap.values())
    .map((p) => ({
      path: p.path,
      views: p.views,
      uniqueVisitors: p.visitors.size
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const totalRangeVisitors = Math.max(1, rangeVisitorIds.size);

  const toRankedList = (map, transformName = (k) => k) =>
    Array.from(map.entries())
      .map(([key, set]) => ({
        key,
        name: transformName(key),
        count: set.size,
        percentage: Math.round((set.size / totalRangeVisitors) * 100)
      }))
      .sort((a, b) => b.count - a.count);

  const sources = toRankedList(sourceMap);
  const devices = toRankedList(deviceMap);
  const countries = toRankedList(countryMap, formatCountryName);

  const dailyStats = [...series].reverse();

  return {
    range: { mode: range, start: startStr, end: endStr },
    summary: {
      totalVisitors,
      totalPageViews,
      todayVisitors,
      activeVisitors,
      rangeVisitors: rangeVisitorIds.size,
      rangePageViews: rangeViews.length,
      newVisitors: newVisitorIds.size,
      returningVisitors: returningVisitorIds.size
    },
    series,
    dailyStats,
    topPages,
    sources,
    devices,
    countries
  };
}

export function resetAnalyticsStore() {
  saveAnalyticsStore(getEmptyStore());
  return { success: true };
}
