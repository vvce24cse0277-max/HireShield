const Report = require('../models/Report');
const Job = require('../models/Job');
const { notifyAdmins, notifyUser } = require('../services/notificationService');

/**
 * POST /api/reports
 * Submit a community suspicious job report. Supports optional uploaded evidence file.
 */
const createReport = async (req, res, next) => {
  try {
    const { jobId, reason, description } = req.body;

    const job = await Job.findById(jobId);
    if (!job || job.moderationStatus === 'Removed') {
      return res.status(404).json({
        success: false,
        message: 'Referenced job opportunity was not found.',
      });
    }

    // Prevent duplicate pending complaint by the same student for the same job
    const existingOpen = await Report.findOne({
      userId: req.user._id,
      jobId,
      status: { $in: ['Pending', 'Under Review'] },
    });
    if (existingOpen) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active report under review for this listing.',
      });
    }

    const evidence = req.file
      ? {
          originalName: req.file.originalname,
          filename: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
        }
      : { originalName: '', filename: '', mimeType: '', size: 0 };

    const report = await Report.create({
      userId: req.user._id,
      jobId,
      reason,
      description: description.trim(),
      evidence,
      status: 'Pending',
    });

    await notifyAdmins({
      title: `New Suspicious Job Report: ${job.title}`,
      message: `Reason: ${reason} — Company: ${job.companyName}. Submitted for administrative investigation.`,
      type: 'report',
      relatedLink: '/admin/reports',
    });

    res.status(201).json({
      success: true,
      message: 'Your report has been submitted and is pending administrative review.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/my-reports
 */
const getMyReports = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [reports, total] = await Promise.all([
      Report.find({ userId: req.user._id })
        .populate('jobId', 'title companyName moderationStatus latestRiskScore latestRiskLevel')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Report.countDocuments({ userId: req.user._id }),
    ]);

    res.json({
      success: true,
      reports,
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
 * GET /api/reports/public-warnings
 * Return reviewed community warnings WITHOUT exposing student reporter identities.
 */
const getPublicWarnings = async (req, res, next) => {
  try {
    const warnings = await Report.find({
      status: { $in: ['Confirmed Fraudulent', 'Resolved'] },
    })
      .select('jobId reason description status adminRemarks reviewedAt createdAt')
      .populate('jobId', 'title companyName location jobType latestRiskScore latestRiskLevel moderationStatus')
      .sort({ reviewedAt: -1, createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      warnings: warnings.filter((w) => w.jobId && w.jobId.moderationStatus !== 'Removed'),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/reports
 * Admin endpoint to review all community complaints.
 */
const getAdminReports = async (req, res, next) => {
  try {
    const { status = '', page = 1, limit = 15 } = req.query;
    const query = {};
    if (status) query.status = status;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('userId', 'name email')
        .populate('jobId', 'title companyName recruiterEmail applicationUrl moderationStatus latestRiskScore')
        .populate('reviewedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Report.countDocuments(query),
    ]);

    res.json({
      success: true,
      reports,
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
 * PUT /api/admin/reports/:id
 * Admin reviews report, updates status/remarks, updates job reviewedReportCount / fraud confirmation,
 * and notifies the reporting student.
 */
const reviewReport = async (req, res, next) => {
  try {
    const { status, adminRemarks = '', markJobConfirmedFraud = false } = req.body;

    const report = await Report.findById(req.params.id).populate('jobId', 'title companyName');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    report.status = status;
    report.adminRemarks = adminRemarks.trim();
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();
    await report.save();

    // Update parent job warning counters based ONLY on reviewed complaints
    if (report.jobId) {
      const reviewedCount = await Report.countDocuments({
        jobId: report.jobId._id,
        status: { $in: ['Confirmed Fraudulent', 'Resolved'] },
      });

      const jobUpdate = { reviewedReportCount: reviewedCount };
      if (status === 'Confirmed Fraudulent' || markJobConfirmedFraud) {
        jobUpdate.confirmedFraud = true;
        jobUpdate.moderationStatus = 'Confirmed Fraudulent';
      } else if (status === 'Resolved') {
        jobUpdate.moderationStatus = 'Flagged';
      }

      await Job.findByIdAndUpdate(report.jobId._id, jobUpdate);
    }

    await notifyUser({
      userId: report.userId,
      title: `Report Status Updated: ${status}`,
      message: `Your report regarding "${report.jobId?.title || 'a job listing'}" is now marked as "${status}".${
        adminRemarks ? ` Reviewer note: ${adminRemarks}` : ''
      }`,
      type: 'report',
      relatedLink: '/my-reports',
      sendEmail: true,
    });

    res.json({
      success: true,
      message: 'Report reviewed successfully.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getMyReports,
  getPublicWarnings,
  getAdminReports,
  reviewReport,
};
