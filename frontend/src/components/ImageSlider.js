// import React, { useEffect, useState } from 'react';
// import { motion } from 'framer-motion';

// const images = [
//   '/images/spa1.png',
//   '/images/spa2.png',
//   '/images/g1.png',
//   '/images/g2.png',
//   '/images/g3.png',
// ];

// const ImageSlider = () => {
//   const [currentIndex, setCurrentIndex] = useState(0);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
//     }, 6000); // Change duration to 1 minute
//     return () => clearInterval(interval);
//   }, []);

//   return (
//     <div className="slider">
//       {images.map((image, index) => (
//         <motion.img
//           key={index}
//           src={image}
//           alt={`Slide ${index}`}
//           className={`slide ${index === currentIndex ? 'active' : ''}`}
//           initial={{ opacity: 0 }}
//           animate={{ opacity: index === currentIndex ? 1 : 0 }}
//           transition={{ duration: 0.5 }}
//         />
//       ))}
//     </div>
//   );
// };

// export default ImageSlider;

import React, { useState, useEffect, useRef, useCallback } from 'react';
import './pages.css';
import { Image } from 'react-bootstrap';

const Home = () => {
  const [activeSection, setActiveSection] = useState(0);
  const scrollContainerRef = useRef(null);
  const sectionsRef = useRef([]);

  // Section data for easier management
  const sections = [
    {
      id: 'hero',
      title: 'Welcome to BH Beauty',
      description: 'Discover creative beauty and artistic expression in every treatment',
      buttonText: 'Explore Services',
      buttonClass: 'cta-button'
    },
    {
      id: 'services',
      title: 'Our Premium Services',
      description: '',
      services: [
        { title: 'Facial Treatments', description: 'Rejuvenating facials for glowing skin' },
        { title: 'Massage Therapy', description: 'Relaxing and therapeutic massages' },
        { title: 'Body Treatments', description: 'Complete body care and wellness' }
      ]
    },
    {
      id: 'about',
      title: 'About BH Beauty',
      description: 'Experience luxury and relaxation in our state-of-the-art spa facility. Our expert therapists are dedicated to providing you with the ultimate beauty and wellness experience.',
      buttonText: 'Learn More',
      buttonClass: 'learn-more-btn'
    },
    {
      id: 'testimonials',
      title: 'What Our Clients Say',
      testimonials: [
        { text: '"The best spa experience I\'ve ever had! Highly recommended!"', author: 'Sarah M.' },
        { text: '"Professional staff and amazing treatments. Will definitely return!"', author: 'John D.' }
      ]
    },
    {
      id: 'contact',
      title: 'Book Your Appointment',
      description: 'Ready to experience the ultimate relaxation? Contact us today to schedule your visit.',
      buttonText: 'Book Now',
      buttonClass: 'book-now-btn'
    }
  ];

  const scrollToSection = useCallback((sectionIndex) => {
    if (sectionIndex < 0 || sectionIndex >= sections.length) return;
    
    const container = scrollContainerRef.current;
    if (container) {
      const sectionWidth = container.clientWidth;
      container.scrollTo({
        left: sectionIndex * sectionWidth,
        behavior: 'smooth'
      });
      setActiveSection(sectionIndex);
    }
  }, [sections.length]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollLeft = container.scrollLeft;
      const containerWidth = container.clientWidth;
      const currentSection = Math.round(scrollLeft / containerWidth);
      setActiveSection(currentSection);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToSection(activeSection - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToSection(activeSection + 1);
      }
    };

    container.addEventListener('scroll', handleScroll);
    window.addEventListener('keydown', handleKeyDown);

    // Initialize scroll position
    handleScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeSection, scrollToSection]);

  const renderHeroSection = () => (
    <section 
      ref={el => sectionsRef.current[0] = el}
      className="scroll-page hero-section"
      id="hero"
    >
      <div className="page-content" style={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.8)', 
        padding: '2rem', 
        borderRadius: '10px',
        backdropFilter: 'blur(5px)'
      }}>
        <h1 style={{ color: '#333', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>{sections[0].title}</h1>
        <p style={{ color: '#555', textShadow: '1px 1px 2px rgba(0,0,0,0.2)' }}>{sections[0].description}</p>
        <button className={sections[0].buttonClass}>{sections[0].buttonText}</button>
      </div>
    </section>
  );

  const renderServicesSection = () => (
    <section 
      ref={el => sectionsRef.current[1] = el}
      className="scroll-page services-section"
    >
      <div className="page-content">
        <h2>{sections[1].title}</h2>
        <div className="services-grid">
          {sections[1].services.map((service, index) => (
            <div key={index} className="service-card">
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const renderAboutSection = () => (
    <section 
      ref={el => sectionsRef.current[2] = el}
      className="scroll-page about-section"
    >
      <div className="page-content">
        <h2>{sections[2].title}</h2>
        <p>{sections[2].description}</p>
        <button className={sections[2].buttonClass}>{sections[2].buttonText}</button>
      </div>
    </section>
  );

  const renderTestimonialsSection = () => (
    <section 
      ref={el => sectionsRef.current[3] = el}
      className="scroll-page testimonials-section"
    >
      <div className="page-content">
        <h2>{sections[3].title}</h2>
        {sections[3].testimonials.map((testimonial, index) => (
          <div key={index} className="testimonial">
            <p>{testimonial.text}</p>
            <span>- {testimonial.author}</span>
          </div>
        ))}
      </div>
    </section>
  );

  const renderContactSection = () => (
    <section 
      ref={el => sectionsRef.current[4] = el}
      className="scroll-page contact-section"
    >
      <div className="page-content">
        <h2>{sections[4].title}</h2>
        <p>{sections[4].description}</p>
        <button className={sections[4].buttonClass}>{sections[4].buttonText}</button>
      </div>
    </section>
  );

  return (
    <div className="horizontal-scroll-container" ref={scrollContainerRef}>
      {renderHeroSection()}
      {renderServicesSection()}
      {renderAboutSection()}
      {renderTestimonialsSection()}
      {renderContactSection()}

      {/* Scroll Indicators */}
      <div className="scroll-indicators">
        {sections.map((_, index) => (
          <div
            key={index}
            className={`indicator ${activeSection === index ? 'active' : ''}`}
            onClick={() => scrollToSection(index)}
            onKeyPress={(e) => e.key === 'Enter' && scrollToSection(index)}
            tabIndex={0}
            role="button"
            aria-label={`Go to section ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default Home;
