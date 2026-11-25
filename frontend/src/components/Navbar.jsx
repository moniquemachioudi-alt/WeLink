import React from 'react';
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
  return (
    <header className="header">
      <div className="header-left">
        <img src={mcgillShield} alt="McGill University Shield" className="mcgill-shield" />
        <span className="brand-title">WeLink</span>
      </div>
      <span className="header-right">Fall 2026</span>

      <nav className="header-nav">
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
      </nav>
    </header>
  );
}

export default Navbar;