const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const connectDB = require('../config/db');

async function createTestAdmin() {
  try {
    await connectDB();

    const email = 'admin@gmail.com';
    const password = '1234';

    const existing = await User.findOne({ email });
    if (existing) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name: 'Admin', email, password: hashed, role: 'admin' });
    console.log('Test admin user created:', user.email);
    process.exit(0);
  } catch (err) {
    console.error('Error creating test admin:', err);
    process.exit(1);
  }
}

createTestAdmin();
