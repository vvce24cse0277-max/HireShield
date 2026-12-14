const { WEIGHTS } = require('../utils/riskRules');

/**
 * Evaluate salary/stipend claims for unrealistic compensation patterns.
 * Handles INR/USD formats heuristically without claiming exact market valuation.
 */
const analyzeSalaryClaim = ({ salary = '', jobType = 'internship', description = '' }) => {
  const indicators = [];
  const raw = `${salary || ''} ${description || ''}`.toLowerCase();
  const salaryStr = String(salary || '').trim().toLowerCase();

  if (!salaryStr) {
    return { indicators };
  }

  // Extract numeric figures (supports commas and 'k' / 'lakh' / 'lpa')
  const extractNumbers = (text) => {
    const matches = [];
    const regex = /(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakh|lakhs|lac|lacs|lpa)?/gi;
    let m;
    while ((m = regex.exec(text)) !== null) {
      let num = parseFloat(m[1].replace(/,/g, ''));
      if (Number.isNaN(num)) continue;
      const unit = (m[2] || '').toLowerCase();
      if (unit === 'k' || unit === 'thousand') num *= 1000;
      if (unit === 'lakh' || unit === 'lakhs' || unit === 'lac' || unit === 'lacs' || unit === 'lpa') {
        num *= 100000;
      }
      matches.push({ value: num, unit });
    }
    return matches;
  };

  const nums = extractNumbers(salaryStr);
  const maxVal = nums.length > 0 ? Math.max(...nums.map((n) => n.value)) : 0;

  const isMonthly = /month|\/mo|per\s*month|pm\b|stipend/i.test(salaryStr);
  const isWeeklyOrDaily = /week|day|daily|weekly|hour/i.test(salaryStr);
  const isUsd = /\$|usd/i.test(salaryStr);

  let unrealistic = false;
  let reason = '';

  if (jobType === 'internship') {
    if (!isUsd && isMonthly && maxVal >= 120000) {
      unrealistic = true;
      reason = `Advertised internship stipend (${salary}) is unusually high compared to standard student internship ranges.`;
    } else if (isUsd && isMonthly && maxVal >= 15000) {
      unrealistic = true;
      reason = `Advertised internship stipend (${salary}) appears disproportionately high for an entry-level internship.`;
    } else if (isWeeklyOrDaily && maxVal >= 25000 && !isUsd) {
      unrealistic = true;
      reason = `Advertised daily/weekly internship payout (${salary}) matches common "easy money" scam bait patterns.`;
    }
  } else {
    // Full-time / part-time extreme bait check
    if (isWeeklyOrDaily && !isUsd && maxVal >= 25000) {
      unrealistic = true;
      reason = `Promised daily or weekly earnings (${salary}) are abnormally high for standard entry-level roles.`;
    } else if (!isUsd && isMonthly && maxVal >= 350000 && /fresher|no experience|part.?time|data entry/i.test(raw)) {
      unrealistic = true;
      reason = `High monthly pay (${salary}) paired with "no experience" or simple data-entry framing is a frequent fraudulent bait tactic.`;
    }
  }

  // Also check explicit "earn 50,000/week from home" style hype phrases
  if (
    !unrealistic &&
    /\bearn\s*(?:up\s*to\s*)?(?:rs\.?|inr|\$|₹)?\s*\d[\d,]*\s*(?:per\s*day|daily|per\s*week|weekly)\b/i.test(raw) &&
    /part.?time|work\s*from\s*home|no\s*experience/i.test(raw)
  ) {
    unrealistic = true;
    reason = 'The listing advertises high daily/weekly income with minimal skill requirements, a hallmark of task-scam or fake job postings.';
  }

  if (unrealistic) {
    indicators.push({
      code: 'UNREALISTIC_SALARY',
      category: 'Compensation Claims',
      title: 'Potentially Unrealistic Salary or Stipend Claim',
      explanation: `${reason} Cross-check typical compensation for this role on reputable career portals.`,
      weightApplied: WEIGHTS.UNREALISTIC_SALARY,
      severity: 'medium',
    });
  }

  return { indicators };
};

module.exports = { analyzeSalaryClaim };
