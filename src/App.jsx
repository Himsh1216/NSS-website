import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Only the home page ships in the first download; the other pages load when visited.
const TeamPage = lazy(() => import('./pages/TeamPage'));
const About = lazy(() => import('./pages/About'));
const NSSBlog = lazy(() => import('./pages/BlogPage'));

const PageLoading = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

function App() {
  return (
    <div>
      <Navbar />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<NSSBlog />} />
        </Routes>
      </Suspense>
      <Footer />
      <Analytics />
    </div>
  );
}

export default App;
