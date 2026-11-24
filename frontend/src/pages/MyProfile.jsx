import React, { useState } from 'react';
import './MyProfile.css';
import Navbar from '../components/Navbar'; // 1. Import it at the top
import mcgillBanner from '../images/banner1.png';
import mcgillShield from '../images/shield.png';


function MyProfile() {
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
    {/* Import the nav bar here */}
    <Navbar avatarUrl={avatarUrl} />

    {/* ================ Campus Banner ================ */}
    <div className="campus-banner">
        <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />
    </div>

    {/* ================ The Oval place holder for profil ================ */}
    <main className="profile-container">
      <div className="avatar-wrapper">
        <label className="profile-oval" title="Click to upload profile photo">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile" className="profile-oval-img" />
          ) : (
            <span className="upload-hint">+ Photo</span>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            hidden
          />
        </label>
      </div>
    </main>
    </>
  );
}

export default MyProfile;