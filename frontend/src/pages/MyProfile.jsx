// Yun Lei Lin
// Monique Machioudi 
import React, { useState, useEffect} from 'react';
import Navbar from '../components/Navbar'; // 1. Import it at the top

import './MyProfile.css';
import mcgillBanner from '../images/banner1.png';

import instagram from '../images/instagram.jpeg';
import linkedln from '../images/linkedln1.png';
import edit from '../images/edit.png';
import gradCap from '../images/gradCap.png';


// const API = 'http://localhost:8000';
const API = import.meta.env.DEV ? 'http://localhost:8000' : './backend';



// eventually this data would come from the sql database, after the user creates their profile
// const initialProfile = {
//   name: 'Mia James',
//   connections: 30,
//   // location: 'Griffintown',
//   instagram: 'its_mia',
//   linkedln: 'Mia James',
//   major: 'Major in Joint Physics and Computer',
//   major: '',
//   degree: 'Bachelors of Science',
//   // Store selected labels cleanly so editing/matching is straightforward
//   classes: [
//     { count: 3, label: 'COMP-307 - PRINCIPLES OF WEB DEVELOPMENT' },
//     { count: 2, label: 'COMP-251 - ALGORITHMS AND DATA STRUCTURES' },
//     { count: 1, label: 'COMP-360 - ALGORITHM DESIGN' },
//   ],
//   hobbies: [
//     { count: 8, label: 'READING' },
//     { count: 1, label: 'BOXING' },
//     { count: 2, label: 'BAKING AND COOKING' },
//   ],
// };

