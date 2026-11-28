import crypto from 'crypto';

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password, salt, storedHash) {
  if (!password || !salt || !storedHash) return false;
  const derivedHash = crypto.scryptSync(password, salt, 64).toString('hex');
  const bufA = Buffer.from(derivedHash, 'hex');
  const bufB = Buffer.from(storedHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function getSigningSecret() {
  return (
    process.env.ADMIN_SECRET ||
    process.env.GITHUB_TOKEN ||
    'aravind_portfolio_cms_hmac_secret_2026_default'
  );
}

/**
 * Create a stateless HMAC-SHA256 signed token (works across serverless Vercel containers)
 */
export function signSessionToken(payload, ttlHours = 48) {
  const body = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('hex');
  return `${encoded}.${sig}`;
}

/**
 * Verify a stateless HMAC-SHA256 signed token
 */
export function verifySignedToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('hex');

  try {
    const bufA = Buffer.from(providedSig, 'hex');
    const bufB = Buffer.from(expectedSig, 'hex');
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch (_) {
    return null;
  }
}
