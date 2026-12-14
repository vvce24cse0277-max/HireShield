require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

/**
 * Safely create or promote an initial administrator account using environment variables.
 * Usage: node scripts/createAdmin.js
 */
const run = async () => {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'HireShield Admin';
  const email = (process.env.ADMIN_EMAIL || 'admin@hireshield.edu').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@HireShield2026';

  let admin = await User.findOne({ email });
  if (admin) {
    admin.role = 'admin';
    admin.isActive = true;
    await admin.save();
    console.log(`Existing user promoted/verified as admin: ${email}`);
  } else {
    admin = await User.create({
      name,
      email,
      password,
      role: 'admin',
      profile: {
        university: 'HireShield Security Operations',
        degree: 'Platform Administrator',
      },
    });
    console.log(`Initial admin account created: ${email}`);
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Failed to create admin:', err);
  process.exit(1);
});
