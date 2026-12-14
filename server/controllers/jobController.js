const Job = require('../models/Job');
const Analysis = require('../models/Analysis');
const Report = require('../models/Report');
const SavedJob = require('../models/SavedJob');
const { evaluateOpportunityRisk } = require('../services/riskEngine');
const {
  normalizeText,
  extractDomainFromUrl,
  generateJobFingerprint,
  escapeRegex,
} = require('../utils/helpers');

const buildJobFields = (body) => ({
  title: body.title.trim(),
  normalizedTitle: normalizeText(body.title),
  companyName: body.companyName.trim(),
  normalizedCompanyName: normalizeText(body.companyName),
  description: body.description.trim(),
  jobType: body.jobType || 'internship',
  location: body.location?.trim() || 'Remote',
  workMode: body.workMode || 'remote',
  salary: body.salary?.trim() || '',
  recruiterName: body.recruiterName?.trim() || '',
  recruiterEmail: body.recruiterEmail?.trim().toLowerCase() || '',
  applicationUrl: body.applicationUrl?.trim() || '',
  normalizedDomain: extractDomainFromUrl(body.applicationUrl),
  applicationDeadline: body.applicationDeadline ? new Date(body.applicationDeadline) : undefined,
  registrationFee: {
    hasFee: Boolean(body.registrationFee?.hasFee) || Number(body.registrationFee?.amount || 0) > 0,
    amount: Number(body.registrationFee?.amount || 0),
    details: body.registrationFee?.details?.trim() || '',
  },
  additionalDetails: body.additionalDetails?.trim() || '',
});

/**
 * POST /api/jobs
 * Create a new job/internship submission and run initial automated risk evaluation.
 */
const createJob = async (req, res, next) => {
  try {
    const fields = buildJobFields(req.body);
    const fingerprint = generateJobFingerprint(fields);

    const job = await Job.create({
      ...fields,
      fingerprint,
      submittedBy: req.user._id,
      moderationStatus: 'Approved',
    });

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

    res.status(201).json({
      success: true,
      message: 'Opportunity submitted and evaluated successfully.',
      job,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/jobs
 * Browse, search, filter, and paginate opportunities.
 */
const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      jobType = '',
      location = '',
      riskLevel = '',
      moderationStatus = '',
      mine = '',
      sort = 'recent',
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // Public/student browsing excludes Removed listings unless viewing own submissions
    if (mine === 'true' && req.user) {
      query.submittedBy = req.user._id;
    } else {
      query.moderationStatus = { $ne: 'Removed' };
    }

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ title: rx }, { companyName: rx }, { location: rx }];
    }

    if (jobType && ['internship', 'full-time', 'part-time'].includes(jobType)) {
      query.jobType = jobType;
    }

    if (location.trim()) {
      query.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (riskLevel && ['Low Risk', 'Medium Risk', 'High Risk'].includes(riskLevel)) {
      query.latestRiskLevel = riskLevel;
    }

    if (
      moderationStatus &&
      ['Pending', 'Approved', 'Flagged', 'Confirmed Fraudulent'].includes(moderationStatus)
    ) {
      query.moderationStatus = moderationStatus;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    let sortObj = { createdAt: -1 };
    if (sort === 'risk_high') sortObj = { latestRiskScore: -1, createdAt: -1 };
    if (sort === 'risk_low') sortObj = { latestRiskScore: 1, createdAt: -1 };

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('submittedBy', 'name')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query),
    ]);

    // Attach saved flag if logged in
    let savedSet = new Set();
    if (req.user && jobs.length > 0) {
      const saved = await SavedJob.find({
        userId: req.user._id,
        jobId: { $in: jobs.map((j) => j._id) },
      })
        .select('jobId')
        .lean();
      savedSet = new Set(saved.map((s) => String(s.jobId)));
    }

    const enrichedJobs = jobs.map((j) => ({
      ...j,
      isSaved: savedSet.has(String(j._id)),
    }));

    res.json({
      success: true,
      jobs: enrichedJobs,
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
 * GET /api/jobs/:id
 * Fetch full opportunity details along with latest analysis and reviewed community warning count.
 */
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('submittedBy', 'name role').lean();
    if (!job || (job.moderationStatus === 'Removed' && req.user?.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    const [latestAnalysis, reviewedReports, totalReportsCount] = await Promise.all([
      Analysis.findOne({ jobId: job._id }).sort({ createdAt: -1 }).lean(),
      // Only reviewed reports contribute to public warnings; reporter identity is never projected
      Report.find({
        jobId: job._id,
        status: { $in: ['Confirmed Fraudulent', 'Resolved'] },
      })
        .select('reason status adminRemarks reviewedAt createdAt')
        .sort({ reviewedAt: -1 })
        .lean(),
      Report.countDocuments({ jobId: job._id, status: { $ne: 'Rejected' } }),
    ]);

    let isSaved = false;
    if (req.user) {
      const savedDoc = await SavedJob.findOne({ userId: req.user._id, jobId: job._id }).lean();
      isSaved = Boolean(savedDoc);
    }

    res.json({
      success: true,
      job: {
        ...job,
        isSaved,
      },
      latestAnalysis,
      communityWarnings: {
        reviewedCount: reviewedReports.length,
        pendingOrActiveCount: Math.max(0, totalReportsCount - reviewedReports.length),
        reviewedFindings: reviewedReports,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/jobs/:id
 * Allow submission owner or admin to update an opportunity and re-run risk analysis.
 */
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }

    const isOwner = String(job.submittedBy) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this submission.',
      });
    }

    const fields = buildJobFields({
      ...job.toObject(),
      ...req.body,
      registrationFee: req.body.registrationFee ?? job.registrationFee,
    });

    Object.assign(job, fields);
    job.fingerprint = generateJobFingerprint(fields);

    const assessment = await evaluateOpportunityRisk(job.toObject(), { excludeJobId: job._id });
    job.latestRiskScore = assessment.riskScore;
    job.latestRiskLevel = assessment.riskLevel;
    await job.save();

    res.json({
      success: true,
      message: 'Opportunity updated and re-evaluated.',
      job,
      assessment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/jobs/:id
 * Delete own submission (or admin) and clean up dependent records for referential consistency.
 */
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Opportunity not found.' });
    }

    const isOwner = String(job.submittedBy) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this submission.',
      });
    }

    await Promise.all([
      Analysis.deleteMany({ jobId: job._id }),
      Report.deleteMany({ jobId: job._id }),
      SavedJob.deleteMany({ jobId: job._id }),
      Job.deleteOne({ _id: job._id }),
    ]);

    res.json({
      success: true,
      message: 'Opportunity and related records deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
};
