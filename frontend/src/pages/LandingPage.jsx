//Yun Lei Lin 261100786 and Kayla Nguyen 261241747 
import React, { useState } from 'react';

//import { useNavigate } from 'react-router-dom';

import './LandingPage.css';
import mcgillShield from '../images/shield.png';
import mcgillBanner from '../images/banner1.png';

// Icons for the landing page
import connectIcon from '../images/connect1.png';
import chatIcon from '../images/chat2.png';
import marketIcon from '../images/market1.png';

const features = [
{ title: 'Connect', desc: 'Class, hobbies, clubs', icon: connectIcon },
{ title: 'Class chats', desc: 'Join a class chat with a code', icon: chatIcon },
{ title: 'Marketplace', desc: 'Buy, sell, lease', icon: marketIcon },
];

function LandingPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [confirmStudentId, setConfirmStudentId] = useState('');
  const [password, setPassword] = useState('');

  // const navigate = useNavigate();

  // const handleLogin = (e) => {
  //   e.preventDefault();
  //   // Later, send { email, studentId, password } to your teammate's SQL backend here
  //   navigate('/profile');
  // };


  return (
    <>
      {/* ================ Header ================ */}
      <header className="header">
          <div className="header-left">
          <img src={mcgillShield} alt="McGill University Shield" className="mcgill-shield" />
          <span className="brand-title">WeLink</span>
          </div>

          <span className="header-right">Fall 2026</span>
      </header>

      {/* ================ Campus Banner ================ */}
      <div className="campus-banner">
          <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />
      </div>

      {/* ================ Main Body ================ */}
      <main className="hero-container">
          <div className="hero-left">
            <h1>Your McGill life, all in one place</h1>
            <p>Find study groups, join your class chats, meet people and find housing.</p>

            <div className="feature-list">
              {features.map((item) => (
                <section className="feature" key={item.title}>
                  <div className="pill-left">
                    <img src={item.icon} alt={`${item.title} icon`} className="pill-icon" />
                    <b>{item.title}</b>
                  </div>
                  <span>{item.desc}</span>
                </section>
              ))}
            </div>
          </div>

          {/* Right: Static Login / Create Account Card */}
          <div className="auth-card">

              <h2 className="auth-title">
              {isRegisterMode ? 'Create an account' : 'Log in'}
              </h2>
              <form
                className="auth-form"
                action={ isRegisterMode 
                ? "/backend/register.php"
                : "/backend/login.php" 
              }
                method="POST"
                >
                  <input
                    type="email"
                    name="email"
                    placeholder="McGill email"
                    className="auth-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    pattern={isRegisterMode ? "[a-zA-Z0-9._%+-]+@mail\\.mcgill\\.ca" : undefined}
                    title="Please use your @mail.mcgill.ca email address."
                    required
                    />
                  <input
                  type="text"
                  name="studentId"
                  placeholder="Student ID"
                  className="auth-input"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                  />
                  {isRegisterMode && (
                    <input
                      type="text"
                      name="confirmStudentId"
                      placeholder="Confirm Student ID"
                      className="auth-input"
                      value={confirmStudentId}
                      onChange={(e) => setConfirmStudentId(e.target.value)}
                      required
                    />
                  )}
                  <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="auth-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  />
                  <button type="submit" className="auth-submit-btn">
                    {isRegisterMode ? 'Sign up' : 'Log in'}
                  </button>
              </form>
              
              <p className="auth-switch">
                  {isRegisterMode ? 'Already have an account? ' : 'New here? '}
                  <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => setIsRegisterMode(!isRegisterMode)}
                  >
                  {isRegisterMode ? 'Log in' : 'Create an account'}
                  </button>
              </p>
          </div>
      </main>
    </>
  );
}



export default LandingPage;