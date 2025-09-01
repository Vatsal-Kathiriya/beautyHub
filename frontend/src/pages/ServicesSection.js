import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import PricingPlan from "./PricingPlan";
import { useSearchParams } from "react-router-dom";

import "./ServicesSection.css"; 

const ServicesSection = () => {
  const [search] = useSearchParams();
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [form, setForm] = useState({ name:'', email:'', message:'', service:'', datetime:'' });
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3001/api/services")
      .then(res => res.json())
      .then(data => setServices(data))
      .catch(() => setServices([]));
  }, []);

  // Auto-fill service from URL parameter
  useEffect(() => {
    const serviceParam = search.get('service');
    if (serviceParam && services.length > 0) {
      const svc = services.find(s => s.name === serviceParam);
      if (svc) {
        setForm(f => ({...f, service: svc._id}));
        setSelectedService(svc.name);
        setShowForm(true);
      }
    }
  }, [search, services]);

  const bookNow = (service) => {
    setSelectedService(service.name);
    setForm(f => ({...f, service: service._id}));
    setShowForm(true);
    setTimeout(() => {
      document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Invalid email address";
    if (!form.message.trim()) newErrors.message = "Message is required";
    if (!form.datetime.trim()) newErrors.datetime = "Date and time are required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onChange = e => {
    const { name, value } = e.target;
    setForm({...form, [name]: value});
    if (errors[name]) {
      setErrors({...errors, [name]: ""});
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("http://localhost:3001/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();
      if (res.ok && result._id) {
        alert('Thanks! We will get back soon.');
        setForm({ name:'', email:'', message:'', service:'', datetime:'' });
        setShowForm(false);
        setSelectedService(null);
      } else {
        alert(result.message || 'Error booking appointment. Please try again.');
      }
    } catch (error) {
      alert('Error booking appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedService(null);
    setForm({ name:'', email:'', message:'', service:'', datetime:'' });
    setErrors({});
  };

  return (
    <section className="services py-5">
      <div className="container text-center">
        <h2 className="mb-4">Our Services</h2>
        <p className="mb-5">
          We provide a variety of services to make you feel great.
        </p>
        <div className="row">
          {services.map((service) => (
            <div className="col-md-4 mb-4" key={service._id}>
              <Card className="shadow h-100">
                <Card.Img variant="top" src={service.img || '/images/default.png'} />
                <Card.Body>
                  <Card.Title>{service.name}</Card.Title>
                  <Card.Text>{service.description}</Card.Text>
                  <button className="btn btn-dark" onClick={() => bookNow(service)}>Book Now</button>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        {showForm && (
          <div id="booking-form" className="mt-5 p-4 bg-light rounded">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3>Book Appointment for {selectedService}</h3>
              <button className="btn btn-sm btn-outline-secondary" onClick={closeForm}>
                ×
              </button>
            </div>
            <form className="row g-3" onSubmit={onSubmit}>
              <div className="col-md-6">
                <label className="form-label">Your Name *</label>
                <input className={`form-control ${errors.name ? 'is-invalid' : ''}`} name="name" value={form.name} onChange={onChange}/>
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Email *</label>
                <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} name="email" value={form.email} onChange={onChange}/>
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Preferred Date & Time *</label>
                <input 
                  type="datetime-local" 
                  className={`form-control ${errors.datetime ? 'is-invalid' : ''}`} 
                  name="datetime" 
                  value={form.datetime} 
                  onChange={onChange}
                />
                {errors.datetime && <div className="invalid-feedback">{errors.datetime}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Service</label>
                <input className="form-control" name="service" value={selectedService} readOnly/>
              </div>
              <div className="col-12">
                <label className="form-label">Message *</label>
                <textarea className={`form-control ${errors.message ? 'is-invalid' : ''}`} rows="4" name="message" value={form.message} onChange={onChange}/>
                {errors.message && <div className="invalid-feedback">{errors.message}</div>}
              </div>
              <div className="col-12">
                <button 
                  className="btn btn-brand text-white rounded-pill px-4" 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Booking...' : 'Send Booking Request'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;
