const validator = require('validator');
const {
  GENERIC_EMAIL_PROVIDERS,
  DISPOSABLE_EMAIL_DOMAINS,
  WEIGHTS,
} = require('../utils/riskRules');
const { extractDomainFromEmail, normalizeText } = require('../utils/helpers');

/**
 * Perform local heuristic analysis on recruiter email address.
 * Compares against matched verified/known company official domain without double-counting.
 */
const analyzeRecruiterEmail = (recruiterEmail = '', companyName = '', companyMatch = null) => {
  const trimmed = String(recruiterEmail || '').trim().toLowerCase();
  const indicators = [];
  const positiveIndicators = [];
  const flags = [];

  if (!trimmed) {
    return {
      analysis: {
        provided: false,
        isValidFormat: false,
        domain: '',
        isGenericProvider: false,
        matchesCompanyDomain: false,
        flags: ['No recruiter email provided'],
        limitationNote:
          'Local syntax and domain heuristics only; mailbox existence (SMTP/MX verification) is not queried.',
      },
      indicators,
      positiveIndicators,
    };
  }

  const isValidFormat = validator.isEmail(trimmed);
  const domain = extractDomainFromEmail(trimmed);

  if (!isValidFormat || !domain) {
    flags.push('Invalid email syntax');
    indicators.push({
      code: 'SUSPICIOUS_EMAIL_INVALID',
      category: 'Email Verification',
      title: 'Malformed Recruiter Email Address',
      explanation: `The email "${trimmed}" does not follow standard email formatting rules.`,
      weightApplied: WEIGHTS.SUSPICIOUS_EMAIL,
      severity: 'medium',
    });

    return {
      analysis: {
        provided: true,
        isValidFormat: false,
        domain: domain || '',
        isGenericProvider: false,
        matchesCompanyDomain: false,
        flags,
        limitationNote:
          'Local syntax and domain heuristics only; live MX/SMTP lookup is not performed.',
      },
      indicators,
      positiveIndicators,
    };
  }

  const isDisposable = DISPOSABLE_EMAIL_DOMAINS.includes(domain);
  const isGenericProvider = GENERIC_EMAIL_PROVIDERS.includes(domain);

  let matchesCompanyDomain = false;
  if (companyMatch?.officialDomain) {
    const official = companyMatch.officialDomain.toLowerCase();
    matchesCompanyDomain = domain === official || domain.endsWith(`.${official}`);
  }

  // Check for suspicious numeric/impersonation patterns in email local part or domain
  const localPart = trimmed.split('@')[0];
  const hasBrandInFreeEmail =
    isGenericProvider &&
    companyName &&
    normalizeText(companyName)
      .split(' ')
      .filter((w) => w.length >= 4)
      .some((word) => localPart.includes(word));

  const hasOddSubdomainOrDigits =
    /\d{4,}/.test(domain) || (domain.split('.').length > 3 && !matchesCompanyDomain);

  if (isDisposable) {
    flags.push('Disposable email domain detected');
    indicators.push({
      code: 'SUSPICIOUS_EMAIL_DISPOSABLE',
      category: 'Email Verification',
      title: 'Disposable Recruiter Email Domain',
      explanation: `The domain "${domain}" is a temporary/disposable email provider, which is strongly uncharacteristic of genuine hiring teams.`,
      weightApplied: WEIGHTS.SUSPICIOUS_EMAIL,
      severity: 'high',
    });
  } else if (companyMatch?.status === 'Verified' && companyMatch.officialDomain && !matchesCompanyDomain) {
    flags.push(
      `Domain mismatch: expected ${companyMatch.officialDomain}, found ${domain}`
    );
    indicators.push({
      code: 'SUSPICIOUS_EMAIL_MISMATCH',
      category: 'Email Verification',
      title: 'Recruiter Email Does Not Match Verified Company Domain',
      explanation: `The verified record for ${companyMatch.name} uses "${companyMatch.officialDomain}", whereas this recruiter email uses "${domain}".${
        isGenericProvider ? ' Generic webmail accounts are frequently abused to impersonate established companies.' : ''
      }`,
      weightApplied: WEIGHTS.SUSPICIOUS_EMAIL,
      severity: 'high',
    });
  } else if (isGenericProvider) {
    flags.push('Generic free email provider used');
    indicators.push({
      code: 'SUSPICIOUS_EMAIL_GENERIC',
      category: 'Email Verification',
      title: 'Recruiter Uses Generic Free Email Provider',
      explanation: hasBrandInFreeEmail
        ? `The address "${trimmed}" embeds the company name inside a free webmail provider (${domain}), which is a common impersonation pattern.`
        : `The recruiter uses a free email provider (${domain}) rather than an official corporate domain. Small startups sometimes do this, so verify the sender independently.`,
      weightApplied: WEIGHTS.SUSPICIOUS_EMAIL,
      severity: 'medium',
    });
  } else if (hasOddSubdomainOrDigits) {
    flags.push('Unusual email domain structure');
    indicators.push({
      code: 'SUSPICIOUS_EMAIL_PATTERN',
      category: 'Email Verification',
      title: 'Unusual Recruiter Email Domain Pattern',
      explanation: `The email domain "${domain}" contains unusually long digit sequences or nested subdomains.`,
      weightApplied: Math.round(WEIGHTS.SUSPICIOUS_EMAIL * 0.75),
      severity: 'medium',
    });
  } else if (companyMatch?.status === 'Verified' && matchesCompanyDomain) {
    flags.push(`Matches verified official domain (${companyMatch.officialDomain})`);
    positiveIndicators.push({
      code: 'OFFICIAL_COMPANY_EMAIL',
      category: 'Email Verification',
      title: 'Official Verified Company Email Domain',
      explanation: `The recruiter email domain "${domain}" matches the reviewed official domain for ${companyMatch.name}. Always verify email headers before sharing documents.`,
      weightApplied: WEIGHTS.OFFICIAL_COMPANY_EMAIL,
      severity: 'positive',
    });
  }

  return {
    analysis: {
      provided: true,
      isValidFormat,
      domain,
      isGenericProvider,
      matchesCompanyDomain,
      flags,
      limitationNote:
        'Evaluated using local syntax, provider classification, and Company Trust Database matching. Email header DKIM/SPF and live MX records are not checked externally.',
    },
    indicators,
    positiveIndicators,
  };
};

module.exports = { analyzeRecruiterEmail };
