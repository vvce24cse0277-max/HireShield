const crypto = require('crypto');

/**
 * Normalize text for consistent matching and fingerprinting.
 */
const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Safely extract hostname/domain from a URL string without making any network requests.
 */
const extractDomainFromUrl = (rawUrl = '') => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
};

/**
 * Extract domain from an email address.
 */
const extractDomainFromEmail = (email = '') => {
  if (!email || typeof email !== 'string') return '';
  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2) return '';
  return parts[1].replace(/^www\./, '');
};

/**
 * Generate a deterministic SHA-256 fingerprint from normalized job attributes.
 */
const generateJobFingerprint = ({ title, companyName, applicationUrl, recruiterEmail }) => {
  const normTitle = normalizeText(title);
  const normCompany = normalizeText(companyName);
  const domain = extractDomainFromUrl(applicationUrl) || extractDomainFromEmail(recruiterEmail) || '';
  const raw = `${normTitle}|${normCompany}|${domain}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
};

/**
 * Compute Jaccard token similarity between two strings (0 to 1).
 */
const computeTextSimilarity = (textA = '', textB = '') => {
  const tokensA = new Set(
    normalizeText(textA)
      .split(' ')
      .filter((t) => t.length > 2)
  );
  const tokensB = new Set(
    normalizeText(textB)
      .split(' ')
      .filter((t) => t.length > 2)
  );

  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) intersection += 1;
  }

  const union = tokensA.size + tokensB.size - intersection;
  return union === 0 ? 0 : Number((intersection / union).toFixed(3));
};

/**
 * Strip MongoDB operator keys ($-prefixed) recursively from objects to mitigate NoSQL injection.
 */
const sanitizeObject = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  if (obj && typeof obj === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(obj)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = sanitizeObject(val);
    }
    return clean;
  }
  return obj;
};

/**
 * Escape user input before building case-insensitive Mongo regex queries.
 */
const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
  normalizeText,
  extractDomainFromUrl,
  extractDomainFromEmail,
  generateJobFingerprint,
  computeTextSimilarity,
  sanitizeObject,
  escapeRegex,
};
