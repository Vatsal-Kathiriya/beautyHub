#!/usr/bin/env node

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

async function testAppointmentFlow() {
  console.log('🧪 Testing Beauty Hub Appointment System\n');
  
  try {
    // Test 1: Check if backend is running and get services
    console.log('1. Testing backend connection...');
    let servicesResponse;
    try {
      servicesResponse = await axios.get(`${BASE_URL}/services`);
      console.log('✅ Backend is running and services endpoint is accessible');
      console.log(`   Found ${servicesResponse.data.length} services`);
      
      if (servicesResponse.data.length === 0) {
        console.log('❌ No services found in database. Please add services first.');
        return;
      }
    } catch (error) {
      console.log('❌ Backend is not running or services endpoint is not accessible');
      console.log('   Please start the backend server with: cd backend && npm start');
      return;
    }

    // Get first service for testing
    const firstService = servicesResponse.data[0];
    const testAppointment = {
      name: 'Test User',
      email: 'test@example.com',
      service: firstService._id, // Use actual service ID
      datetime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      message: 'Test appointment for verification'
    };

    // Test 2: Test appointment creation
    console.log('\n2. Testing appointment creation...');
    try {
      const appointmentResponse = await axios.post(`${BASE_URL}/appointments`, testAppointment);
      console.log('✅ Appointment created successfully');
      console.log(`   Appointment ID: ${appointmentResponse.data._id}`);
      console.log(`   Status: ${appointmentResponse.data.appointment.status}`);
      console.log(`   Service: ${appointmentResponse.data.appointment.service.name}`);
    } catch (error) {
      if (error.response) {
        console.log('❌ Appointment creation failed:');
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Message: ${error.response.data.message}`);
      } else {
        console.log('❌ Network error:', error.message);
      }
    }

    // Test 3: Test validation - missing required fields
    console.log('\n3. Testing validation - missing required fields...');
    try {
      await axios.post(`${BASE_URL}/appointments`, {
        name: 'Test User',
        // Missing email, service, datetime
      });
      console.log('❌ Validation should have failed but passed');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Validation correctly rejected incomplete data');
        console.log(`   Message: ${error.response.data.message}`);
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    // Test 4: Test validation - invalid email
    console.log('\n4. Testing validation - invalid email...');
    try {
      await axios.post(`${BASE_URL}/appointments`, {
        ...testAppointment,
        email: 'invalid-email'
      });
      console.log('❌ Validation should have failed but passed');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Validation correctly rejected invalid email');
        console.log(`   Message: ${error.response.data.message}`);
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    // Test 5: Test validation - past date
    console.log('\n5. Testing validation - past date...');
    try {
      await axios.post(`${BASE_URL}/appointments`, {
        ...testAppointment,
        datetime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // Yesterday
      });
      console.log('❌ Validation should have failed but passed');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Validation correctly rejected past date');
        console.log(`   Message: ${error.response.data.message}`);
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    console.log('\n🎉 Testing completed!');
    console.log('\nNext steps:');
    console.log('1. Start frontend: cd frontend && npm start');
    console.log('2. Open http://localhost:3000/appointment');
    console.log('3. Test the enhanced appointment form UI');

  } catch (error) {
    console.log('❌ Test failed with error:', error.message);
  }
}

// Install axios if not present and run test
console.log('Checking dependencies...');
try {
  require('axios');
  testAppointmentFlow();
} catch (e) {
  console.log('Installing axios...');
  const { execSync } = require('child_process');
  execSync('npm install axios', { stdio: 'inherit' });
  testAppointmentFlow();
}
