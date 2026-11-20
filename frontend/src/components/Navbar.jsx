import React from 'react';

// 1. Standalone Navbar Component (easy to move to Navbar.jsx later)
function Navbar() {
  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        borderBottom: '1px solid #ddd',
      }}
    >
      {/* Logo / Brand */}
      <a href="/" style={{ fontWeight: 'bold', textDecoration: 'none', color: 'inherit' }}>
        MyBrand
      </a>

      {/* Navigation Links */}
      <div style={{ display: 'flex', gap: '1.5rem' }}>
        <a href="#features" style={{ textDecoration: 'none', color: 'inherit' }}>Features</a>
        <a href="#about" style={{ textDecoration: 'none', color: 'inherit' }}>About</a>
        <a href="#contact" style={{ textDecoration: 'none', color: 'inherit' }}>Contact</a>
      </div>

      {/* Action Button */}
      <button onClick={() => alert('Sign up clicked!')}>
        Sign Up
      </button>
    </nav>
  );
}

