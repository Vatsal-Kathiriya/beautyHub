const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// Test MongoDB connection and check for data
async function testDatabase() {
  try {
    console.log('🔗 Testing MongoDB connection...');
    
    // Connect to database
    await connectDB();
    
    console.log('✅ MongoDB connected successfully!');
    
    // Check for appointments
    console.log('\n🔍 Checking for appointments...');
    const appointments = await Appointment.find().limit(5).lean();
    
    if (appointments.length > 0) {
      console.log(`✅ Found ${appointments.length} appointment(s). Here are the first 5:`);
      console.log(appointments);
    } else {
      console.log('🟡 No appointments found in the database.');
    }

    // Test inserting a sample user with unique email
    const uniqueEmail = `test${Date.now()}@example.com`;
    const sampleUser = new User({
      name: 'Test User',
      email: uniqueEmail,
      password: 'testpassword123',
      role: 'user'
    });
    
    const savedUser = await sampleUser.save();
    console.log('\n✅ Sample user insertion test successful:', {
      id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email
    });
    
    // Clean up - remove test user
    await User.deleteOne({ email: uniqueEmail });
    console.log('🧹 Test user cleaned up.');
    
    console.log('\n🎉 MongoDB database test completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
testDatabase();

