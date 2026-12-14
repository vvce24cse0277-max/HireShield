const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');
const User = require('../models/User');

let cachedTransporter = null;

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
};

/**
 * Send an optional email via Nodemailer if SMTP is configured.
 * Fails gracefully so core features remain operational without SMTP credentials.
 */
const sendEmailIfConfigured = async ({ to, subject, text, html }) => {
  const transporter = getTransporter();
  if (!transporter || !to) {
    return { sent: false, skipped: true, reason: 'SMTP not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"HireShield Security" <noreply@hireshield.local>',
      to,
      subject,
      text,
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.warn(`[NotificationService] Email delivery skipped/failed: ${error.message}`);
    return { sent: false, error: error.message };
  }
};

/**
 * Create an in-app notification and optionally send an email notification.
 */
const notifyUser = async ({
  userId,
  email = null,
  title,
  message,
  type = 'info',
  relatedLink = '',
  sendEmail = false,
}) => {
  const notification = await Notification.create({
    userId,
    title,
    message,
    type,
    relatedLink,
  });

  if (sendEmail) {
    let targetEmail = email;
    if (!targetEmail) {
      const user = await User.findById(userId).select('email').lean();
      targetEmail = user?.email;
    }
    if (targetEmail) {
      await sendEmailIfConfigured({
        to: targetEmail,
        subject: `[HireShield] ${title}`,
        text: `${title}\n\n${message}\n\nYour Career Deserves Genuine Opportunities. — HireShield`,
      });
    }
  }

  return notification;
};

/**
 * Notify all active administrators (e.g., when a new suspicious job report is filed).
 */
const notifyAdmins = async ({ title, message, type = 'report', relatedLink = '/admin/reports' }) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id email').lean();
  if (!admins.length) return [];

  const docs = admins.map((admin) => ({
    userId: admin._id,
    title,
    message,
    type,
    relatedLink,
  }));

  const created = await Notification.insertMany(docs);

  if (isSmtpConfigured()) {
    for (const admin of admins) {
      await sendEmailIfConfigured({
        to: admin.email,
        subject: `[HireShield Admin Alert] ${title}`,
        text: `${title}\n\n${message}`,
      });
    }
  }

  return created;
};

module.exports = {
  isSmtpConfigured,
  sendEmailIfConfigured,
  notifyUser,
  notifyAdmins,
};
