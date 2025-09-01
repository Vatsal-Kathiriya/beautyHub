const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Service = require('../models/Service');

const addServices = async () => {
  const services = [
    {
      name: "Basic",
      description: "Hair Cut, Shaving, Face Mask",
      price: 29,
      duration: "30 mins"
    },
    {
      name: "Standard",
      description: "Hair Cut, Spa Facial, Massage Therapy",
      price: 59,
      duration: "60 mins"
    },
    {
      name: "Premium",
      description: "Full Spa Package, Manicure & Pedicure, Sauna Bath",
      price: 99,
      duration: "120 mins"
    }
  ];

  try {
    console.log('🔗 Connecting to MongoDB...');
    await connectDB();
    console.log('✅ Connected to MongoDB');

    console.log('📝 Adding services to database...');

    for (const service of services) {
      // Check if service already exists
      const existingService = await Service.findOne({ name: service.name });

      if (existingService) {
        console.log(`⚠️  Service "${service.name}" already exists, skipping...`);
        continue;
      }

      const newService = new Service(service);
      await newService.save();
      console.log(`✅ Added service: ${service.name} - $${service.price}`);
    }

    console.log('🎉 All services added successfully!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error adding services:', error);
    process.exit(1);
  }
};

// Run the function
addServices();
