const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/beautyhub');
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Import models
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const User = require('../models/User');

const checkAppointments = async () => {
  try {
    await connectDB();
    
    console.log('\n📋 Checking appointments in database...\n');
    
    // Get all appointments
    const appointments = await Appointment.find().populate('user service');
    console.log(`Total appointments found: ${appointments.length}`);
    
    if (appointments.length > 0) {
      console.log('\n📅 Appointment details:');
      appointments.forEach((appointment, index) => {
        console.log(`\n${index + 1}. Appointment ID: ${appointment._id}`);
        console.log(`   User: ${appointment.user ? appointment.user.name : 'No user'} (${appointment.user ? appointment.user.email : 'No email'})`);
        console.log(`   Service: ${appointment.service ? appointment.service.name : 'No service'}`);
        console.log(`   Date: ${appointment.date}`);
        console.log(`   Time: ${appointment.time}`);
        console.log(`   Status: ${appointment.status}`);
        console.log(`   Created: ${appointment.createdAt}`);
      });
    } else {
      console.log('\n📭 No appointments found in database');
      
      // Let's create some sample appointments
      console.log('\n🔧 Creating sample appointments...');
      
      // First, let's check if we have users and services
      const users = await User.find();
      const services = await Service.find();
      
      console.log(`Users in database: ${users.length}`);
      console.log(`Services in database: ${services.length}`);
      
      if (users.length > 0 && services.length > 0) {
        const sampleAppointments = [
          {
            user: users[0]._id,
            service: services[0]._id,
            date: new Date('2025-09-05'),
            time: '10:00',
            status: 'pending',
            phone: '1234567890',
            notes: 'First appointment'
          },
          {
            user: users[0]._id,
            service: services.length > 1 ? services[1]._id : services[0]._id,
            date: new Date('2025-09-06'),
            time: '14:00',
            status: 'confirmed',
            phone: '1234567890',
            notes: 'Second appointment'
          }
        ];
        
        for (const appointmentData of sampleAppointments) {
          const appointment = new Appointment(appointmentData);
          await appointment.save();
          console.log(`✅ Created appointment: ${appointment._id}`);
        }
        
        console.log('\n✨ Sample appointments created successfully!');
      } else {
        console.log('❌ Cannot create appointments - missing users or services');
      }
    }
    
    // Test the API endpoint
    console.log('\n🔗 Testing API endpoint...');
    const fetch = require('node-fetch');
    
    try {
      const response = await fetch('http://localhost:3001/api/appointments');
      if (response.ok) {
        const apiData = await response.json();
        console.log(`✅ API response: ${apiData.length} appointments`);
      } else {
        console.log(`❌ API error: ${response.status} ${response.statusText}`);
      }
    } catch (apiError) {
      console.log(`❌ API connection error: ${apiError.message}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

checkAppointments();
