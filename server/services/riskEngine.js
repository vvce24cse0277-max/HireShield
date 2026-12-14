const {
  ANALYSIS_VERSION,
  SCORE_BOUNDS,
  RISK_THRESHOLDS,
  DISCLAIMER,
} = require('../utils/riskRules');
const { analyzeKeywordsAndContent } = require('./keywordAnalyzer');
const { analyzeRecruiterEmail } = require('./emailAnalyzer');
const { analyzeApplicationUrl } = require('./urlAnalyzer');
const { analyzeSalaryClaim } = require('./salaryAnalyzer');
const { verifyAgainstCompanyDatabase } = require('./companyVerifier');
const { detectDuplicateOpportunity } = require('./duplicateDetector');

/**
 * Determine risk category label from bounded 0-100 score.
 */
const classifyRiskLevel = (score) => {
  if (score <= RISK_THRESHOLDS.LOW_MAX) return 'Low Risk';
  if (score <= RISK_THRESHOLDS.MEDIUM_MAX) return 'Medium Risk';
  return 'High Risk';
};

/**
 * Build actionable student precautions tailored to detected indicators.
 */
const buildRecommendations = (indicators, positiveIndicators, companyVerification, riskLevel) => {
  const recs = new Set();
  const codes = new Set(indicators.map((i) => i.code));

  if (codes.has('REGISTRATION_FEE_REQUEST') || codes.has('URGENT_PAYMENT_PRESSURE')) {
    recs.add(
      'Do NOT pay any registration, training, equipment, or security deposit fees to secure an interview or offer.'
    );
  }
  if (codes.has('SENSITIVE_PERSONAL_INFO')) {
    recs.add(
      'Never share Aadhaar/PAN scans, bank PINs, OTPs, CVVs, or passport copies before verifying an authentic employment contract.'
    );
  }
  if (
    codes.has('SUSPICIOUS_EMAIL_MISMATCH') ||
    codes.has('SUSPICIOUS_EMAIL_GENERIC') ||
    codes.has('SUSPICIOUS_EMAIL_DISPOSABLE')
  ) {
    recs.add(
      'Verify the recruiter through the company’s official careers website or verified LinkedIn page instead of replying to unverified email addresses.'
    );
  }
  if (codes.has('SUSPICIOUS_URL_PATTERN') || codes.has('INSECURE_HTTP_URL')) {
    recs.add(
      'Avoid entering credentials or personal details on shortened, IP-based, or lookalike URLs. Navigate directly to the company’s official domain.'
    );
  }
  if (codes.has('GUARANTEED_SELECTION') || codes.has('UNREALISTIC_SALARY')) {
    recs.add(
      'Treat "guaranteed selection" or unusually high compensation with skepticism; genuine companies conduct structured evaluations.'
    );
  }
  if (codes.has('DUPLICATE_OF_FLAGGED_JOB') || codes.has('SIMILAR_TO_FLAGGED_JOB')) {
    recs.add(
      'Review the matched prior listing and community warnings in HireShield before proceeding.'
    );
  }

  if (companyVerification.status !== 'Verified') {
    recs.add(
      'Independently confirm the company’s registration, official website, and physical office details before attending interviews.'
    );
  }

  if (riskLevel === 'High Risk') {
    recs.add(
      'Consider submitting a community report in HireShield if you have evidence of suspicious recruitment practices.'
    );
  } else if (positiveIndicators.length > 0 && indicators.length === 0) {
    recs.add(
      'Although no automated warning indicators were triggered, always confirm offer letters directly via the company’s official HR portal.'
    );
  }

  return Array.from(recs);
};

/**
 * Orchestrate modular risk evaluation across all analyzers, avoiding double-counting
 * and clamping the final score strictly between 0 and 100.
 */
