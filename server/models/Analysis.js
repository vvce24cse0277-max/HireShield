const mongoose = require('mongoose');

const indicatorSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    explanation: { type: String, required: true },
    weightApplied: { type: Number, required: true },
    severity: { type: String, enum: ['low', 'medium', 'high', 'positive'], default: 'medium' },
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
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
    snapshot: {
      title: String,
      companyName: String,
      jobType: String,
      location: String,
      workMode: String,
      salary: String,
      recruiterName: String,
      recruiterEmail: String,
      applicationUrl: String,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['Low Risk', 'Medium Risk', 'High Risk'],
      required: true,
    },
    indicators: [indicatorSchema],
    positiveIndicators: [indicatorSchema],
    recommendations: [{ type: String }],
    duplicateMatch: {
      isDuplicate: { type: Boolean, default: false },
      matchType: { type: String, enum: ['none', 'exact_fingerprint', 'similar_text'], default: 'none' },
      matchedJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
      matchedTitle: { type: String, default: '' },
      matchedCompany: { type: String, default: '' },
      matchedModerationStatus: { type: String, default: '' },
      similarityScore: { type: Number, default: 0 },
      note: { type: String, default: '' },
    },
    urlAnalysis: {
      provided: Boolean,
      isValidFormat: Boolean,
      usesHttps: Boolean,
      hostname: String,
      flags: [String],
      limitationNote: String,
    },
    emailAnalysis: {
      provided: Boolean,
      isValidFormat: Boolean,
      domain: String,
      isGenericProvider: Boolean,
      matchesCompanyDomain: Boolean,
      flags: [String],
      limitationNote: String,
    },
    companyVerification: {
      matchedCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
      status: { type: String, default: 'Unverified' },
      officialDomain: { type: String, default: '' },
      officialWebsite: { type: String, default: '' },
      note: { type: String, default: '' },
    },
    analysisVersion: {
      type: String,
      default: '1.0.0',
    },
    disclaimer: {
      type: String,
      default:
        'This automated risk assessment is based on explainable heuristic rules and local verification records. A high score indicates warning signals requiring caution, not conclusive proof of fraud.',
    },
  },
  {
    timestamps: true,
  }
);

analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ jobId: 1, createdAt: -1 });
analysisSchema.index({ riskLevel: 1, createdAt: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
