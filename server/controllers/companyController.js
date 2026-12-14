const Company = require('../models/Company');
const { escapeRegex } = require('../utils/helpers');

/**
 * GET /api/companies
 * Public & student directory of companies in the Trust Database.
 */
const getCompanies = async (req, res, next) => {
  try {
    const { search = '', status = '', page = 1, limit = 20 } = req.query;
    const query = {};

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ name: rx }, { officialDomain: rx }, { industry: rx }];
    }

    if (status && ['Verified', 'Pending', 'Unverified', 'Flagged'].includes(status)) {
      query.verificationStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [companies, total] = await Promise.all([
      Company.find(query).sort({ verificationStatus: 1, name: 1 }).skip(skip).limit(limitNum).lean(),
      Company.countDocuments(query),
    ]);

    res.json({
      success: true,
      companies,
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
 * GET /api/companies/:id
 */
const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).lean();
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company record not found.' });
    }
    res.json({ success: true, company });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/companies
 */
const createCompany = async (req, res, next) => {
  try {
    const {
      name,
      officialWebsite = '',
      officialDomain = '',
      description = '',
      industry = 'Technology',
      verificationStatus = 'Pending',
      adminNotes = '',
    } = req.body;

    const company = await Company.create({
      name: name.trim(),
      officialWebsite: officialWebsite.trim(),
      officialDomain: officialDomain.trim().toLowerCase(),
      description: description.trim(),
      industry: industry.trim(),
      verificationStatus,
      adminNotes: adminNotes.trim(),
      addedBy: req.user._id,
      reviewedBy: verificationStatus === 'Verified' || verificationStatus === 'Flagged' ? req.user._id : undefined,
      lastReviewedAt:
        verificationStatus === 'Verified' || verificationStatus === 'Flagged' ? new Date() : undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Company record created successfully.',
      company,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/admin/companies/:id
 */
const updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company record not found.' });
    }

    const allowedFields = [
      'name',
      'officialWebsite',
      'officialDomain',
      'description',
      'industry',
      'verificationStatus',
      'adminNotes',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        company[field] =
          typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    }

    if (req.body.verificationStatus) {
      company.reviewedBy = req.user._id;
      company.lastReviewedAt = new Date();
    }

    await company.save();

    res.json({
      success: true,
      message: 'Company record updated successfully.',
      company,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/companies/:id
 */
const deleteCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company record not found.' });
    }
    res.json({
      success: true,
      message: 'Company record deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
};
