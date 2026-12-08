require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

async function createAgent() {
  const name = process.argv[2] || 'SwiftParcel Agent';
  const email = (process.argv[3] || 'agent@swiftparcel.com').toLowerCase().trim();
  const password = process.argv[4] || 'Agent@123';
  const phone = process.argv[5] || '9876543210';

  try {
    await connectDB();

    const existing = await Customer.findOne({ email });
    if (existing) {
      console.log(`Agent account already exists for ${email} (role: ${existing.role}).`);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const agent = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'agent',
    });

    console.log(`Created agent account: ${agent.email} (id: ${agent._id})`);
  } catch (err) {
    console.error('Error creating agent:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

createAgent();