const evaluateOpportunityRisk = async (jobPayload, options = {}) => {
  const { excludeJobId = null } = options;

  // Step 1: Company Trust Database lookup (feeds email & URL domain comparisons)
  const {
    companyMatch,
    companyVerification,
    indicators: companyIndicators,
    positiveIndicators: companyPositives,
  } = await verifyAgainstCompanyDatabase({
    companyName: jobPayload.companyName,
    applicationUrl: jobPayload.applicationUrl,
    recruiterEmail: jobPayload.recruiterEmail,
  });

  // Step 2: Run independent domain analyzers
  const keywordResult = analyzeKeywordsAndContent(jobPayload);
  const emailResult = analyzeRecruiterEmail(
    jobPayload.recruiterEmail,
    jobPayload.companyName,
    companyMatch
  );
  const urlResult = analyzeApplicationUrl(
    jobPayload.applicationUrl,
    jobPayload.companyName,
    companyMatch
  );
  const salaryResult = analyzeSalaryClaim({
    salary: jobPayload.salary,
    jobType: jobPayload.jobType,
    description: jobPayload.description,
  });
  const duplicateResult = await detectDuplicateOpportunity({
    excludeJobId,
    title: jobPayload.title,
    companyName: jobPayload.companyName,
    description: jobPayload.description,
    applicationUrl: jobPayload.applicationUrl,
    recruiterEmail: jobPayload.recruiterEmail,
  });

  // Step 3: Deduplicate indicators by code so overlapping rules are never double-counted
  const indicatorMap = new Map();
  const allRiskIndicators = [
    ...keywordResult.indicators,
    ...emailResult.indicators,
    ...urlResult.indicators,
    ...salaryResult.indicators,
    ...companyIndicators,
    ...duplicateResult.indicators,
  ];

  for (const item of allRiskIndicators) {
    if (!indicatorMap.has(item.code)) {
      indicatorMap.set(item.code, item);
    }
  }

  // Prevent brand-impersonation listings from receiving the Verified Company trust bonus
  // when their email or URL explicitly conflicts with the verified company's official domain.
  const hasDomainConflict =
    indicatorMap.has('SUSPICIOUS_EMAIL_MISMATCH') ||
    indicatorMap.has('SUSPICIOUS_EMAIL_GENERIC') ||
    indicatorMap.has('SUSPICIOUS_URL_PATTERN');

  const positiveMap = new Map();
  const allPositives = [
    ...companyPositives,
    ...emailResult.positiveIndicators,
    ...urlResult.positiveIndicators,
  ];
  for (const pos of allPositives) {
    if (pos.code === 'VERIFIED_COMPANY_RECORD' && hasDomainConflict) {
      continue;
    }
    if (!positiveMap.has(pos.code)) {
      positiveMap.set(pos.code, pos);
    }
  }

  const indicators = Array.from(indicatorMap.values());
  const positiveIndicators = Array.from(positiveMap.values());

  // Step 4: Calculate raw score and apply safety caps
  const rawRiskSum = indicators.reduce((acc, item) => acc + item.weightApplied, 0);
  const rawTrustSum = positiveIndicators.reduce((acc, item) => acc + item.weightApplied, 0); // negative values

  // Prevent positive indicators from erasing critical red flags like registration fee requests
  let combinedScore = rawRiskSum + rawTrustSum;
  if (indicators.some((i) => i.code === 'REGISTRATION_FEE_REQUEST') && combinedScore < 30) {
    combinedScore = 30;
  }

  const riskScore = Math.max(
    SCORE_BOUNDS.MIN,
    Math.min(SCORE_BOUNDS.MAX, Math.round(combinedScore))
  );
  const riskLevel = classifyRiskLevel(riskScore);

  const recommendations = buildRecommendations(
    indicators,
    positiveIndicators,
    companyVerification,
    riskLevel
  );

  return {
    riskScore,
    riskLevel,
    indicators,
    positiveIndicators,
    recommendations,
    duplicateMatch: duplicateResult.duplicateMatch,
    fingerprint: duplicateResult.fingerprint,
    urlAnalysis: urlResult.analysis,
    emailAnalysis: emailResult.analysis,
    companyVerification,
    analysisVersion: ANALYSIS_VERSION,
    disclaimer: DISCLAIMER,
  };
};

module.exports = {
  evaluateOpportunityRisk,
  classifyRiskLevel,
};
