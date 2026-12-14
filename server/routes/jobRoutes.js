const express = require('express');
const { body, param } = require('express-validator');
const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

const jobValidation = [
  body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Job title must be 3 to 140 characters'),
  body('companyName')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Company name must be 2 to 120 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 8000 })
    .withMessage('Job description must be at least 20 characters'),
  body('jobType')
    .optional()
    .isIn(['internship', 'full-time', 'part-time'])
    .withMessage('Invalid job type'),
  body('workMode')
    .optional()
    .isIn(['remote', 'hybrid', 'onsite'])
    .withMessage('Invalid work mode'),
  body('recruiterEmail')
    .optional({ checkFalsy: true })
    .isEmail()
    .withMessage('Invalid recruiter email format'),
];

router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, [param('id').isMongoId().withMessage('Invalid job ID')], validateRequest, getJobById);
router.post('/', protect, jobValidation, validateRequest, createJob);
router.put(
  '/:id',
  protect,
  [param('id').isMongoId().withMessage('Invalid job ID'), ...jobValidation],
  validateRequest,
  updateJob
);
router.delete('/:id', protect, [param('id').isMongoId().withMessage('Invalid job ID')], validateRequest, deleteJob);

module.exports = router;
