const User = require('../models/User');
const Job = require('../models/Job');
const Analysis = require('../models/Analysis');
const Report = require('../models/Report');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const { notifyUser } = require('../services/notificationService');
const { escapeRegex } = require('../utils/helpers');

/**
 * GET /api/admin/dashboard
 * Real-time statistics and Recharts-ready series directly from MongoDB.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalJobs,
      totalAnalyses,
      riskDistributionRaw,
      totalReports,
      pendingReports,
      confirmedFraudJobs,
      verifiedCompanies,
      monthlyAnalysesRaw,
      monthlyReportsRaw,
      reportReasonRaw,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Job.countDocuments({ moderationStatus: { $ne: 'Removed' } }),
      Analysis.countDocuments(),
      Analysis.aggregate([
        { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
      ]),
      Report.countDocuments(),
      Report.countDocuments({ status: { $in: ['Pending', 'Under Review'] } }),
      Job.countDocuments({
        $or: [{ confirmedFraud: true }, { moderationStatus: 'Confirmed Fraudulent' }],
      }),
      Company.countDocuments({ verificationStatus: 'Verified' }),
      Analysis.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            analyses: { $sum: 1 },
            highRisk: {
              $sum: { $cond: [{ $eq: ['$riskLevel', 'High Risk'] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Report.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            reports: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Report.aggregate([
        { $group: { _id: '$reason', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const riskCounts = { 'Low Risk': 0, 'Medium Risk': 0, 'High Risk': 0 };
    for (const row of riskDistributionRaw) {
      if (riskCounts[row._id] !== undefined) {
        riskCounts[row._id] = row.count;
      }
    }

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const activityMap = new Map();

    for (const item of monthlyAnalysesRaw) {
      const label = `${monthNames[item._id.month - 1]} ${item._id.year}`;
      activityMap.set(label, {
        month: label,
        analyses: item.analyses,
        highRisk: item.highRisk,
        reports: 0,
      });
    }

    for (const item of monthlyReportsRaw) {
      const label = `${monthNames[item._id.month - 1]} ${item._id.year}`;
      const existing = activityMap.get(label) || {
        month: label,
        analyses: 0,
        highRisk: 0,
        reports: 0,
      };
      existing.reports = item.reports;
      activityMap.set(label, existing);
    }

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalJobs,
        totalAnalyses,
        lowRiskCount: riskCounts['Low Risk'],
        mediumRiskCount: riskCounts['Medium Risk'],
        highRiskCount: riskCounts['High Risk'],
        totalReports,
        pendingReports,
        confirmedFraudListings: confirmedFraudJobs,
        verifiedCompanies,
      },
      charts: {
        riskDistribution: [
          { name: 'Low Risk', value: riskCounts['Low Risk'] },
          { name: 'Medium Risk', value: riskCounts['Medium Risk'] },
          { name: 'High Risk', value: riskCounts['High Risk'] },
        ],
        monthlyActivity: Array.from(activityMap.values()),
        reportReasons: reportReasonRaw.map((r) => ({ name: r._id, count: r.count })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users
 */
const getUsers = async (req, res, next) => {
  try {
    const { search = '', role = '', page = 1, limit = 15 } = req.query;
    const query = {};

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ name: rx }, { email: rx }];
    }
    if (role && ['student', 'admin'].includes(role)) {
      query.role = role;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      users,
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
 * PUT /api/admin/users/:id
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive, role } = req.body;
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (String(targetUser._id) === String(req.user._id) && isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot deactivate their own active account.',
      });
    }

    if (typeof isActive === 'boolean') targetUser.isActive = isActive;
    if (role && ['student', 'admin'].includes(role)) targetUser.role = role;

    await targetUser.save();

    res.json({
      success: true,
      message: 'User account updated.',
      user: targetUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/jobs
 */
const getAdminJobs = async (req, res, next) => {
  try {
    const { search = '', moderationStatus = '', riskLevel = '', page = 1, limit = 15 } = req.query;
    const query = {};

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ title: rx }, { companyName: rx }, { recruiterEmail: rx }];
    }
    if (moderationStatus) query.moderationStatus = moderationStatus;
    if (riskLevel) query.latestRiskLevel = riskLevel;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('submittedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query),
    ]);

    res.json({
      success: true,
      jobs,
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
 * PUT /api/admin/jobs/:id/status
 */
const updateJobModerationStatus = async (req, res, next) => {
  try {
    const { moderationStatus, moderationNotes = '' } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job opportunity not found.' });
    }

    job.moderationStatus = moderationStatus;
    job.moderationNotes = moderationNotes.trim();
    job.confirmedFraud = moderationStatus === 'Confirmed Fraudulent';
    await job.save();

    await notifyUser({
      userId: job.submittedBy,
      title: `Submission Moderation Update: ${job.title}`,
      message: `Your submitted opportunity "${job.title}" (${job.companyName}) has been marked as "${moderationStatus}".${
        moderationNotes ? ` Note: ${moderationNotes}` : ''
      }`,
      type: moderationStatus === 'Confirmed Fraudulent' ? 'warning' : 'info',
      relatedLink: `/opportunities/${job._id}`,
      sendEmail: false,
    });

    res.json({
      success: true,
      message: 'Job moderation status updated.',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/notifications
 * Broadcast or send targeted security/system notification.
 */
const sendAdminNotification = async (req, res, next) => {
  try {
    const { targetUserId = '', title, message, type = 'security', sendEmail = false } = req.body;

    if (targetUserId) {
      const user = await User.findById(targetUserId).select('_id email');
      if (!user) {
        return res.status(404).json({ success: false, message: 'Target user not found.' });
      }
      const created = await notifyUser({
        userId: user._id,
        email: user.email,
        title: title.trim(),
        message: message.trim(),
        type,
        sendEmail: Boolean(sendEmail),
      });
      return res.status(201).json({
        success: true,
        message: 'Notification sent to user.',
        count: 1,
        notification: created,
      });
    }

    const students = await User.find({ role: 'student', isActive: true }).select('_id').lean();
    if (!students.length) {
      return res.status(200).json({
        success: true,
        message: 'No active student recipients found.',
        count: 0,
      });
    }

    const docs = students.map((s) => ({
      userId: s._id,
      title: title.trim(),
      message: message.trim(),
      type,
      relatedLink: '/safety-guidelines',
    }));

    await Notification.insertMany(docs);

    res.status(201).json({
      success: true,
      message: `Broadcast notification delivered to ${docs.length} student(s).`,
      count: docs.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/public/stats
 * Public non-sensitive platform statistics for landing page.
 */
const getPublicPlatformStats = async (req, res, next) => {
  try {
    const [totalAnalyses, verifiedCompanies, reviewedWarnings, totalJobs] = await Promise.all([
      Analysis.countDocuments(),
      Company.countDocuments({ verificationStatus: 'Verified' }),
      Report.countDocuments({ status: { $in: ['Confirmed Fraudulent', 'Resolved'] } }),
      Job.countDocuments({ moderationStatus: { $ne: 'Removed' } }),
    ]);

    res.json({
      success: true,
      stats: {
        totalAnalyses,
        verifiedCompanies,
        reviewedWarnings,
        totalJobs,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAdminJobs,
  updateJobModerationStatus,
  sendAdminNotification,
  getPublicPlatformStats,
};
