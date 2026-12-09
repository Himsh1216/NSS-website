import React from 'react';
// Only the brand icon font is needed (four social icons), not all of Font Awesome.
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/brands.min.css';
import { siteConfig } from '../siteConfig';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer bg-dark text-white py-5">
      <div className="container">
      <div className="row">
        {/* NSS Address Section */}
        <div className="col-md-3">
          <h5>Contact Us</h5>
          <p>
            <strong>Address:</strong><br />
            NSS Office, Indian Institute of Technology Bhubaneswar,<br />
            Arugul, Jatni, Khordha, Odisha - 752050, India
          </p>
        </div>

        {/* Email Section */}
        <div className="col-md-3">
          <h5>Email</h5>
          <p>
            <a href={`mailto:${siteConfig.coordinatorEmail}`} className="text-white">{siteConfig.coordinatorEmail}</a>
          </p>
        </div>

        {/* NSS History Section */}
        <div className="col-md-3">
          <h5>NSS History</h5>
          <p>
            <a href="https://nss.gov.in/about-us-0" target="_blank" rel="noopener noreferrer" className="text-white">View NSS History</a>
          </p>
        </div>

        {/* Phone Number Section */}
        <div className="col-md-3">
          <h5>Phone</h5>
          <p>
            <a href={`tel:${siteConfig.phone}`} className="text-white">{siteConfig.phone}</a>
          </p>
        </div>
      </div>

        {/* Social Media Icons Section */}
        <div className="row justify-content-center pt-4">
          <div className="col-md-6 text-center">
            {siteConfig.social.map(({ name, url, icon }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="social-icon" aria-label={`NSS IIT Bhubaneswar on ${name}`}>
                <i className={`fab ${icon} fa-2x`} aria-hidden="true"></i>
              </a>
            ))}
          </div>
        </div>

        {/* Copyright Section */}
        <div className="text-center pt-4">
          <p>&copy; {new Date().getFullYear()} NSS IIT Bhubaneswar. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
