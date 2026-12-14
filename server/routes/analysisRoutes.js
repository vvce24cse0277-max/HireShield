const express = require('express');
const { body, param } = require('express-validator');
const rateLimit = require('express-rate-limit');
const {
  analyzeOpportunity,
  getAnalysisHistory,
  getStudentAnalysisStats,
  getAnalysisById,
  downloadAnalysisPdf,
} = require('../controllers/analysisController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

const analysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Analysis rate limit reached. Please wait a few minutes before submitting again.',
  },
});

router.post(
  '/analyze',
  protect,
  analysisLimiter,
  [
    body('jobId').optional().isMongoId().withMessage('Invalid jobId'),
    body('title')
      .if(body('jobId').not().exists())
      .trim()
      .isLength({ min: 3, max: 140 })
      .withMessage('Job title must be 3 to 140 characters'),
    body('companyName')
      .if(body('jobId').not().exists())
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Company name must be 2 to 120 characters'),
    body('description')
      .if(body('jobId').not().exists())
      .trim()
      .isLength({ min: 20, max: 8000 })
      .withMessage('Job description must be at least 20 characters'),
  ],
  validateRequest,
  analyzeOpportunity
);

router.get('/history', protect, getAnalysisHistory);
router.get('/stats', protect, getStudentAnalysisStats);
router.get('/:id', protect, [param('id').isMongoId().withMessage('Invalid analysis ID')], validateRequest, getAnalysisById);
router.get('/:id/pdf', protect, [param('id').isMongoId().withMessage('Invalid analysis ID')], validateRequest, downloadAnalysisPdf);

module.exports = router;
