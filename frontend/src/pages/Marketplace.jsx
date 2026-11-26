import React, { useState } from 'react';
import './Marketplace.css';
import Navbar from '../components/Navbar'; 

import mcgillBanner from '../images/banner1.png';
import mcgillShield from '../images/shield.png';


function Marketplace() {
  const [avatarUrl, setAvatarUrl] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  return (
    <>
      {/*  ================ NAV BAR ================ */}
      {/* No need for header here, it is in NavBar.jsx */}
      <Navbar avatarUrl={avatarUrl} />

      {/* ================ Campus Banner ================ */}
      <div className="campus-banner">
          <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />
      </div>

    
    </>
  );
}

export default Marketplace;