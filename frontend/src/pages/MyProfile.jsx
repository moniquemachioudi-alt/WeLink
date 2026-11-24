import React, { useState } from 'react';
import './LandingPage.css';
import mcgillShield from '../images/shield.png';
import mcgillBanner from '../images/banner1.png';

// Icons for the landing page
import connectIcon from '../images/connect.png';
import chatIcon from '../images/chat1.png';
import marketIcon from '../images/market.png';

const features = [
{ title: 'Connect', desc: 'Class, hobbies, clubs', icon: connectIcon },
{ title: 'Class chats', desc: 'Join a class chat with a code', icon: chatIcon },
{ title: 'Marketplace', desc: 'Buy, sell, lease', icon: marketIcon },
];

function LandingPage() {
const [isRegisterMode, setIsRegisterMode] = useState(false);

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
        <p> Test </p>
    </main>
    </>
);
}

export default LandingPage;