// connecting with an actual backend 
const initialProfile = {
  firstname: '',
  lastname: '',
  connections: 0,
  instagram: '',
  linkedin: '',
  major: '',
  minor: '',
  degree: 'Bachelor of Science',
  classes: [],
  hobbies: [],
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

  useEffect(() => {
    fetch(`${API}/profile/get_hobbies.php`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        setAllHobbies(data.all || []);
        setProfile((p) => ({
          ...p,
          hobbies: (data.selected || []).map((label) => ({ count: 0, label })),
        }));
      })
      .catch((err) => console.error('Could not load hobbies', err));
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

  useEffect(() => {
    fetch(`${API}/profile/get_profile.php`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (!data.exists) {
          // Brand-new student: open edit mode right away so they can create their profile
          setIsEditing(true);
        }
        setProfile((p) => ({
          ...p,
          firstname: data.profile.firstname || '',
          lastname: data.profile.lastname || '',
          major: data.profile.program_major || '',
          minor: data.profile.program_minor || '',
          instagram: data.profile.instagram || '',
          linkedin: data.profile.linkedin || '',
          connections: data.connections ?? 0,
        }));
      })
      .catch((err) => console.error('Could not load profile', err));
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  const saveProfile = async () => {
    try {
      const res = await fetch(`${API}/profile/save_profile.php`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstname: profile.firstname,
          lastname: profile.lastname,
          program_major: profile.major,
          program_minor: profile.minor,
          instagram: profile.instagram,
          linkedin: profile.linkedin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Could not save profile');
        return false;
      }
      return true;
    } catch (err) {
      console.error('Could not save profile', err);
      alert('Could not reach the server');
      return false;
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
        alert(data.error || 'Could not save courses');
        return false;
      }
      return true;
    } catch (err) {
      console.error('Could not save courses', err);
      alert('Could not reach the server');
      return false;
    }
  };

  const formatSocialLink = (platform, rawValue) => {
    const trimmed = (rawValue || '').trim();
    if (!trimmed) return null;

    // Strip leading '@' if someone typed '@its_mia'
    const clean = trimmed.replace(/^@/, '');

    // If they pasted a full URL, keep it as the href and extract the handle for display
    if (/^https?:\/\//i.test(clean)) {
      const slug = clean.replace(/\/+$/, '').split('/').pop();
      return { href: clean, label: slug || clean };
    }

    if (platform === 'instagram') {
      return {
        href: `https://www.instagram.com/${encodeURIComponent(clean)}/`,
        label: `@${clean}`,
      };
    }

    // LinkedIn: if they typed a slug like "mia-james", link to /in/mia-james;
    // if they typed a full name with spaces like "Mia James", link to LinkedIn search
    if (clean.includes(' ')) {
      return {
        href: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(clean)}`,
        label: clean,
      };
    }

    return {
      href: `https://www.linkedin.com/in/${encodeURIComponent(clean)}/`,
      label: clean,
    };
  };

  const igLink = formatSocialLink('instagram', profile.instagram);
  const liLink = formatSocialLink('linkedin', profile.linkedin);

  return (
    <>
      {/* No need for header here, it is in NavBar.jsx */}
      {/* Import the nav bar here */}
      <Navbar avatarUrl={avatarUrl} />

      {/* ================ Campus Banner ================ */}
      <img src={mcgillBanner} alt="McGill University banner" className="mcgill-banner" />

      {/* ================ Main Profile content ================ */}
      <main className="profile-container">
        <div className="profile-top-grid">
          {/* On the left we have the social media outlinks */}
          {/* actually lets user enter SOCIAL LINKS, and save them to backend */}
          <div className="social-links">
            {/* Instagram */}
            {isEditing ? (
              <div className="social-item">
                <img src={instagram} alt="Instagram" className="social-icon" />
                <input
                  type="text"
                  value={profile.instagram}
                  onChange={(e) => setProfile({ ...profile, instagram: e.target.value })}
                  placeholder="Instagram username or URL"
                />
              </div>
            ) : igLink ? (
              <a
                href={igLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-item social-link-btn"
              >
                <img src={instagram} alt="Instagram" className="social-icon" />
                <b>{igLink.label}</b>
              </a>
            ) : (
              <div className="social-item">
                <img src={instagram} alt="Instagram" className="social-icon" />
                <b>—</b>
              </div>
            )}

            {/* LinkedIn */}
            {isEditing ? (
              <div className="social-item">
                <img src={linkedln} alt="LinkedIn" className="social-icon" />
                <input
                  type="text"
                  value={profile.linkedin}
                  onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                  placeholder="LinkedIn username or URL"
                />
              </div>
            ) : liLink ? (
              <a
                href={liLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-item social-link-btn"
              >
                <img src={linkedln} alt="LinkedIn" className="social-icon" />
                <b>{liLink.label}</b>
              </a>
            ) : (
              <div className="social-item">
                <img src={linkedln} alt="LinkedIn" className="social-icon" />
                <b>—</b>
              </div>
            )}
          </div>

          {/* This is the oval profile place holder */}
          <div className="profile-center">
            {isEditing ? (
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
            ) : (
              <div className="profile-oval is-locked">
                {avatarUrl && (
                  <img src={avatarUrl} alt="Profile" className="profile-oval-img" />
                )}
              </div>
            )}

            {/* Allows user to enter their name and saves into our backend */}
            {isEditing ? (
              <div className="name-edit-row">
                <input
                  type="text"
                  value={profile.firstname}
                  onChange={(e) => setProfile({ ...profile, firstname: e.target.value })}
                  placeholder="First name *"
                />
                <input
                  type="text"
                  value={profile.lastname}
                  onChange={(e) => setProfile({ ...profile, lastname: e.target.value })}
                  placeholder="Last name *"
                />
              </div>
            ) : (
              <h1 className="profile-name">
                {profile.firstname || profile.lastname
                  ? `${profile.firstname} ${profile.lastname}`
                  : 'Create Your Profile'}
              </h1>
            )}
            <p className="profile-connections">{profile.connections} connections</p>
          </div>

          {/* On the right we have the "edit profile" (and later "add section") */}
          <div className="profile-actions">
            <button
              type="button"
              className={`btn-edit-profile ${isEditing ? 'is-saving' : ''}`}
              onClick={async () => {
                if (isEditing) {
                  const [okProfile, okCourses, okHobbies] = await Promise.all([
                    saveProfile(),
                    saveCourses(),
                    saveHobbies(),
                  ]);
                  if (!okProfile || !okCourses || !okHobbies) return;
                }
                setIsEditing(!isEditing);
                setActivePicker(null);
              }}
            >
              <img src={edit} alt="Edit" className="btn-icon" /> 
              {isEditing ? 'Save profile' : 'Edit profile'}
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
                  placeholder="Minor (optional)"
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
          <div className={`section-column ${isEditing ? 'editing-mode' : ''}`}>
            <div className="section-pill">
              <div className="section-pill-text">
                <b>From classes</b>
              </div>

              {/* only dsplay the '+' button in editing mode */}
              {isEditing && (
                <button
                  type="button"
                  className="section-add-btn"
                  onClick={() => setActivePicker(activePicker === 'classes' ? null : 'classes')}
                >
                  {activePicker === 'classes' ? '✓' : '+'}
                </button>
              )}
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
                    <span className="item-label">{item.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 2. Hobbies (Max 3) */}
          <div className={`section-column ${isEditing ? 'editing-mode' : ''}`}>
            <div className="section-pill">
              <div className="section-pill-text">
                <b>From similar hobbies</b>
              </div>

              {/* Only display the '+' button in editing mode */}
              {isEditing && (
                <button
                  type="button"
                  className="section-add-btn"
                  onClick={() => setActivePicker(activePicker === 'hobbies' ? null : 'hobbies')}
                >
                  {activePicker === 'hobbies' ? '✓' : '+'}
                </button>
              )}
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