import React from 'react';
import { NavLink } from 'react-router-dom';
import mcgillShield from '../images/shield.png';
import './Navbar.css';

const navItems = [
  { label: 'Connect', path: '/connect' },
  { label: 'MyChats', path: '/chats' },
  { label: 'Marketplace', path: '/marketplace' },
  { label: 'MyProfile', path: '/profile' },
];

function Navbar() {
  return (
    <header className="header">
      <div className="header-left">
        <img src={mcgillShield} alt="McGill University Shield" className="mcgill-shield" />
        <span className="brand-title">WeLink</span>
        <span className="header-divider">|</span>
        <span className="header-term">Fall 2026</span>
      </div>

      <nav className="header-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => (isActive ? 'nav-pill active' : 'nav-pill')}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;