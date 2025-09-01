const mongoose = require('mongoose');
const connectDB = require('./config/db');

async function showDatabaseDetails() {
  try {
    console.log('🔍 Showing MongoDB Database Details...\n');
    
    // Connect to database
    await connectDB();
    
    console.log('📊 DATABASE OVERVIEW:');
    console.log('=====================');
    
    // Get all collections in the database
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📁 Collections in database: ${collections.length}`);
    
    for (const collection of collections) {
      console.log(`\n📋 Collection: ${collection.name}`);
      console.log('─'.repeat(50));
      
      // Get count of documents in this collection
      const count = await mongoose.connection.db.collection(collection.name).countDocuments();
      console.log(`   Documents: ${count}`);
      
      // Show first few documents if collection has data
      if (count > 0) {
        const sampleDocs = await mongoose.connection.db.collection(collection.name)
          .find({})
          .limit(3)
          .toArray();
        
        console.log('   Sample documents:');
        sampleDocs.forEach((doc, index) => {
          console.log(`   ${index + 1}. ${JSON.stringify(doc, null, 2).replace(/\n/g, '\n      ')}`);
        });
      }
    }
    
    console.log('\n🎯 EXISTING MODELS:');
    console.log('==================');
    console.log('✅ User.js - User authentication and management');
    console.log('✅ Appointment.js - Appointment scheduling');
    console.log('✅ Contact.js - Contact form submissions');
    console.log('✅ Order.js - Order management');
    console.log('✅ Product.js - Product catalog');
    console.log('✅ Service.js - Service offerings');
    
    console.log('\n🔗 CONNECTION INFO:');
    console.log('==================');
    console.log(`Database: ${mongoose.connection.db.databaseName}`);
    console.log(`Host: ${mongoose.connection.host}`);
    console.log(`Port: ${mongoose.connection.port}`);
    
    console.log('\n💡 TIPS:');
    console.log('=======');
    console.log('1. You can use MongoDB Compass GUI to visually explore your database');
    console.log('2. Run the backend server to start using the database with your API routes');
    console.log('3. Check the models in backend/models/ to see the data structure');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error showing database details:', error.message);
    process.exit(1);
  }
}

// Run the function
showDatabaseDetails();
