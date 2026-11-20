import React, { useState } from 'react';
import './LandingPage.css';
// import heroBg from './src/images/mcgillUniLogo.png'; // Import your local image
// frontend/src/images/mcgillUniLogo.png
import heroBg from '.././images/mcgillUniLogo.png';



function LandingPage() {
    const bannerStyle = {
        
    };

  return (
    <main>
        <div>

        </div>
        <section class="hero-banner" style={bannerStyle}>
            <div class="hero-content">
            {/* <h1>WeLink</h1> */}
            <h1>Your McGill life, all in one place</h1>
            <p>Find study groups, join your class chats, meet people and find housing.</p>

                <div>
                    <b>Connect</b>
                </div>

                <div>
                    <b>Class chats</b>
                </div>

                <div>
                     <b>Marketplace</b>
                </div>


            <a href="#signup" class="cta-button">Login</a>
            </div>
        </section>

    </main>




)



}

export default LandingPage
