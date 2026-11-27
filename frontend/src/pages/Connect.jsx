import React, { useState, useEffect} from 'react';
import Navbar from '../components/Navbar'; 

import './Connect.css';
import mcgillBanner from '../images/banner1.png';

function Connect() {

  const [avatarUrl, setAvatarUrl] = useState(null);
  
    const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarUrl(URL.createObjectURL(file));
    }
    };

    return (
      <>
        {/* No need for header here, it is in NavBar.jsx */}
        {/*  ================ NAV BAR ================ */}
        <Navbar avatarUrl={avatarUrl} />


        {/* ================ Campus Banner ================ */}
        <img src={mcgillBanner} alt="McGill University banner" className="background-banner" />










      </>


    )

}

export default Connect;