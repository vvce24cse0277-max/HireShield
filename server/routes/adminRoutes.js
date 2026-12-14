const express = require('express');
const { body, param } = require('express-validator');
const {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAdminJobs,
  updateJobModerationStatus,
  sendAdminNotification,
} = require('../controllers/adminController');
const { getAdminReports, reviewReport } = require('../controllers/reportController');
const {
  createCompany,
  updateCompany,
  deleteCompany,
} = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Strictly protect all admin endpoints
router.use(protect, requireAdmin);

router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getUsers);
router.put(
  '/users/:id',
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
    body('role').optional().isIn(['student', 'admin']).withMessage('Invalid role'),
  ],
  validateRequest,
  updateUserStatus
);

// Job moderation
router.get('/jobs', getAdminJobs);
router.put(
  '/jobs/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid job ID'),
    body('moderationStatus')
      .isIn(['Pending', 'Approved', 'Flagged', 'Confirmed Fraudulent', 'Removed'])
      .withMessage('Invalid moderation status'),
  ],
  validateRequest,
  updateJobModerationStatus
);

// Report management
router.get('/reports', getAdminReports);
router.put(
  '/reports/:id',
  [
    param('id').isMongoId().withMessage('Invalid report ID'),
    body('status')
      .isIn(['Pending', 'Under Review', 'Confirmed Fraudulent', 'Resolved', 'Rejected'])
      .withMessage('Invalid report status'),
  ],
  validateRequest,
  reviewReport
);

// Company Trust Database management
router.post(
  '/companies',
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Company name is required'),
    body('verificationStatus')
      .optional()
      .isIn(['Verified', 'Pending', 'Unverified', 'Flagged'])
      .withMessage('Invalid verification status'),
  ],
  validateRequest,
  createCompany
);
router.put(
  '/companies/:id',
  [
    param('id').isMongoId().withMessage('Invalid company ID'),
    body('verificationStatus')
      .optional()
      .isIn(['Verified', 'Pending', 'Unverified', 'Flagged'])
      .withMessage('Invalid verification status'),
  ],
  validateRequest,
  updateCompany
);
router.delete(
  '/companies/:id',
  [param('id').isMongoId().withMessage('Invalid company ID')],
  validateRequest,
  deleteCompany
);

// Admin notification broadcast / direct alert
router.post(
  '/notifications',
  [
    body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Notification title is required'),
    body('message').trim().isLength({ min: 5, max: 1000 }).withMessage('Notification message is required'),
    body('targetUserId').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid targetUserId'),
  ],
  validateRequest,
  sendAdminNotification
);

module.exports = router;
