const express = require('express');
const { param } = require('express-validator');
const { saveJob, getSavedJobs, unsaveJob } = require('../controllers/savedJobController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getSavedJobs);
router.post('/:jobId', [param('jobId').isMongoId().withMessage('Invalid jobId')], validateRequest, saveJob);
router.delete('/:jobId', [param('jobId').isMongoId().withMessage('Invalid jobId')], validateRequest, unsaveJob);

module.exports = router;
