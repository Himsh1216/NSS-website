import React, { useState, useEffect } from "react";
import { Calendar, Users, Award, ArrowRight } from "lucide-react";
import { Link } from 'react-router-dom';
import { joinUrl } from '../siteConfig';
import { loadPosts, postImage, showFallbackImage } from '../data/blog';
import './HomePage.css';

const HomePage = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [stats, setStats] = useState({ volunteers: 0, events: 0, hours: 0 });
  const heroImages = [
    {
      src: "/Hero_section_home_photos/main_building.webp",
      alt: "Main Building",
      caption: "Welcome to NSS IIT BBS",
      subCaption: "NOT ME BUT YOU",
    },
    {
      src: "/Hero_section_home_photos/Main_gate_photo.webp",
      alt: "Campus View",
      caption: "Committed to Social Service",
      subCaption: "Join our efforts to make a positive impact!",
    },
    {
      src: "/Hero_section_home_photos/Volunteers.webp",
      alt: "Volunteers",
      caption: "Be the Change",
      subCaption: "Volunteer with NSS and help shape the future.",
    },
  ];

  const heroHighlights = [
    'Community Outreach',
    'Leadership in Action',
    'Sustainable Impact'
  ];

  const [eventReports, setEventReports] = useState([]);
  const [loadedSlides, setLoadedSlides] = useState(() => new Set([0, 1]));

  useEffect(() => {
    setLoadedSlides((prev) => {
      const next = (currentSlide + 1) % heroImages.length;
      if (prev.has(currentSlide) && prev.has(next)) return prev;
      return new Set([...prev, currentSlide, next]);
    });
  }, [currentSlide, heroImages.length]);

  useEffect(() => {
    loadPosts().then((posts) => setEventReports(posts.slice(0, 6)));
  }, []);

  useEffect(() => {
    const animateValue = (start, end, duration, setter) => {
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setter(Math.floor(progress * (end - start) + start));
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };

    animateValue(0, 200, 2000, (value) =>
      setStats((prev) => ({ ...prev, volunteers: value }))
    );
    animateValue(0, 24, 2000, (value) =>
      setStats((prev) => ({ ...prev, events: value }))
    );
    animateValue(0, 1000, 2000, (value) =>
      setStats((prev) => ({ ...prev, hours: value }))
    );
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  // Intersection Observer for animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    // Observe all animatable elements
    const elements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right');
    elements.forEach(el => observer.observe(el));

    return () => {
      elements.forEach(el => observer.unobserve(el));
    };
  }, [eventReports]); // Re-run when events are loaded

  return (
    <div className="min-vh-100">
      {/* Enhanced Hero Section */}
      <section className="hero-section position-relative vh-100">
        {heroImages.map((image, index) => (
          <div
            key={index}
            className={`position-absolute w-100 h-100 transition-opacity ${
              currentSlide === index ? "opacity-100" : "opacity-0"
            }`}
            style={{ transition: "opacity 0.7s ease-in-out" }}
          >
            {loadedSlides.has(index) && (
              <img
                src={image.src}
                alt={image.alt}
                className="hero-image w-100 h-100"
                style={{ objectFit: "cover" }}
                fetchPriority={index === 0 ? "high" : "low"}
                decoding="async"
              />
            )}
            <div className="hero-overlay" />
            <div className="hero-content position-absolute top-50 start-50 translate-middle text-center text-white w-100 px-4">
              <h1 className="hero-title">{image.caption}</h1>
              <p className="hero-subtitle">{image.subCaption}</p>
              <a
                className="hero-cta-button btn text-white pulse-on-hover"
                href={joinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Join NSS Today
              </a>
              <div className="hero-highlights">
                {heroHighlights.map((highlight) => (
                  <span className="hero-pill" key={highlight}>
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Enhanced Stats Section */}
      <section className="stats-section">
        <div className="stats-backdrop" aria-hidden="true">
          <span className="stats-glow stats-glow-one" />
          <span className="stats-glow stats-glow-two" />
          <span className="stats-grid" />
        </div>
        <div className="container position-relative">
          <div className="row g-4">
            <div className="col-md-4">
              <div className="stats-card h-100 text-center fade-in-up">
                <Users className="stats-icon floating" size={48} />
                <span className="stats-number">{stats.volunteers}+</span>
                <p className="stats-label">Active Volunteers</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stats-card h-100 text-center fade-in-up">
                <Calendar className="stats-icon floating" size={48} />
                <span className="stats-number">{stats.events}+</span>
                <p className="stats-label">Events This Year</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stats-card h-100 text-center fade-in-up">
                <Award className="stats-icon floating" size={48} />
                <span className="stats-number">{stats.hours}+</span>
                <p className="stats-label">Volunteer Hours</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced About Section */}
      <section className="about-section">
        <div className="container">
          <div className="about-content fade-in-up">
            <h2 className="about-title">About NSS IIT BBS</h2>
            <p className="about-text">
              The NSS Club of IIT Bhubaneswar is dedicated to fostering social responsibility
              and community engagement among students. Through various initiatives and programs,
              we work towards creating positive change in society while developing leadership
              skills and civic consciousness in our volunteers.
            </p>
            <Link to="/About" className="about-cta btn text-white pulse-on-hover">
              Learn More
              <ArrowRight className="ms-2" size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Enhanced Events Section */}
      <section className="events-section">
        <div className="container">
          <h2 className="section-title fade-in-up">Recent Events</h2>
          <div className="row g-4">
            {eventReports.map((event, index) => (
              <div className="col-md-4" key={index}>
                <div
                  className="event-card h-100 cursor-pointer fade-in-up"
                  onClick={() => setSelectedEvent(event)}
                  style={{ cursor: 'pointer', animationDelay: `${index * 0.1}s` }}
                >
                  <div className="position-relative overflow-hidden">
                    <img
                      src={postImage(event.image)}
                      alt={event.imageAlt || event.title}
                      className="event-image w-100"
                      loading="lazy"
                      decoding="async"
                      onError={showFallbackImage}
                    />
                    <div className="event-overlay card-img-overlay d-flex flex-column justify-content-end">
                      <div className="text-white">
                        <small className="d-inline-block mb-2 opacity-75">{event.date}</small>
                        <h3 className="h4 fw-bold mb-2">{event.title}</h3>
                        <p className="small opacity-90">{event.summary}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Event Modal */}
      {selectedEvent && (
        <div 
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSelectedEvent(null)}
        >
          <div 
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header border-0">
                <h5 className="modal-title h4">{selectedEvent.title}</h5>
                <button 
                  type="button" 
                  className="btn-close"
                  onClick={() => setSelectedEvent(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="event-image-container mb-3" style={{ margin: '-1.5rem -1.5rem 1rem -1.5rem' }}>
                  <img
                    src={postImage(selectedEvent.image)}
                    alt={selectedEvent.imageAlt || selectedEvent.title}
                    className="event-image"
                    onError={showFallbackImage}
                  />
                </div>
                <div>
                  <div className="d-flex align-items-center text-muted mb-3">
                    <Calendar size={20} className="me-2" />
                    <span>{selectedEvent.date}</span>
                  </div>
                  <p className="text-muted mb-3">{selectedEvent.summary}</p>
                  <Link to={selectedEvent.id ? `/blog?post=${selectedEvent.id}` : '/blog'} className="btn btn-primary btn-sm">
                    Read the full story
                  </Link>
                </div>
              </div>
              </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
