const express = require('express');
const { param } = require('express-validator');
const { getCompanies, getCompanyById } = require('../controllers/companyController');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.get('/', getCompanies);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid company ID')], validateRequest, getCompanyById);

module.exports = router;
