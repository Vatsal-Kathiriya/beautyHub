import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import "./ServicesSection.css";
import Reviews from './Reviews';
import PricingPlan from './PricingPlan';

const services = [
  {id:1, title:'Stone Spa', desc:'Relaxing stone spa therapy        20 mins Revitalize Facia', img:'/images/stone1.png'},
  {id:2, title:'Body Therapy', desc:'Full body therapy      20 mins Revitalize Facia', img:'/images/g2.png'},
  {id:3, title:'Facials', desc:'Premium facials       20 mins Revitalize Facia', img:'/images/spa1.png'},
  {id:4, title:'Massage', desc:'Therapeutic massage', img:'/images/g6.png'},
];

const Services = ()=> {
  const [search] = useSearchParams();
  const [selectedService, setSelectedService] = useState(null);
  const [form, setForm] = useState({ name:'', email:'', message:'', service:'' });
  const [showForm, setShowForm] = useState(false);

  // Auto-fill service from URL parameter
  React.useEffect(() => {
    const serviceParam = search.get('service');
    if (serviceParam) {
      setForm(f => ({...f, service: serviceParam}));
      setSelectedService(serviceParam);
      setShowForm(true);
    }
  }, [search]);

  const bookNow = (title) => {
    setSelectedService(title);
    setForm(f => ({...f, service: title}));
    setShowForm(true);
    // Scroll to form
    setTimeout(() => {
      document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const onChange = e => setForm({...form, [e.target.name]: e.target.value});

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3001/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();
      if (result.status === "success") {
        alert('Thanks! We will get back soon.');
        setForm({ name:'', email:'', message:'', service:'' });
        setShowForm(false);
        setSelectedService(null);
      } else {
        alert('Error booking appointment. Please try again.');
      }
    } catch (error) {
      alert('Error booking appointment. Please try again.');
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedService(null);
    setForm({ name:'', email:'', message:'', service:'' });
  };

  return (
    <div className="container py-5">
      <h2 className="section-title">Our Services Will Make You Glow</h2>
      <div className="row">
        {services.map(s=>(
          <div className="col-md-6 mb-4" key={s.id}>
            <div className="card h-100">
              <div className="row g-0">
                <div className="col-5">
                  <img src={s.img} className="img-fluid" alt={s.title} />
                </div>
                <div className="col-7 p-3">
                  <h5>{s.title}</h5>
                  <p>{s.desc}</p>
                  <button className="btn btn-dark" onClick={()=>bookNow(s.title)}>Book Now</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Inline Booking Form */}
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
              <input className="form-control" name="name" value={form.name} onChange={onChange} required/>
            </div>
            <div className="col-md-6">
              <label className="form-label">Email *</label>
              <input type="email" className="form-control" name="email" value={form.email} onChange={onChange} required/>
            </div>
            <div className="col-12">
              <label className="form-label">Service</label>
              <input className="form-control" name="service" value={form.service} onChange={onChange} placeholder="Service name" readOnly/>
            </div>
            <div className="col-12">
              <label className="form-label">Message *</label>
              <textarea className="form-control" rows="4" name="message" value={form.message} onChange={onChange} required/>
            </div>
            <div className="col-12">
              <button className="btn btn-brand text-white rounded-pill px-4">Send Booking Request</button>
            </div>
          </form>
        </div>
      )}

      <PricingPlan />
      
      <section>   {/* Call to Action */}
        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Relax?</h2>
          <p className="text-lg text-gray-600 mb-8">Book your appointment today and experience the ultimate relaxation.</p>
          <button className="bg-indigo-600 text-white px-8 py-3 rounded-md text-lg font-semibold hover:bg-indigo-700 transition-colors duration-200">
            Schedule Appointment
          </button>
        </div>
        <Reviews/>
      </section>
    </div>
  );

};
export default Services;
