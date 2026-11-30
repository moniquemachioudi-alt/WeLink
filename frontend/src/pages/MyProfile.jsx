import React, { useState, useEffect} from 'react';
import Navbar from '../components/Navbar'; // 1. Import it at the top

import './MyProfile.css';
import mcgillBanner from '../images/banner1.png';

import instagram from '../images/instagram.jpeg';
import linkedln from '../images/linkedln1.png';
import edit from '../images/edit.png';
import gradCap from '../images/gradCap.png';


const API = 'http://localhost:8000';



// eventually this data would come from the sql database, after the user creates their profile
const initialProfile = {
  name: 'Mia James',
  connections: 30,
  // location: 'Griffintown',
  instagram: 'its_mia',
  linkedln: 'Mia James',
  major: 'Major in Joint Physics and Computer',
  major: '',
  degree: 'Bachelors of Science',
  // Store selected labels cleanly so editing/matching is straightforward
  classes: [
    { count: 3, label: 'COMP-307 - PRINCIPLES OF WEB DEVELOPMENT' },
    { count: 2, label: 'COMP-251 - ALGORITHMS AND DATA STRUCTURES' },
    { count: 1, label: 'COMP-360 - ALGORITHM DESIGN' },
  ],
  hobbies: [
    { count: 8, label: 'READING' },
    { count: 1, label: 'BOXING' },
    { count: 2, label: 'BAKING AND COOKING' },
  ],
};

