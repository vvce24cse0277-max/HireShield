const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters'],
    },
    normalizedTitle: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    normalizedCompanyName: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [8000, 'Description cannot exceed 8000 characters'],
    },
    jobType: {
      type: String,
      enum: ['internship', 'full-time', 'part-time'],
      required: [true, 'Job type is required'],
      default: 'internship',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: 'Remote',
    },
    workMode: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite'],
      default: 'remote',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [120, 'Salary/stipend cannot exceed 120 characters'],
      default: '',
    },
    recruiterName: {
      type: String,
      trim: true,
      maxlength: [100, 'Recruiter name cannot exceed 100 characters'],
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [160, 'Recruiter email cannot exceed 160 characters'],
      default: '',
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters'],
      default: '',
    },
    normalizedDomain: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },
    applicationDeadline: {
      type: Date,
    },
    registrationFee: {
      hasFee: { type: Boolean, default: false },
      amount: { type: Number, min: 0, default: 0 },
      details: { type: String, trim: true, maxlength: 300, default: '' },
    },
    additionalDetails: {
      type: String,
      trim: true,
      maxlength: [2000, 'Additional details cannot exceed 2000 characters'],
      default: '',
    },
    fingerprint: {
      type: String,
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    moderationStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Flagged', 'Confirmed Fraudulent', 'Removed'],
      default: 'Approved',
    },
    moderationNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    latestRiskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    latestRiskLevel: {
      type: String,
      enum: ['Low Risk', 'Medium Risk', 'High Risk', null],
      default: null,
    },
    confirmedFraud: {
      type: Boolean,
      default: false,
    },
    reviewedReportCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ title: 'text', companyName: 'text', description: 'text' });
jobSchema.index({ moderationStatus: 1, latestRiskLevel: 1, createdAt: -1 });
jobSchema.index({ submittedBy: 1, createdAt: -1 });
jobSchema.index({ jobType: 1, location: 1 });

module.exports = mongoose.model('Job', jobSchema);
