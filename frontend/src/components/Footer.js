/*import React from 'react';
import './components.css';

const Footer = () => (
  <footer className="spa-footer">
    <div>© 2025 BH Beauty. All rights reserved.</div>
    <div>Privacy • Terms • Contact</div>
  </footer>
);

export default Footer;
*/
import React from "react";
import './components.css';

const Footer = () => {
  return (
    <footer className="spa-footer">
      {/* Newsletter */}
      <div className="newsletter">
        <h2>
          <span className="logo">Beauty_hub</span> Newsletter Sign Up
        </h2>
        <div className="newsletter-input">
          <input type="email" placeholder="Enter your e-mail address" />
          <button>➤</button>
        </div>
      </div>

      <div className="footer-content">
        {/* About */}
        <div className="footer-about">
          <p>
            Proin efficitur, mauris vel condimentum pulvinar, velit orci
            consectetur ligula, eget egestas magna mi ut arcu.
          </p>
          <div className="social-icons">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><i className="fab fa-x-twitter"></i></a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><i className="fab fa-facebook-f"></i></a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer"><i className="fab fa-pinterest-p"></i></a>
            <a href="https://vimeo.com" target="_blank" rel="noopener noreferrer"><i className="fab fa-vimeo-v"></i></a>
          </div>
        </div>

        {/* Links */}
        <div className="footer-links">
          <h4>Links</h4>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/pricing">Pricing</a></li>
            <li><a href="/shop">Shop</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-contact">
          <h4>Contact</h4>
          <p>2972 Westheimer Rd. Santa Ana, Illinois 85486</p>
          <p>(907) 555-0101</p>
          <p>curtis.weaver@example.com</p>
        </div>

        {/* Open Hours */}
        <div className="footer-hours">
          <h4>Open Hours</h4>
          <p>Monday to Friday: <span>09:00 - 20:00</span></p>
          <p>Saturday: <span>09:00 - 18:00</span></p>
          <p>Sunday: <span>09:00 - 18:00</span></p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 <span className="logo">BH</span>, All Rights Reserved</p>
      </div>
    </footer>
  );
};

export default Footer;

