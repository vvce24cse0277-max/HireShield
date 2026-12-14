const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { notifyUser } = require('../services/notificationService');

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ id: user._id, role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * POST /api/auth/register
 * Register a new student account. Role is always forced to 'student' to prevent privilege escalation.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, university, degree, graduationYear } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'student',
      profile: {
        university: university || '',
        degree: degree || '',
        graduationYear: graduationYear || undefined,
      },
    });

    await notifyUser({
      userId: user._id,
      email: user.email,
      title: 'Welcome to HireShield',
      message:
        'Your student account has been created. Start analyzing internship and job offers before sharing sensitive details or paying any fees.',
      type: 'success',
      relatedLink: '/analyze',
      sendEmail: true,
    });

    const token = signToken(user);
    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is currently disabled. Please contact an administrator.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/profile
 */
const getProfile = async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

/**
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, profile } = req.body;
    const user = await User.findById(req.user._id);

    if (name !== undefined) user.name = name.trim();
    if (profile && typeof profile === 'object') {
      user.profile = {
        ...user.profile.toObject(),
        university:
          profile.university !== undefined ? String(profile.university).trim() : user.profile.university,
        degree: profile.degree !== undefined ? String(profile.degree).trim() : user.profile.degree,
        graduationYear:
          profile.graduationYear !== undefined && profile.graduationYear !== ''
            ? Number(profile.graduationYear)
            : user.profile.graduationYear,
        phone: profile.phone !== undefined ? String(profile.phone).trim() : user.profile.phone,
        bio: profile.bio !== undefined ? String(profile.bio).trim() : user.profile.bio,
        skills: Array.isArray(profile.skills)
          ? profile.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 15)
          : user.profile.skills,
      };
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/change-password
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    await notifyUser({
      userId: user._id,
      email: user.email,
      title: 'Password Changed',
      message: 'Your HireShield account password was updated successfully.',
      type: 'security',
      relatedLink: '/profile',
      sendEmail: true,
    });

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
};
