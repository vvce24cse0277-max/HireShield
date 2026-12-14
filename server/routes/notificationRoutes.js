const express = require('express');
const { param } = require('express-validator');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', [param('id').isMongoId().withMessage('Invalid notification ID')], validateRequest, markAsRead);

module.exports = router;
