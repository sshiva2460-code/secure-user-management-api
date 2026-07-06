// Run with: npm run seed
// Creates (or updates) a single admin account from the ADMIN_EMAIL / ADMIN_PASSWORD
// values in your .env file. Safe to re-run.
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/user');

const seed = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    process.exit(1);
  }

  let admin = await User.findOne({ email }).select('+password');

  if (admin) {
    console.log(`Admin ${email} already exists, updating role to admin`);
    admin.role = 'admin';
    await admin.save();
  } else {
    admin = await User.create({
      name: 'Admin',
      email,
      password,
      role: 'admin',
    });
    console.log(`Admin account created: ${email}`);
  }

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