function MyProfile() {
  // 'profile' : the variable you read to see what the curr data is
  // 'setProfile' : The function you call to change that data
  // 'initialProfile' : The initial value when the component first loads.
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [profile, setProfile] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [activePicker, setActivePicker] = useState(null); // 'classes' | 'hobbies' | null
  //This is the connected list of hobbies for the profile page, they were created and added to the sql. 
  const [allHobbies, setAllHobbies] = useState([]); 
  //This is the connected list of courses for the profile page, they were created and added to the sql. 
  const [allCourses, setAllCourses] = useState([]);

useEffect (() => {
  fetch(`${API}/profile/get_hobbies.php`, {credentials: 'include'})
  .then ((res) => res.json ())
  .then ((data) => {
    setAllHobbies(data.all);
    setProfile((p) => ({
      ...p,
      hobbies: data.selected.map((label) => ({ count: 0 , label})),
      }));
    })
  .catch ((err) => console.error('Could not load hobbies', err));

  }, []);

useEffect(() => {
  fetch(`${API}/profile/get_courses.php`, { credentials: 'include' })
    .then((res) => res.json())
    .then((data) => {
      setAllCourses(data.all || []);
      setProfile((p) => ({
        ...p,
        classes: (data.selected || []).map((label) => ({ count: 0, label })),
      }));
    })
    .catch((err) => console.error('Could not load courses', err));
}, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  // to toggle classes on/off
  const toggleClass = (classLabel) => {
    const exists = profile.classes.some((c) => c.label === classLabel);
    const updatedClasses = exists
      // checks if the class is already toggled on
      ? profile.classes.filter((c) => c.label !== classLabel)
      // if the class was off, then create a new array
      : [...profile.classes, { count: 1, label: classLabel }];

    // updates the new classes
    setProfile({ ...profile, classes: updatedClasses });
  };

  // to toggle hobby on/off (max 3 hobbies)
  const toggleHobby = (hobbyLabel) => {
    const exists = profile.hobbies.some((h) => h.label === hobbyLabel);
    if (!exists && profile.hobbies.length >= 3) return; // Cap at 3

    const updatedHobbies = exists
      ? profile.hobbies.filter((h) => h.label !== hobbyLabel)
      : [...profile.hobbies, { count: 1, label: hobbyLabel }];

    setProfile({ ...profile, hobbies: updatedHobbies });
  };

  // to save the selected hobbies
  const saveHobbies = async () => {
  try {
    const res = await fetch(`${API}/profile/save_hobbies.php`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hobbies: profile.hobbies.map((h) => h.label) }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Could not save hobbies');
      return false;
    }
    return true;
  } catch (err) {
    console.error('Could not save hobbies', err);
    alert('Could not reach the server');
    return false;
  }
};

  const saveCourses = async () => {
  try {
    const res = await fetch(`${API}/profile/save_courses.php`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses: profile.classes.map((c) => c.label) }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Could not save hobbies');
      return false;
    }
    return true;
  } catch (err) {
    console.error('Could not save hobbies', err);
    alert('Could not reach the server');
    return false;
  }
};



  const classMatchesTotal = profile.classes.reduce((sum, item) => sum + item.count, 0);
  const hobbyMatchesTotal = profile.hobbies.reduce((sum, item) => sum + item.count, 0);

  return (
    <>
      {/* No need for header here, it is in NavBar.jsx */}
      {/* Import the nav bar here */}
      <Navbar avatarUrl={avatarUrl} />

      {/* ================ Campus Banner ================ */}
      {/* <div className="campus-banner">
        <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />
      </div> */}
      <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />


      {/* ================ Main Profile content ================ */}
      <main className="profile-container">
        <div className="profile-top-grid">
          {/* On the left we have the social media outlinks */}
          <div className="social-links">
            <div className="social-item">
              <img src={instagram} alt="Instagram" className="social-icon" /> <b>{profile.instagram}</b>
            </div>
            <div className="social-item">
              <img src={linkedln} alt="LinkedIn" className="social-icon" /> <b>{profile.linkedln}</b>
            </div>
          </div>

          {/* This is the oval profile place holder */}
          <div className="profile-center">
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

            <h1 className="profile-name">{profile.name}</h1>
            <p className="profile-connections">{profile.connections} connections</p>
            {/* <p className="profile-location">📍 {profile.location}</p> */}
          </div>

          {/* On the right we have the "edit profile" (and later "add section") */}
          <div className="profile-actions">
            <button
              type="button"
              className="btn-edit-profile"
              onClick={() => {
                setIsEditing(!isEditing);
                setActivePicker(null);
              }}
            >
              <img src={edit} alt="Edit" className="btn-icon" /> {isEditing ? 'Save profile' : 'Edit profile'}
            </button>
          </div>
        </div>

        {/* In the middle under the profile pic, we have the major */}
        <div className="major-pill">
          <img src={gradCap} alt="Major" className="major-icon" />
          <div className="major-text">

            {/* IF WE ARE IN EDITING MODE */}
            {isEditing ? (
              <>
                {/* Place holder for Major */}
                <input
                  type="text"
                  className="major-edit-input"
                  value={profile.major}
                  size={Math.max((profile.major || '').length, 18)}  // make the text box grow wider as your type
                  onChange={(e) => setProfile({ ...profile, major: e.target.value })}
                  placeholder="Enter your major..."
                />
                {/* Place holder for Minor */}
                <input
                  type="text"
                  className="minor-edit-input"
                  value={profile.minor || ''}
                  size={Math.max((profile.minor || '').length, 18)}  // make the text box grow wider as your type
                  onChange={(e) => setProfile({ ...profile, minor: e.target.value })}
                  placeholder="Minor (optional)..."
                />
              </>
              
            ) : (
              <>
                <b>{profile.major}</b>
                {profile.minor && <span className="minor-label">{profile.minor}</span>}
              </>
            )}
            <span>{profile.degree}</span>
          </div>
        </div>

        {/* Underneath, we have the two columns 1. CS classes 2. hobbies (later more columns) */}
        <div className="sections-grid">
          {/* 1. CS Classes */}
          <div className="section-column">
            <div className="section-pill">
              <div className="section-pill-text">
                <b>From classes</b>
                <span>{classMatchesTotal} matches</span>
              </div>
              <button
                type="button"
                className="section-add-btn"
                onClick={async () => {
                  if (activePicker === 'classes') {
                    const ok = await saveCourses();
                    if (ok) setActivePicker(null);
                  } else {
                    setActivePicker('classes');
                  }
                }}
              >
                {activePicker === 'classes' ? '✓' : '+'}
              </button>
            </div>

            {activePicker === 'classes' ? (
              <div className="picker-box">
                <p className="picker-hint">Select your CS classes:</p>
                {allCourses.map((cls) => {
                  const checked = profile.classes.some((c) => c.label === cls);
                  return (
                    <label key={cls} className="picker-option">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleClass(cls)}
                      />
                      <span>{cls}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <ul className="section-items">
                {profile.classes.map((item) => (
                  <li key={item.label} className="section-item-row">
                    {/* <span className="item-count">{item.count}</span> */}
                    <span className="item-label">{item.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 2. Hobbies (Max 3) */}
          <div className="section-column">
            <div className="section-pill">
              <div className="section-pill-text">
                <b>From similar hobbies</b>
                <span>{hobbyMatchesTotal} matches</span>
              </div>
              <button
                type="button"
                className="section-add-btn"
                onClick={async () => {
                  if (activePicker === 'hobbies') {
                    const ok = await saveHobbies();
                    if (ok) setActivePicker(null);
                  } else {
                    setActivePicker('hobbies');
                  }
                }}
              >
                {activePicker === 'hobbies' ? '✓' : '+'}
              </button>
            </div>

            {activePicker === 'hobbies' ? (
              <div className="picker-box">
                <p className="picker-hint">Pick up to 3 hobbies ({profile.hobbies.length}/3):</p>
                {allHobbies.map((hobby) => {
                  const checked = profile.hobbies.some((h) => h.label === hobby);
                  const disabled = !checked && profile.hobbies.length >= 3;
                  return (
                    <label
                      key={hobby}
                      className={`picker-option ${disabled ? 'disabled' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleHobby(hobby)}
                      />
                      <span>{hobby}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <ul className="section-items">
                {profile.hobbies.map((item) => (
                  <li key={item.label} className="section-item-row">
                    {/* <span className="item-count">{item.count}</span> */}
                    <span className="item-label">{item.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default MyProfile;