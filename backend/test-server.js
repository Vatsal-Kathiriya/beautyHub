const mongoose = require('mongoose');
require('dotenv').config();

// Test MongoDB connection
async function testConnection() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/beauty_hub';
    console.log('🔌 Testing MongoDB connection...');
    console.log('📡 URI:', uri);
    
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully!');
    
    // Test basic operations
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📚 Available collections:', collections.map(c => c.name));
    
    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n💡 Make sure MongoDB is running on your system');
    console.log('   Windows: mongod');
    console.log('   macOS/Linux: sudo systemctl start mongod');
  }
}

// Test Express server
async function testServer() {
  try {
    console.log('\n🚀 Testing Express server...');
    
    const express = require('express');
    const app = express();
    const PORT = process.env.PORT || 3001;
    
    app.get('/test', (req, res) => {
      res.json({ message: 'Server is working!', timestamp: new Date() });
    });
    
    const server = app.listen(PORT, () => {
      console.log(`✅ Express server started on port ${PORT}`);
      console.log(`🌐 Test URL: http://localhost:${PORT}/test`);
      
      // Close server after test
      setTimeout(() => {
        server.close();
        console.log('🔌 Server closed');
      }, 2000);
    });
    
  } catch (error) {
    console.error('❌ Express server test failed:', error.message);
  }
}

// Run tests
async function runTests() {
  console.log('🧪 Running BeautyHub Backend Tests...\n');
  
  await testConnection();
  await testServer();
  
  console.log('\n✨ All tests completed!');
}

runTests();
