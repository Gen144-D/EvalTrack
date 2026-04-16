import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Shield, Users, ArrowRight } from 'lucide-react';
import '../styles/LandingPage.css';

const LandingPage: React.FC = () => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 20}s`,
      duration: `${15 + Math.random() * 10}s`,
      size: Math.random() * 3 + 1,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="landing-page">
      <div className="floating-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="particles">
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
          />
        ))}
      </div>

      <div className="landing-container">
        <div className="logo-section">
          <div className="logo-wrapper">
            <img
              src="/icon&logo/logo.png"
              alt="Jose Maria College"
              className="landing-logo"
            />
            <div className="logo-glow"></div>
          </div>
          <div className="brand-badges">
            <span className="badge badge-primary">Academic Management</span>
            <span className="badge badge-secondary">JMC Foundation</span>
          </div>
        </div>

        <div className="hero-section">
          <h1 className="landing-title">
            <span className="title-accent">Eval</span>Track
          </h1>
          <p className="landing-subtitle">
            Streamline your academic evaluation process with our
            comprehensive management platform designed for modern
            educational institutions.
          </p>
        </div>

        <div className="feature-highlights">
          <div className="feature-item">
            <div className="feature-icon"><Shield size={20} /></div>
            <span>Secure & Reliable</span>
          </div>
          <div className="feature-item">
            <div className="feature-icon"><Users size={20} /></div>
            <span>Multi-Role Access</span>
          </div>
          <div className="feature-item">
            <div className="feature-icon"><GraduationCap size={20} /></div>
            <span>Student Focused</span>
          </div>
        </div>

        <div className="landing-buttons">
          <Link to="/login" className="landing-btn landing-btn-primary">
            <span>Access Portal</span>
            <ArrowRight size={18} />
          </Link>
          <a href="#" className="landing-btn landing-btn-secondary">
            <span>Create Account</span>
            <ArrowRight size={18} />
          </a>
        </div>

        <div className="portal-access">
          <span className="portal-label">Trusted Portal Access</span>
          <div className="roles-container">
            <div className="role-card">
              <div className="role-icon-wrapper">
                <Shield size={24} />
              </div>
              <div className="role-content">
                <span className="role-title">Admin</span>
                <span className="role-desc">Full system control</span>
              </div>
            </div>
            <div className="role-card">
              <div className="role-icon-wrapper">
                <GraduationCap size={24} />
              </div>
              <div className="role-content">
                <span className="role-title">Faculty</span>
                <span className="role-desc">Evaluation management</span>
              </div>
            </div>
            <div className="role-card">
              <div className="role-icon-wrapper">
                <Users size={24} />
              </div>
              <div className="role-content">
                <span className="role-title">Program Head</span>
                <span className="role-desc">Department oversight</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="landing-footer">
        <div className="footer-content">
          <p>© 2025 Jose Maria College Foundation, Inc. All rights reserved.</p>
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <span className="divider">•</span>
            <a href="#">Terms of Service</a>
            <span className="divider">•</span>
            <a href="#">Contact Support</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;