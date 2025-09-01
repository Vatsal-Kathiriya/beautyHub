const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import models
const User = require('../models/User');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Contact = require('../models/Contact');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/beautyhub');
    console.log('✅ MongoDB connected for sample data creation');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const createSampleData = async () => {
  try {
    console.log('🔄 Creating sample appointments and orders...');

    // Get existing users and services
    const users = await User.find().limit(5);
    const services = await Service.find().limit(10);
    const products = await Product.find().limit(5);

    if (users.length === 0) {
      console.log('⚠️  No users found. Creating sample users...');
      
      const sampleUsers = [
        {
          name: 'John Doe',
          email: 'john.doe@example.com',
          password: 'password123',
          role: 'user'
        },
        {
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          password: 'password123',
          role: 'user'
        },
        {
          name: 'Mike Johnson',
          email: 'mike.johnson@example.com',
          password: 'password123',
          role: 'user'
        }
      ];

      for (const userData of sampleUsers) {
        const user = new User(userData);
        await user.save();
        users.push(user);
      }
      console.log(`✅ Created ${sampleUsers.length} sample users`);
    }

    if (services.length === 0) {
      console.log('⚠️  No services found. Creating sample services...');
      
      const sampleServices = [
        {
          name: 'Facial Treatment',
          description: 'Deep cleansing facial treatment for glowing skin',
          price: 75,
          duration: 60,
          category: 'skincare'
        },
        {
          name: 'Hair Cut & Style',
          description: 'Professional haircut and styling',
          price: 45,
          duration: 45,
          category: 'hair'
        },
        {
          name: 'Manicure',
          description: 'Complete nail care and polish',
          price: 30,
          duration: 30,
          category: 'nails'
        },
        {
          name: 'Massage Therapy',
          description: 'Relaxing full body massage',
          price: 90,
          duration: 60,
          category: 'spa'
        }
      ];

      for (const serviceData of sampleServices) {
        const service = new Service(serviceData);
        await service.save();
        services.push(service);
      }
      console.log(`✅ Created ${sampleServices.length} sample services`);
    }

    if (products.length === 0) {
      console.log('⚠️  No products found. Creating sample products...');
      
      const sampleProducts = [
        {
          name: 'Moisturizing Cream',
          description: 'Hydrating cream for all skin types',
          price: 25.99,
          category: 'skincare',
          stock: 50
        },
        {
          name: 'Hair Serum',
          description: 'Nourishing serum for healthy hair',
          price: 18.50,
          category: 'haircare',
          stock: 30
        },
        {
          name: 'Nail Polish Set',
          description: 'Set of 5 vibrant nail polish colors',
          price: 35.00,
          category: 'nails',
          stock: 25
        }
      ];

      for (const productData of sampleProducts) {
        const product = new Product(productData);
        await product.save();
        products.push(product);
      }
      console.log(`✅ Created ${sampleProducts.length} sample products`);
    }

    // Create sample appointments
    const appointmentCount = await Appointment.countDocuments();
    if (appointmentCount < 10) {
      const sampleAppointments = [
        {
          name: 'Alice Brown',
          email: 'alice.brown@example.com',
          phone: '+1234567890',
          service: services[0]._id,
          date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
          time: '10:00',
          status: 'pending',
          notes: 'First time customer'
        },
        {
          name: 'Bob Wilson',
          email: 'bob.wilson@example.com',
          phone: '+1234567891',
          service: services[1]._id,
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
          time: '14:30',
          status: 'confirmed',
          notes: 'Regular customer'
        },
        {
          name: 'Carol Davis',
          email: 'carol.davis@example.com',
          phone: '+1234567892',
          service: services[2]._id,
          date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          time: '11:15',
          status: 'completed',
          notes: 'Requested gel polish'
        },
        {
          name: 'David Miller',
          email: 'david.miller@example.com',
          phone: '+1234567893',
          service: services[3]._id,
          date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          time: '16:00',
          status: 'pending',
          notes: 'Deep tissue massage requested'
        },
        {
          name: 'Emma Garcia',
          email: 'emma.garcia@example.com',
          phone: '+1234567894',
          service: services[0]._id,
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          time: '09:30',
          status: 'confirmed',
          notes: 'Anti-aging treatment'
        }
      ];

      for (const appointmentData of sampleAppointments) {
        const appointment = new Appointment(appointmentData);
        await appointment.save();
      }
      console.log(`✅ Created ${sampleAppointments.length} sample appointments`);
    }

    // Create sample orders
    const orderCount = await Order.countDocuments();
    if (orderCount < 5 && products.length > 0) {
      const sampleOrders = [
        {
          user: users[0]._id,
          items: [
            {
              product: products[0]._id,
              quantity: 2,
              price: products[0].price
            },
            {
              product: products[1]._id,
              quantity: 1,
              price: products[1].price
            }
          ],
          totalAmount: (products[0].price * 2) + products[1].price,
          status: 'delivered',
          paymentStatus: 'completed',
          shippingAddress: {
            street: '123 Main St',
            city: 'Anytown',
            state: 'NY',
            zipCode: '12345',
            country: 'USA'
          }
        },
        {
          user: users[1]._id,
          items: [
            {
              product: products[2]._id,
              quantity: 1,
              price: products[2].price
            }
          ],
          totalAmount: products[2].price,
          status: 'shipped',
          paymentStatus: 'completed',
          trackingNumber: 'TRK123456789',
          shippingAddress: {
            street: '456 Oak Ave',
            city: 'Another City',
            state: 'CA',
            zipCode: '90210',
            country: 'USA'
          }
        },
        {
          user: users[2]._id,
          items: [
            {
              product: products[0]._id,
              quantity: 1,
              price: products[0].price
            }
          ],
          totalAmount: products[0].price,
          status: 'processing',
          paymentStatus: 'completed',
          shippingAddress: {
            street: '789 Pine St',
            city: 'Somewhere',
            state: 'TX',
            zipCode: '75001',
            country: 'USA'
          }
        }
      ];

      for (const orderData of sampleOrders) {
        const order = new Order(orderData);
        await order.save();
      }
      console.log(`✅ Created ${sampleOrders.length} sample orders`);
    }

    // Create sample contact messages
    const contactCount = await Contact.countDocuments();
    if (contactCount < 5) {
      const sampleContacts = [
        {
          name: 'Sarah Johnson',
          email: 'sarah.j@example.com',
          subject: 'Question about services',
          message: 'Hi, I would like to know more about your facial treatments. Do you offer organic options?'
        },
        {
          name: 'Mark Thompson',
          email: 'mark.t@example.com',
          subject: 'Booking inquiry',
          message: 'I am interested in booking a massage therapy session. What are your available time slots?'
        },
        {
          name: 'Lisa Chen',
          email: 'lisa.c@example.com',
          subject: 'Product availability',
          message: 'Do you have any hair care products for curly hair? I am looking for sulfate-free options.'
        }
      ];

      for (const contactData of sampleContacts) {
        const contact = new Contact(contactData);
        await contact.save();
      }
      console.log(`✅ Created ${sampleContacts.length} sample contact messages`);
    }

    console.log('\n🎉 Sample data creation completed successfully!');
    console.log('\n📊 Current database status:');
    console.log(`👥 Users: ${await User.countDocuments()}`);
    console.log(`🎯 Services: ${await Service.countDocuments()}`);
    console.log(`🛍️  Products: ${await Product.countDocuments()}`);
    console.log(`📅 Appointments: ${await Appointment.countDocuments()}`);
    console.log(`📦 Orders: ${await Order.countDocuments()}`);
    console.log(`📧 Contact Messages: ${await Contact.countDocuments()}`);

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  }
};

const main = async () => {
  await connectDB();
  await createSampleData();
  
  console.log('\n🔚 Closing database connection...');
  await mongoose.connection.close();
  console.log('✅ Database connection closed');
  process.exit(0);
};

main().catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
