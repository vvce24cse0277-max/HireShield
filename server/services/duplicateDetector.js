const Job = require('../models/Job');
const { WEIGHTS } = require('../utils/riskRules');
const {
  generateJobFingerprint,
  computeTextSimilarity,
  normalizeText,
} = require('../utils/helpers');

/**
 * Detect exact fingerprint duplicates and text-similar listings in the Jobs collection.
 * Never automatically declares two opportunities fraudulent merely for text similarity;
 * adds a single non-double-counting indicator only when matched against previously flagged/duplicated listings.
 */
const detectDuplicateOpportunity = async ({
  excludeJobId = null,
  title = '',
  companyName = '',
  description = '',
  applicationUrl = '',
  recruiterEmail = '',
}) => {
  const fingerprint = generateJobFingerprint({
    title,
    companyName,
    applicationUrl,
    recruiterEmail,
  });

  const baseFilter = excludeJobId ? { _id: { $ne: excludeJobId } } : {};

  // 1. Check exact fingerprint match
  const exactMatch = await Job.findOne({
    ...baseFilter,
    fingerprint,
    moderationStatus: { $ne: 'Removed' },
  })
    .sort({ createdAt: -1 })
    .lean();

  if (exactMatch) {
    const isFlaggedOrFraud =
      exactMatch.confirmedFraud ||
      ['Flagged', 'Confirmed Fraudulent'].includes(exactMatch.moderationStatus) ||
      (exactMatch.reviewedReportCount || 0) > 0;

    const indicators = [];
    if (isFlaggedOrFraud) {
      indicators.push({
        code: 'DUPLICATE_OF_FLAGGED_JOB',
        category: 'Duplicate Detection',
        title: 'Matches Previously Flagged or Reported Opportunity',
        explanation: `This submission shares an exact fingerprint (title, company, and contact domain) with an earlier listing ("${exactMatch.title}" at ${exactMatch.companyName}) that was flagged or reported (${exactMatch.moderationStatus}).`,
        weightApplied: WEIGHTS.DUPLICATE_OR_FLAGGED,
        severity: 'high',
      });
    } else {
      indicators.push({
        code: 'EXACT_DUPLICATE_LISTING',
        category: 'Duplicate Detection',
        title: 'Duplicate of Previously Submitted Listing',
        explanation: `An identical opportunity ("${exactMatch.title}" at ${exactMatch.companyName}) already exists in HireShield. Duplicated postings are not automatically fraudulent, so check the existing listing's history.`,
        weightApplied: Math.round(WEIGHTS.DUPLICATE_OR_FLAGGED * 0.5),
        severity: 'low',
      });
    }

    return {
      fingerprint,
      duplicateMatch: {
        isDuplicate: true,
        matchType: 'exact_fingerprint',
        matchedJobId: exactMatch._id,
        matchedTitle: exactMatch.title,
        matchedCompany: exactMatch.companyName,
        matchedModerationStatus: exactMatch.moderationStatus,
        similarityScore: 1,
        note: isFlaggedOrFraud
          ? 'Exact duplicate of a previously flagged or reported submission.'
          : 'Exact duplicate of an existing submission in the database.',
      },
      indicators,
    };
  }

  // 2. Text similarity against recent active/flagged opportunities
  const recentJobs = await Job.find({
    ...baseFilter,
    moderationStatus: { $ne: 'Removed' },
  })
    .select('title companyName description moderationStatus confirmedFraud reviewedReportCount')
    .sort({ createdAt: -1 })
    .limit(60)
    .lean();

  const currentCombined = `${normalizeText(title)} ${normalizeText(description)}`;
  let bestMatch = null;
  let bestSimilarity = 0;

  for (const job of recentJobs) {
    const candidateCombined = `${normalizeText(job.title)} ${normalizeText(job.description)}`;
    const similarity = computeTextSimilarity(currentCombined, candidateCombined);
    if (similarity > bestSimilarity) {
      bestSimilarity = similarity;
      bestMatch = job;
    }
  }

  if (bestMatch && bestSimilarity >= 0.65) {
    const isFlaggedOrFraud =
      bestMatch.confirmedFraud ||
      ['Flagged', 'Confirmed Fraudulent'].includes(bestMatch.moderationStatus) ||
      (bestMatch.reviewedReportCount || 0) > 0;

    const indicators = [];
    if (isFlaggedOrFraud) {
      indicators.push({
        code: 'SIMILAR_TO_FLAGGED_JOB',
        category: 'Duplicate Detection',
        title: 'High Text Similarity to a Flagged Listing',
        explanation: `This description shares ${Math.round(bestSimilarity * 100)}% textual overlap with a previously flagged listing ("${bestMatch.title}" at ${bestMatch.companyName}). Scam templates are frequently reused across company names.`,
        weightApplied: WEIGHTS.DUPLICATE_OR_FLAGGED,
        severity: 'high',
      });
    } else {
      indicators.push({
        code: 'SIMILAR_EXISTING_LISTING',
        category: 'Duplicate Detection',
        title: 'Similar Description to Existing Listing',
        explanation: `This listing shares ${Math.round(bestSimilarity * 100)}% textual similarity with "${bestMatch.title}" at ${bestMatch.companyName}. Shared templates alone do not confirm fraud, but warrant closer review.`,
        weightApplied: Math.round(WEIGHTS.DUPLICATE_OR_FLAGGED * 0.4),
        severity: 'low',
      });
    }

    return {
      fingerprint,
      duplicateMatch: {
        isDuplicate: true,
        matchType: 'similar_text',
        matchedJobId: bestMatch._id,
        matchedTitle: bestMatch.title,
        matchedCompany: bestMatch.companyName,
        matchedModerationStatus: bestMatch.moderationStatus,
        similarityScore: bestSimilarity,
        note: `Text similarity of ${Math.round(bestSimilarity * 100)}% detected with an existing submission.`,
      },
      indicators,
    };
  }

  return {
    fingerprint,
    duplicateMatch: {
      isDuplicate: false,
      matchType: 'none',
      matchedJobId: null,
      matchedTitle: '',
      matchedCompany: '',
      matchedModerationStatus: '',
      similarityScore: 0,
      note: 'No duplicate or closely matching prior listing found.',
    },
    indicators: [],
  };
};

module.exports = { detectDuplicateOpportunity };
