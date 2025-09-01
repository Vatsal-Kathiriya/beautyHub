const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testAPI() {
  try {
    console.log('🚀 Testing API Endpoints...\n');
    
    // Test getting services
    console.log('1. Testing GET /api/services');
    try {
      const servicesResponse = await axios.get(`${API_BASE}/services`);
      console.log('✅ Services:', servicesResponse.data);
    } catch (error) {
      console.log('❌ Services endpoint error:', error.message);
    }
    
    // Test getting users (if auth is implemented)
    console.log('\n2. Testing GET /api/auth (if available)');
    try {
      const authResponse = await axios.get(`${API_BASE}/auth`);
      console.log('✅ Auth response:', authResponse.data);
    } catch (error) {
      console.log('⚠️  Auth endpoint may require authentication:', error.message);
    }
    
    // Test getting appointments
    console.log('\n3. Testing GET /api/appointments');
    try {
      const appointmentsResponse = await axios.get(`${API_BASE}/appointments`);
      console.log('✅ Appointments count:', appointmentsResponse.data.length);
      if (appointmentsResponse.data.length > 0) {
        console.log('   First appointment:', {
          id: appointmentsResponse.data[0]._id,
          name: appointmentsResponse.data[0].name,
          service: appointmentsResponse.data[0].service
        });
      }
    } catch (error) {
      console.log('❌ Appointments endpoint error:', error.message);
    }
    
    console.log('\n🎯 HOW TO USE YOUR DATABASE:');
    console.log('===========================');
    console.log('1. Start your backend server: cd backend && npm start');
    console.log('2. Your API endpoints are available at http://localhost:3001/api/');
    console.log('3. Collections in your database:');
    console.log('   - users: User accounts with authentication');
    console.log('   - appointments: 4 existing appointments');
    console.log('   - services: 1 service (Stone Spa)');
    console.log('   - products: Empty (ready for products)');
    console.log('   - contacts: Empty (ready for contact forms)');
    console.log('   - orders: Empty (ready for orders)');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

// Check if server is running first
testAPI();
