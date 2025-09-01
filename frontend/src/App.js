import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import About from './pages/about';
import Services from './pages/services';
import Shop from './pages/shop';
import Cart from './pages/cart';
import Wishlist from './pages/wishlist';
import Contact from './pages/contact';
import Sidebar from './components/Sidebar';
import PricingPlan from './pages/PricingPlan';
import Home from './pages/Home';
import { ParallaxProvider } from "react-scroll-parallax";
import Navigation from './pages/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Appointment from './pages/Appointment';
import AdminDashboard from './pages/AdminDashboard';

function App(){
  return (
    
     <ParallaxProvider>
      
    <Router>
      <Navigation />
      <Header />
      <Sidebar />
      <Routes>
           
        <Route path='/' element={<Home/>} />
        <Route path='/about' element={<About/>} />
        <Route path='/services' element={<Services/>} />
        <Route path='/shop' element={<Shop/>} />
        <Route path='/cart' element={<Cart/>} />
        <Route path='/wishlist' element={<Wishlist/>} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/pricingplan" element={<PricingPlan />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<AdminDashboard />} />
       
      </Routes>
   
      <Footer />
    </Router>
        </ParallaxProvider>
  );
}

export default App;
