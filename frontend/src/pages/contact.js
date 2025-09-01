import React, { useState } from "react";
import "../components/pages.css";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState({ message: "", type: "" });

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setResponse({ message: "", type: "" });

    try {
      const res = await fetch("http://localhost:3001/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      
      if (res.ok) {
        setResponse({ 
          message: result.message || "Thank you! Your message has been sent successfully.", 
          type: "success" 
        });
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        setResponse({ 
          message: result.message || "Error submitting message. Please try again.", 
          type: "error" 
        });
      }
    } catch (error) {
      console.error('Contact form error:', error);
      setResponse({ 
        message: "Network error. Please check your connection and try again.", 
        type: "error" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="contact-section">
      <div className="contact-image">
        <img src="/images/face1.png" alt="Spa Relax" />
      </div>

      <div className="contact-form">
        <h5 className="contact-subtitle">✦ Contact</h5>
        <h2 className="contact-title">Get In Touch</h2>
        <p className="contact-desc">
          Proin efficitur, mauris vel condimentum pulvinar, velit orci consectetur ligula.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <input 
                type="text" 
                name="name" 
                placeholder="Name *" 
                value={formData.name} 
                onChange={handleChange} 
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
            <div className="form-group">
              <input 
                type="email" 
                name="email" 
                placeholder="Email Address *" 
                value={formData.email} 
                onChange={handleChange} 
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <input 
                type="text" 
                name="phone" 
                placeholder="Phone Number" 
                value={formData.phone} 
                onChange={handleChange} 
              />
            </div>
          </div>

          <div className="form-group">
            <textarea 
              name="message" 
              placeholder="Write a Message *" 
              value={formData.message} 
              onChange={handleChange} 
              rows="4" 
              className={errors.message ? 'error' : ''}
            ></textarea>
            {errors.message && <span className="error-text">{errors.message}</span>}
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className={isSubmitting ? 'submitting' : ''}
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        {response.message && (
          <div className={`form-response ${response.type}`}>
            {response.message}
          </div>
          )}
      </div>
    </section>
  );
};

export default Contact;


// import { useSearchParams } from 'react-router-dom'
// import { useEffect, useState } from 'react'
// // import api from '../utils/api'

// export default function Contact(){
//   const [search] = useSearchParams()
//   const [form, setForm] = useState({ name:'', email:'', message:'', service:'' })
//   useEffect(() => {
//     const s = search.get('service')
//     if(s){ setForm(f => ({...f, service:s})) }
//   }, [search])
//   const onChange = e => setForm({...form, [e.target.name]: e.target.value})
//   const onSubmit = async (e) => {
//     e.preventDefault()
//     await api.post('/contact', form)
//     alert('Thanks! We will get back soon.')
//     setForm({ name:'', email:'', message:'', service:'' })
//   }
//   return (
//     <div className="container py-5">
//       <h2 className="mb-4">Contact Us</h2>
//       <form className="row g-3" onSubmit={onSubmit}>
//         <div className="col-md-6">
//           <label className="form-label">Your Name</label>
//           <input className="form-control" name="name" value={form.name} onChange={onChange} required/>
//         </div>
//         <div className="col-md-6">
//           <label className="form-label">Email</label>
//           <input type="email" className="form-control" name="email" value={form.email} onChange={onChange} required/>
//         </div>
//         <div className="col-12">
//           <label className="form-label">Service</label>
//           <input className="form-control" name="service" value={form.service} onChange={onChange} placeholder="Optional"/>
//         </div>
//         <div className="col-12">
//           <label className="form-label">Message</label>
//           <textarea className="form-control" rows="4" name="message" value={form.message} onChange={onChange} required/>
//         </div>
//         <div className="col-12">
//           <button className="btn btn-brand text-white rounded-pill px-4">Send</button>
//         </div>
//       </form>
//     </div>
//   )
// }
