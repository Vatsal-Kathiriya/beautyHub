# BeautyHub - Beauty Salon Management System

A modern, responsive beauty salon management system built with Node.js, MongoDB, and React.

## 🚀 Features

### Backend (Node.js + MongoDB)
- **User Authentication** - JWT-based authentication system
- **RESTful API** - Complete CRUD operations for all entities
- **MongoDB Integration** - Mongoose ODM for data modeling
- **Security** - bcrypt password hashing, JWT tokens
- **CORS Support** - Cross-origin resource sharing enabled

### Frontend (React)
- **Modern UI/UX** - Beautiful, responsive design with Bootstrap
- **Admin Dashboard** - Comprehensive management interface
- **Tabbed Navigation** - Organized content management
- **Search & Filter** - Advanced data filtering capabilities
- **Mobile Responsive** - Works perfectly on all devices

### Core Modules
- **Services Management** - Add, edit, delete beauty services
- **Products Management** - Inventory and product catalog
- **Appointments** - Booking and scheduling system
- **Orders** - Sales and order tracking
- **Customer Contacts** - Lead management and communication
- **User Management** - Admin and user roles

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - JavaScript library for building user interfaces
- **React Bootstrap** - UI component library
- **React Icons** - Icon library
- **CSS3** - Custom styling with modern features

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd beautyHub
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your configuration
# MONGO_URI=mongodb://127.0.0.1:27017/beauty_hub
# JWT_SECRET=your_secret_key_here
# PORT=3001

# Start the server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

### 4. Database Setup
Make sure MongoDB is running on your system:
```bash
# Start MongoDB (Windows)
mongod

# Start MongoDB (macOS/Linux)
sudo systemctl start mongod
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Services
- `GET /api/services` - Get all services
- `POST /api/services` - Create new service
- `PUT /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Appointments
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

### Contacts
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Create new contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

## 🎨 Dashboard Features

### Overview Tab
- Statistics cards showing total counts
- Recent appointments and orders
- Quick insights into business performance

### Services Tab
- Complete services management
- Add, edit, delete services
- Price and duration tracking

### Products Tab
- Product catalog management
- Inventory tracking
- Category organization

### Appointments Tab
- Appointment scheduling
- Status management (pending, confirmed, completed)
- Customer information tracking

### Orders Tab
- Order management
- Payment status tracking
- Customer order history

### Contacts Tab
- Lead management
- Customer inquiries
- Communication tracking

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:

1. **Login** - Users authenticate with email/password
2. **Token Generation** - JWT token is created and stored
3. **Protected Routes** - API endpoints require valid token
4. **Token Validation** - Middleware validates tokens on protected routes

## 📱 Responsive Design

The dashboard is fully responsive and works on:
- **Desktop** - Full sidebar navigation
- **Tablet** - Adaptive layout
- **Mobile** - Collapsible sidebar with overlay

## 🎯 Key Features

- **Modern UI/UX** - Clean, professional design
- **Real-time Updates** - Live data synchronization
- **Search & Filter** - Advanced data filtering
- **Status Management** - Visual status indicators
- **Action Buttons** - View, edit, delete operations
- **Responsive Tables** - Mobile-friendly data display
- **Beautiful Cards** - Modern card-based layout
- **Gradient Design** - Eye-catching visual elements

## 🚀 Running the Application

### Development Mode
```bash
# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
cd frontend
npm start
```

### Production Mode
```bash
# Build frontend
cd frontend
npm run build

# Start backend
cd backend
npm start
```

## 📁 Project Structure

```
beautyHub/
├── backend/                 # Backend server
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── server.js           # Main server file
│   └── package.json        # Backend dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   └── App.js          # Main app component
│   └── package.json        # Frontend dependencies
└── README.md               # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing issues
2. Create a new issue with detailed description
3. Include error logs and steps to reproduce

## 🔮 Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced analytics dashboard
- [ ] Email integration
- [ ] Payment gateway integration
- [ ] Multi-language support
- [ ] Advanced reporting
- [ ] Customer portal
- [ ] SMS notifications

---

**Built with ❤️ using Node.js, MongoDB, and React**
