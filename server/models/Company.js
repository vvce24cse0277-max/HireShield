const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    normalizedName: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },
    officialWebsite: {
      type: String,
      trim: true,
      maxlength: [300, 'Website URL cannot exceed 300 characters'],
      default: '',
    },
    officialDomain: {
      type: String,
      lowercase: true,
      trim: true,
      maxlength: [160, 'Domain cannot exceed 160 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    industry: {
      type: String,
      trim: true,
      maxlength: [100, 'Industry cannot exceed 100 characters'],
      default: 'Technology',
    },
    verificationStatus: {
      type: String,
      enum: ['Verified', 'Pending', 'Unverified', 'Flagged'],
      default: 'Pending',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Admin notes cannot exceed 1000 characters'],
      default: '',
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    lastReviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

companySchema.index({ normalizedName: 1, officialDomain: 1 });
companySchema.index({ officialDomain: 1 });
companySchema.index({ verificationStatus: 1 });

companySchema.pre('save', function (next) {
  if (this.name) {
    this.normalizedName = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (this.officialDomain) {
    this.officialDomain = this.officialDomain
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0]
      .trim();
  }
  next();
});

module.exports = mongoose.model('Company', companySchema);
