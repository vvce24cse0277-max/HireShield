const Job = require('../models/Job');
const Analysis = require('../models/Analysis');
const { evaluateOpportunityRisk } = require('../services/riskEngine');
const { streamAnalysisPdf } = require('../services/pdfService');
const { notifyUser } = require('../services/notificationService');
const {
  normalizeText,
  extractDomainFromUrl,
  generateJobFingerprint,
  escapeRegex,
} = require('../utils/helpers');

/**
 * POST /api/analysis/analyze
 * Analyze either an existing jobId or a newly submitted opportunity payload.
 */
const analyzeOpportunity = async (req, res, next) => {
  try {
    let job = null;

    if (req.body.jobId) {
      job = await Job.findById(req.body.jobId);
      if (!job) {
        return res.status(404).json({
          success: false,
          message: 'Referenced job opportunity not found.',
        });
      }
    } else {
      const fields = {
        title: req.body.title.trim(),
        normalizedTitle: normalizeText(req.body.title),
        companyName: req.body.companyName.trim(),
        normalizedCompanyName: normalizeText(req.body.companyName),
        description: req.body.description.trim(),
        jobType: req.body.jobType || 'internship',
        location: req.body.location?.trim() || 'Remote',
        workMode: req.body.workMode || 'remote',
        salary: req.body.salary?.trim() || '',
        recruiterName: req.body.recruiterName?.trim() || '',
        recruiterEmail: req.body.recruiterEmail?.trim().toLowerCase() || '',
        applicationUrl: req.body.applicationUrl?.trim() || '',
        normalizedDomain: extractDomainFromUrl(req.body.applicationUrl),
        applicationDeadline: req.body.applicationDeadline
          ? new Date(req.body.applicationDeadline)
          : undefined,
        registrationFee: {
          hasFee:
            Boolean(req.body.registrationFee?.hasFee) ||
            Number(req.body.registrationFee?.amount || 0) > 0,
          amount: Number(req.body.registrationFee?.amount || 0),
          details: req.body.registrationFee?.details?.trim() || '',
        },
        additionalDetails: req.body.additionalDetails?.trim() || '',
      };

      const fingerprint = generateJobFingerprint(fields);
      job = await Job.create({
        ...fields,
        fingerprint,
        submittedBy: req.user._id,
        moderationStatus: 'Approved',
      });
    }

    const assessment = await evaluateOpportunityRisk(job.toObject(), { excludeJobId: job._id });

    job.latestRiskScore = assessment.riskScore;
    job.latestRiskLevel = assessment.riskLevel;
    await job.save();

    const analysis = await Analysis.create({
      userId: req.user._id,
      jobId: job._id,
      snapshot: {
        title: job.title,
        companyName: job.companyName,
        jobType: job.jobType,
        location: job.location,
        workMode: job.workMode,
        salary: job.salary,
        recruiterName: job.recruiterName,
        recruiterEmail: job.recruiterEmail,
        applicationUrl: job.applicationUrl,
      },
      ...assessment,
    });

    if (assessment.riskLevel === 'High Risk') {
      await notifyUser({
        userId: req.user._id,
        title: `High-Risk Signals Detected: ${job.title}`,
        message: `Your analysis for "${job.title}" at ${job.companyName} scored ${assessment.riskScore}/100 (High Risk). Review detected indicators carefully before proceeding.`,
        type: 'warning',
        relatedLink: `/analysis/${analysis._id}`,
        sendEmail: false,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Risk assessment completed.',
      analysis,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analysis/history
 * Retrieve authenticated user's analysis history (or all for admin if ?all=true).
 */
const getAnalysisHistory = async (req, res, next) => {
  try {
    const { search = '', riskLevel = '', page = 1, limit = 10, all = 'false' } = req.query;

    const query = {};
    if (!(req.user.role === 'admin' && all === 'true')) {
      query.userId = req.user._id;
    }

    if (riskLevel && ['Low Risk', 'Medium Risk', 'High Risk'].includes(riskLevel)) {
      query.riskLevel = riskLevel;
    }

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ 'snapshot.title': rx }, { 'snapshot.companyName': rx }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [analyses, total] = await Promise.all([
      Analysis.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Analysis.countDocuments(query),
    ]);

    res.json({
      success: true,
      analyses,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analysis/stats
 * Student dashboard analytics aggregated from real MongoDB records.
 */
const getStudentAnalysisStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [groupedCounts, recentAnalyses] = await Promise.all([
      Analysis.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: '$riskLevel',
            count: { $sum: 1 },
            avgScore: { $avg: '$riskScore' },
          },
        },
      ]),
      Analysis.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('snapshot riskScore riskLevel createdAt jobId')
        .lean(),
    ]);

    const stats = {
      totalAnalyses: 0,
      lowRisk: 0,
      mediumRisk: 0,
      highRisk: 0,
    };

    for (const row of groupedCounts) {
      stats.totalAnalyses += row.count;
      if (row._id === 'Low Risk') stats.lowRisk = row.count;
      if (row._id === 'Medium Risk') stats.mediumRisk = row.count;
      if (row._id === 'High Risk') stats.highRisk = row.count;
    }

    res.json({
      success: true,
      stats,
      recentAnalyses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analysis/:id
 */
const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
      .populate('jobId')
      .populate('duplicateMatch.matchedJobId', 'title companyName moderationStatus latestRiskScore')
      .lean();

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis report not found.',
      });
    }

    const isOwner = String(analysis.userId) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this analysis report.',
      });
    }

    res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analysis/:id/pdf
 */
const downloadAnalysisPdf = async (req, res, next) => {
  try {
    const analysis = await Analysis.findById(req.params.id).lean();
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis report not found.',
      });
    }

    const isOwner = String(analysis.userId) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to download this report.',
      });
    }

    streamAnalysisPdf(analysis, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeOpportunity,
  getAnalysisHistory,
  getStudentAnalysisStats,
  getAnalysisById,
  downloadAnalysisPdf,
};
