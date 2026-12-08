//Yun Lei Lin 261100786 and Kayla Nguyen 261241747 
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

import mcgillShield from '../images/shield.png';
import connectIcon from '../images/connect1.png';
import chatIcon from '../images/chat2.png';
import marketIcon from '../images/market1.png';

const navItems = [
  { label: 'Connect', path: '/connect', icon: connectIcon },
  { label: 'Chats', path: '/chats', icon: chatIcon },
  { label: 'Marketplace', path: '/marketplace', icon: marketIcon },
  { label: 'Profile', path: '/profile', icon: null },
];

function Navbar({ avatarUrl }) {
  // create a state variable to track whether a menu is open/closed
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    window.location.href = '/backend/logout.php';
  };

  return (
    <header className="header">
      <div className="header-left">
        <img src={mcgillShield} alt="McGill University Shield" className="mcgill-shield" />
        <span className="brand-title">WeLink</span>
      </div>
      <span className="header-right">Fall 2026</span>


      {/* Make a Hamburger button for smaller screeen size  */}
      <button
        type="button"
        className={`hamburger-btn ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
      </button>

      <nav className={`header-nav ${menuOpen ? 'open' : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
          >
            {item.icon ? (
              <img src={item.icon} alt={item.label} className="nav-icon" />
            ) : (
              <span className="nav-profile-dot">
                {avatarUrl ? <img src={avatarUrl} alt="Me" /> : 'Me'}
              </span>
            )}
            <span>{item.label}</span>
          </NavLink>
        ))}
        <button className="nav-item logout-btn" onClick={handleLogout}>
          Log out
        </button>
      </nav>
    </header>
  );
}

export default Navbar;