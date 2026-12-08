require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const sampleHubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Diamond City Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    const existingCount = await Hub.countDocuments();
    if (existingCount > 0) {
      console.log(`Seed skipped: ${existingCount} hubs already exist in the database.`);
      return;
    }

    const inserted = await Hub.insertMany(sampleHubs);
    console.log(`Seeded ${inserted.length} hubs successfully.`);
  } catch (err) {
    console.error('Error seeding hubs:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
