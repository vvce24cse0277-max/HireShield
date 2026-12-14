const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    reason: {
      type: String,
      enum: [
        'Registration fee scam',
        'Fake recruiter',
        'Fake company',
        'Suspicious application link',
        'Misleading salary',
        'Personal information misuse',
        'Other',
      ],
      required: [true, 'Report reason is required'],
    },
    description: {
      type: String,
      required: [true, 'Explanation is required'],
      trim: true,
      minlength: [10, 'Explanation must be at least 10 characters'],
      maxlength: [2000, 'Explanation cannot exceed 2000 characters'],
    },
    evidence: {
      originalName: { type: String, default: '' },
      filename: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      size: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Confirmed Fraudulent', 'Resolved', 'Rejected'],
      default: 'Pending',
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: [1000, 'Admin remarks cannot exceed 1000 characters'],
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ userId: 1, createdAt: -1 });
reportSchema.index({ jobId: 1, status: 1 });
reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
