const validator = require('validator');
const { URL_SHORTENERS, SUSPICIOUS_TLDS, WEIGHTS } = require('../utils/riskRules');
const { normalizeText } = require('../utils/helpers');

/**
 * Perform safe, local heuristic analysis on application URL.
 * NEVER makes outbound HTTP requests or executes external links (SSRF-safe).
 */
const analyzeApplicationUrl = (applicationUrl = '', companyName = '', companyMatch = null) => {
  const trimmed = String(applicationUrl || '').trim();
  const indicators = [];
  const positiveIndicators = [];
  const flags = [];

  if (!trimmed) {
    return {
      analysis: {
        provided: false,
        isValidFormat: false,
        usesHttps: false,
        hostname: '',
        flags: ['No application URL provided'],
        limitationNote:
          'Local heuristic URL parsing only. HireShield never fetches or executes user-submitted URLs.',
      },
      indicators,
      positiveIndicators,
    };
  }

  let parsedUrl = null;
  let isValidFormat = validator.isURL(trimmed, {
    require_protocol: false,
    require_valid_protocol: true,
    protocols: ['http', 'https'],
  });

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsedUrl = new URL(withProtocol);
  } catch {
    isValidFormat = false;
  }

  if (!isValidFormat || !parsedUrl) {
    flags.push('Invalid or malformed URL');
    indicators.push({
      code: 'SUSPICIOUS_URL_INVALID',
      category: 'Link Safety',
      title: 'Malformed Application URL',
      explanation: 'The submitted application URL is not formatted as a valid web address.',
      weightApplied: WEIGHTS.SUSPICIOUS_URL,
      severity: 'medium',
    });

    return {
      analysis: {
        provided: true,
        isValidFormat: false,
        usesHttps: false,
        hostname: '',
        flags,
        limitationNote:
          'Local heuristic URL parsing only. External threat-intelligence reputation APIs are not connected.',
      },
      indicators,
      positiveIndicators,
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');
  const usesHttps = parsedUrl.protocol === 'https:';

  // Check IP-address host (IPv4)
  const isIpAddress = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  if (isIpAddress) flags.push('Direct IP-address URL instead of a domain name');

  // Check URL shorteners
  const isShortener = URL_SHORTENERS.some(
    (shortDomain) => hostname === shortDomain || hostname.endsWith(`.${shortDomain}`)
  );
  if (isShortener) flags.push(`URL shortener detected (${hostname})`);

  // Check suspicious TLD
  const hasSuspiciousTld = SUSPICIOUS_TLDS.some((tld) => hostname.endsWith(tld));
  if (hasSuspiciousTld) flags.push(`High-abuse top-level domain detected on ${hostname}`);

  // Check suspicious subdomains (more than 3 labels or misleading hiring prefix on unrelated domain)
  const domainParts = hostname.split('.');
  const hasExcessiveSubdomains = domainParts.length >= 4;
  if (hasExcessiveSubdomains) flags.push('Deeply nested subdomain structure');

  // Check brand impersonation pattern (e.g. google-careers-portal.xyz or amazon-hiring.com when company is Amazon)
  let possibleImpersonation = false;
  let matchesOfficialWebsite = false;

  if (companyMatch?.officialDomain) {
    const official = companyMatch.officialDomain.toLowerCase();
    matchesOfficialWebsite = hostname === official || hostname.endsWith(`.${official}`);
  }

  if (companyName) {
    const brandTokens = normalizeText(companyName)
      .split(' ')
      .filter((t) => t.length >= 4 && !['corp', 'ltd', 'inc', 'tech', 'india', 'solutions', 'labs', 'pvt'].includes(t));

    const containsBrandToken = brandTokens.some((tok) => hostname.includes(tok));
    if (
      containsBrandToken &&
      companyMatch?.status === 'Verified' &&
      companyMatch.officialDomain &&
      !matchesOfficialWebsite
    ) {
      possibleImpersonation = true;
      flags.push(
        `Possible brand impersonation: domain "${hostname}" references "${companyName}" but differs from official domain "${companyMatch.officialDomain}"`
      );
    } else if (
      containsBrandToken &&
      /(careers|jobs|hiring|apply|offer|hr|portal|verify)/.test(hostname) &&
      !matchesOfficialWebsite &&
      (hasSuspiciousTld || hostname.includes('-'))
    ) {
      possibleImpersonation = true;
      flags.push(`Domain "${hostname}" combines company keywords with hiring terms on an unverified host`);
    }
  }

  // Non-HTTPS warning (explicitly noting HTTPS alone does not guarantee legitimacy)
  if (!usesHttps && /^http:\/\//i.test(trimmed)) {
    flags.push('Uses unencrypted HTTP instead of HTTPS');
  }

  const hasHighRiskUrlSignal =
    isIpAddress || isShortener || hasSuspiciousTld || possibleImpersonation || hasExcessiveSubdomains;

  if (hasHighRiskUrlSignal) {
    indicators.push({
      code: 'SUSPICIOUS_URL_PATTERN',
      category: 'Link Safety',
      title: possibleImpersonation
        ? 'Potential Brand Impersonation in Application URL'
        : 'Suspicious Application URL Characteristics',
      explanation: `Detected link risk signals: ${flags.join('; ')}. Note that even links using HTTPS can still be fraudulent.`,
      weightApplied: WEIGHTS.SUSPICIOUS_URL,
      severity: isIpAddress || possibleImpersonation ? 'high' : 'medium',
    });
  } else if (!usesHttps && /^http:\/\//i.test(trimmed)) {
    indicators.push({
      code: 'INSECURE_HTTP_URL',
      category: 'Link Safety',
      title: 'Application Link Uses Unencrypted HTTP',
      explanation:
        'The application URL uses plain HTTP rather than HTTPS. Do not submit personal details over unencrypted links. (Conversely, HTTPS alone does not prove a site is trustworthy.)',
      weightApplied: Math.round(WEIGHTS.SUSPICIOUS_URL * 0.5),
      severity: 'low',
    });
  } else if (companyMatch?.status === 'Verified' && matchesOfficialWebsite && usesHttps) {
    flags.push(`Matches verified company website (${companyMatch.officialDomain})`);
    positiveIndicators.push({
      code: 'VERIFIED_COMPANY_WEBSITE',
      category: 'Link Safety',
      title: 'Matches Verified Company Official Domain',
      explanation: `The application URL resolves to "${hostname}", matching the verified domain of ${companyMatch.name} over HTTPS.`,
      weightApplied: WEIGHTS.VERIFIED_COMPANY_WEBSITE,
      severity: 'positive',
    });
  }

  return {
    analysis: {
      provided: true,
      isValidFormat: true,
      usesHttps,
      hostname,
      flags,
      limitationNote:
        'Analyzed locally via structural URL parsing, shortener/TLD checks, and Company Trust Database comparison. External live safe-browsing APIs are not queried, and HTTPS alone does not guarantee trustworthiness.',
    },
    indicators,
    positiveIndicators,
  };
};

module.exports = { analyzeApplicationUrl };
