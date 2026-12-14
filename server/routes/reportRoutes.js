const express = require('express');
const { body } = require('express-validator');
const {
  createReport,
  getMyReports,
  getPublicWarnings,
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { evidenceUpload } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.get('/public-warnings', getPublicWarnings);
router.get('/my-reports', protect, getMyReports);

router.post(
  '/',
  protect,
  evidenceUpload.single('evidence'),
  [
    body('jobId').isMongoId().withMessage('Valid jobId is required'),
    body('reason')
      .isIn([
        'Registration fee scam',
        'Fake recruiter',
        'Fake company',
        'Suspicious application link',
        'Misleading salary',
        'Personal information misuse',
        'Other',
      ])
      .withMessage('Please select a valid report reason'),
    body('description')
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Explanation must be between 10 and 2000 characters'),
  ],
  validateRequest,
  createReport
);

module.exports = router;
