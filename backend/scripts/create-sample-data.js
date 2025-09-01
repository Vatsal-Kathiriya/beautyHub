const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Service = require('../models/Service');
const Product = require('../models/Product');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const Contact = require('../models/Contact');

// Sample data
const sampleServices = [
  {
    name: "Stone Spa",
    description: "Relaxing stone spa therapy with hot stones",
    price: 100,
    duration: "60 mins"
  },
  {
    name: "Basic Haircut",
    description: "Hair Cut, Shaving, Face Mask",
    price: 29,
    duration: "30 mins"
  },
  {
    name: "Standard Package",
    description: "Hair Cut, Spa Facial, Massage Therapy",
    price: 59,
    duration: "60 mins"
  },
  {
    name: "Premium Package",
    description: "Full Spa Package, Manicure & Pedicure, Sauna Bath",
    price: 99,
    duration: "120 mins"
  }
];

const sampleProducts = [
  {
    name: "Beauty Cream",
    description: "Anti-aging beauty cream",
    price: 45.99,
    category: "Skincare",
    stock: 50
  },
  {
    name: "Hair Oil",
    description: "Natural hair growth oil",
    price: 25.99,
    category: "Hair Care",
    stock: 30
  },
  {
    name: "Face Mask",
    description: "Hydrating face mask",
    price: 15.99,
    category: "Skincare",
    stock: 100
  },
  {
    name: "Nail Polish Set",
    description: "Professional nail polish collection",
    price: 35.99,
    category: "Nail Care",
    stock: 25
  }
];

const sampleUsers = [
  {
    name: "Admin User",
    email: "admin@beautyhub.com",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
    role: "admin"
  },
  {
    name: "John Doe",
    email: "john@example.com",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
    role: "user"
  }
];

const sampleAppointments = [
  {
    name: "Sarah Johnson",
    email: "sarah@example.com",
    phone: "+1234567890",
    service: "68b2d5bd8b452d163d8a126a", // Stone Spa service ID
    date: new Date(),
    time: "14:00",
    status: "confirmed"
  },
  {
    name: "Mike Wilson",
    email: "mike@example.com",
    phone: "+1234567891",
    service: "68b323561ee382518b1f875e", // Basic service ID
    date: new Date(),
    time: "16:00",
    status: "pending"
  }
];

const sampleOrders = [
  {
    user: "68b323561ee382518b1f875e", // User ID
    items: [
      { product: "68b323561ee382518b1f875e", quantity: 2, price: 45.99 }
    ],
    totalAmount: 91.98,
    status: "delivered", // Changed from 'completed' to 'delivered'
    paymentStatus: "success", // Changed from 'paid' to 'success'
    paymentMethod: "UPI"
  },
  {
    user: "68b323561ee382518b1f875e", // User ID
    items: [
      { product: "68b323561ee382518b1f875e", quantity: 1, price: 25.99 }
    ],
    totalAmount: 25.99,
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: "COD"
  }
];

const sampleContacts = [
  {
    name: "Alice Brown",
    email: "alice@example.com",
    phone: "+1234567892",
    message: "I would like to book an appointment for next week. Do you have any availability?"
  },
  {
    name: "Bob Smith",
    email: "bob@example.com",
    phone: "+1234567893",
    message: "What are your business hours? I'm interested in your spa services."
  }
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/beauty_hub';
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected for sample data creation');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

// Create sample data
const createSampleData = async () => {
  try {
    console.log('🚀 Creating sample data...');

    // Clear existing data
    await Service.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
    await Appointment.deleteMany({});
    await Order.deleteMany({});
    await Contact.deleteMany({});

    console.log('🧹 Cleared existing data');

    // Create services
    const services = await Service.insertMany(sampleServices);
    console.log(`✅ Created ${services.length} services`);

    // Create products
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ Created ${products.length} products`);

    // Create users
    const users = await User.insertMany(sampleUsers);
    console.log(`✅ Created ${users.length} users`);

    // Update appointment service references
    const updatedAppointments = sampleAppointments.map(apt => ({
      ...apt,
      service: services[0]._id // Use first service ID
    }));

    // Create appointments
    const appointments = await Appointment.insertMany(updatedAppointments);
    console.log(`✅ Created ${appointments.length} appointments`);

    // Update order user references and product references
    const updatedOrders = sampleOrders.map(order => ({
      ...order,
      user: users[0]._id, // Use first user ID
      items: order.items.map(item => ({
        ...item,
        product: products[0]._id // Use first product ID
      }))
    }));

    // Create orders
    const orders = await Order.insertMany(updatedOrders);
    console.log(`✅ Created ${orders.length} orders`);

    // Create contacts
    const contacts = await Contact.insertMany(sampleContacts);
    console.log(`✅ Created ${contacts.length} contacts`);

    console.log('\n🎉 Sample data created successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Services: ${services.length}`);
    console.log(`   Products: ${products.length}`);
    console.log(`   Users: ${users.length}`);
    console.log(`   Appointments: ${appointments.length}`);
    console.log(`   Orders: ${orders.length}`);
    console.log(`   Contacts: ${contacts.length}`);

    console.log('\n🔑 Admin Login:');
    console.log('   Email: admin@beautyhub.com');
    console.log('   Password: password');

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 MongoDB disconnected');
  }
};

// Run the script
const run = async () => {
  await connectDB();
  await createSampleData();
};

run();
