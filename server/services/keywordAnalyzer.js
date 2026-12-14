const { KEYWORD_PATTERNS, WEIGHTS } = require('../utils/riskRules');

/**
 * Analyze job description, fee disclosure, and additional details for heuristic risk phrases
 * and missing company/role information. Avoids double-counting overlapping fee signals.
 */
const analyzeKeywordsAndContent = (jobData) => {
  const {
    title = '',
    companyName = '',
    description = '',
    recruiterName = '',
    recruiterEmail = '',
    applicationUrl = '',
    registrationFee = {},
    additionalDetails = '',
  } = jobData;

  const combinedText = `${title}\n${description}\n${registrationFee?.details || ''}\n${additionalDetails}`;
  const indicators = [];

  // 1. Registration / Application Fee check (combine explicit field + text matches into one indicator)
  const hasExplicitFee =
    Boolean(registrationFee?.hasFee) || Number(registrationFee?.amount || 0) > 0;
  const matchedFeePhrase = KEYWORD_PATTERNS.REGISTRATION_FEE.some((rx) => rx.test(combinedText));

  if (hasExplicitFee || matchedFeePhrase) {
    const feeDetail =
      Number(registrationFee?.amount || 0) > 0
        ? `A fee of ${registrationFee.amount} was disclosed in the registration fee field.`
        : 'The listing text contains phrases requesting a registration, training, processing, or security deposit fee.';

    indicators.push({
      code: 'REGISTRATION_FEE_REQUEST',
      category: 'Financial Red Flag',
      title: 'Registration or Upfront Fee Requested',
      explanation: `${feeDetail} Legitimate employers and internships do not charge candidates to apply, verify documents, or secure onboarding slots.`,
      weightApplied: WEIGHTS.REGISTRATION_FEE,
      severity: 'high',
    });
  }

  // 2. Guaranteed Selection Promises
  if (KEYWORD_PATTERNS.GUARANTEED_SELECTION.some((rx) => rx.test(combinedText))) {
    indicators.push({
      code: 'GUARANTEED_SELECTION',
      category: 'Recruitment Claims',
      title: 'Unrealistic "Guaranteed Selection" Claim',
      explanation:
        'The posting promises guaranteed placement, instant offer letters, or selection without an interview. Authentic hiring processes evaluate candidates before extending offers.',
      weightApplied: WEIGHTS.GUARANTEED_SELECTION,
      severity: 'medium',
    });
  }

  // 3. Urgent Payment / Artificial Pressure
  if (KEYWORD_PATTERNS.URGENT_PRESSURE.some((rx) => rx.test(combinedText))) {
    indicators.push({
      code: 'URGENT_PAYMENT_PRESSURE',
      category: 'Psychological Pressure',
      title: 'Artificial Urgency or Payment Deadline Pressure',
      explanation:
        'The text pressures applicants to pay or register immediately with expiring-slot language, a common tactic to prevent candidates from verifying the opportunity.',
      weightApplied: WEIGHTS.URGENT_PAYMENT_PRESSURE,
      severity: 'medium',
    });
  }

  // 4. Unnecessary Sensitive Personal Information
  if (KEYWORD_PATTERNS.SENSITIVE_INFO.some((rx) => rx.test(combinedText))) {
    indicators.push({
      code: 'SENSITIVE_PERSONAL_INFO',
      category: 'Data Privacy',
      title: 'Unnecessary Sensitive Personal Data Requested',
      explanation:
        'The posting asks for sensitive documents or financial credentials (such as Aadhaar, PAN, bank account/PIN, OTP, CVV, or passport scans) before formal onboarding.',
      weightApplied: WEIGHTS.SENSITIVE_PERSONAL_INFO,
      severity: 'high',
    });
  }

  // 5. Suspicious Communication Patterns (WhatsApp/Telegram-only)
  if (KEYWORD_PATTERNS.SUSPICIOUS_COMMUNICATION.some((rx) => rx.test(combinedText))) {
    indicators.push({
      code: 'SUSPICIOUS_COMMUNICATION',
      category: 'Communication Channel',
      title: 'Informal Messaging-Only Recruitment Channel',
      explanation:
        'Candidates are directed exclusively to WhatsApp, Telegram, or social media DMs rather than an official careers portal or corporate email workflow.',
      weightApplied: WEIGHTS.SUSPICIOUS_COMMUNICATION,
      severity: 'medium',
    });
  }

  // 6. Missing Essential Company / Contact Information
  const missingSignals = [];
  if (!companyName || companyName.trim().length < 2) missingSignals.push('company name');
  if (!recruiterEmail && !applicationUrl) missingSignals.push('recruiter email and application URL');
  if (!recruiterName && !recruiterEmail) missingSignals.push('recruiter identity');
  if (description.trim().length < 50) missingSignals.push('detailed role responsibilities');

  if (missingSignals.length >= 2) {
    indicators.push({
      code: 'MISSING_COMPANY_INFO',
      category: 'Transparency',
      title: 'Insufficient Company or Role Information',
      explanation: `Key verification details are missing (${missingSignals.join(', ')}). Vague listings make it difficult to confirm the legitimacy of the recruiter.`,
      weightApplied: WEIGHTS.MISSING_COMPANY_INFO,
      severity: 'low',
    });
  }

  return { indicators };
};

module.exports = { analyzeKeywordsAndContent };
