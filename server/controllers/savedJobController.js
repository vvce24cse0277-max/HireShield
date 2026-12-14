const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');

/**
 * POST /api/saved-jobs/:jobId
 */
const saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job || job.moderationStatus === 'Removed') {
      return res.status(404).json({ success: false, message: 'Job opportunity not found.' });
    }

    const existing = await SavedJob.findOne({ userId: req.user._id, jobId });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Opportunity is already in your saved list.',
        savedJob: existing,
      });
    }

    const savedJob = await SavedJob.create({ userId: req.user._id, jobId });
    res.status(201).json({
      success: true,
      message: 'Opportunity saved to bookmarks.',
      savedJob,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/saved-jobs
 */
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ userId: req.user._id })
      .populate({
        path: 'jobId',
        match: { moderationStatus: { $ne: 'Removed' } },
      })
      .sort({ createdAt: -1 })
      .lean();

    const validSaved = saved.filter((item) => Boolean(item.jobId));

    res.json({
      success: true,
      savedJobs: validSaved,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/saved-jobs/:jobId
 */
const unsaveJob = async (req, res, next) => {
  try {
    const removed = await SavedJob.findOneAndDelete({
      userId: req.user._id,
      jobId: req.params.jobId,
    });

    if (!removed) {
      return res.status(404).json({
        success: false,
        message: 'Saved bookmark not found.',
      });
    }

    res.json({
      success: true,
      message: 'Removed from saved opportunities.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveJob,
  getSavedJobs,
  unsaveJob,
};
