const Company = require('../models/Company');
const { WEIGHTS } = require('../utils/riskRules');
const { normalizeText, extractDomainFromUrl, extractDomainFromEmail } = require('../utils/helpers');

/**
 * Compare submitted company name, URL domain, and email domain against the Company Trust Database.
 * Never auto-verifies companies; only admin-reviewed records with status "Verified" receive trust weight.
 */
const verifyAgainstCompanyDatabase = async ({
  companyName = '',
  applicationUrl = '',
  recruiterEmail = '',
}) => {
  const normName = normalizeText(companyName);
  const urlDomain = extractDomainFromUrl(applicationUrl);
  const emailDomain = extractDomainFromEmail(recruiterEmail);

  const indicators = [];
  const positiveIndicators = [];

  const orClauses = [];
  if (normName) orClauses.push({ normalizedName: normName });
  if (urlDomain) orClauses.push({ officialDomain: urlDomain });
  if (emailDomain) orClauses.push({ officialDomain: emailDomain });

  let matchedCompany = null;
  if (orClauses.length > 0) {
    // Prefer exact name match first, then domain match
    const candidates = await Company.find({ $or: orClauses }).lean();
    if (candidates.length > 0) {
      matchedCompany =
        candidates.find((c) => c.normalizedName === normName) || candidates[0];
    }
  }

  if (!matchedCompany) {
    return {
      companyMatch: null,
      companyVerification: {
        matchedCompanyId: null,
        status: 'Unverified',
        officialDomain: '',
        officialWebsite: '',
        note: 'Company is not yet listed in the HireShield Verified Company Database. Absence from this registry does not prove fraud, but independent verification is advised.',
      },
      indicators,
      positiveIndicators,
    };
  }

  const verification = {
    matchedCompanyId: matchedCompany._id,
    name: matchedCompany.name,
    status: matchedCompany.verificationStatus,
    officialDomain: matchedCompany.officialDomain || '',
    officialWebsite: matchedCompany.officialWebsite || '',
    note: '',
  };

  if (matchedCompany.verificationStatus === 'Verified') {
    verification.note = `Matched admin-verified company record for ${matchedCompany.name} (${matchedCompany.officialDomain || 'official website on file'}).`;
    positiveIndicators.push({
      code: 'VERIFIED_COMPANY_RECORD',
      category: 'Company Verification',
      title: 'Listed in HireShield Verified Company Registry',
      explanation: `${matchedCompany.name} has been reviewed and verified by HireShield administrators. Still confirm that the recruiter email and application link belong to ${matchedCompany.officialDomain || 'their official domain'}.`,
      weightApplied: WEIGHTS.VERIFIED_COMPANY,
      severity: 'positive',
    });
  } else if (matchedCompany.verificationStatus === 'Flagged') {
    verification.note = `Warning: "${matchedCompany.name}" is currently flagged in the Company Trust Database following administrative review.`;
    indicators.push({
      code: 'FLAGGED_COMPANY_RECORD',
      category: 'Company Verification',
      title: 'Company Record Flagged by Administrators',
      explanation: `The company "${matchedCompany.name}" has been flagged in HireShield's trust registry. Exercise extreme caution and review admin remarks before engaging.`,
      weightApplied: WEIGHTS.FLAGGED_COMPANY,
      severity: 'high',
    });
  } else {
    verification.note = `Company "${matchedCompany.name}" is currently marked as "${matchedCompany.verificationStatus}" and awaits full administrative verification.`;
  }

  return {
    companyMatch: {
      ...matchedCompany,
      status: matchedCompany.verificationStatus,
    },
    companyVerification: verification,
    indicators,
    positiveIndicators,
  };
};

module.exports = { verifyAgainstCompanyDatabase };
