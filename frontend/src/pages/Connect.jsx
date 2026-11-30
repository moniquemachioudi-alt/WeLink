import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import './Connect.css';
import mcgillBanner from '../images/banner1.png';

const MOCK_CANDIDATES = [
  {
    firstname: 'Mia',
    lastname: 'J.',
    major: 'Joint Physics and Computer Science',
    minor: 'Bioengineering',
    matchScore: 78,
    mutuals: ['Cameron Diaz', 'Andrew Mackenzie', 'Serena Williams', 'Micheal Garrett'],
    sharedClasses: ['COMP-307 - PRINCIPLES OF WEB DEVELOPMENT', 'COMP-310 - OPERATING SYSTEMS', 'COMP-360 - ALGORITHM DESIGN'],
    sharedHobbies: ['WRITING', 'CHESS'],
  },
  {
    firstname: 'Thomas',
    lastname: 'G.',
    major: 'Major in Computer Science',
    minor: 'Bioengineering',
    matchScore: 60,
    mutuals: ['Andrew Mackenzie'],
    sharedClasses: ['COMP-307 - PRINCIPLES OF WEB DEVELOPMENT', 'COMP-360 - ALGORITHM DESIGN'],
    sharedHobbies: ['HIKING', 'WRITING'],
  },
];

function Connect() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPerson = MOCK_CANDIDATES[currentIndex];

  const handleNext = () => setCurrentIndex((prev) => prev + 1);

  return (
    <>
      <Navbar />

      {/* the entire screen below the Navbar */}
      <div className="connect-page" style={{ backgroundImage: `url(${mcgillBanner})` }}>
        {currentPerson ? (
          // ============= rounded red box in the middle =============
          <div className="match-card">

            {/* ----------- This is the top part BASIC INFO  ----------- */}
            <div className="card-top">
              
              {/* This is for the oval that has the profile pic  */}
              <div className="card-avatar">{currentPerson.firstname[0]}</div>

              {/* This is for the person's basic info that has the profile pic  */}
              <div className="card-info">
                <h1>{currentPerson.firstname} {currentPerson.lastname}</h1>
                {currentPerson.major && (
                  <div className="major-badge">
                    <div>Major: {currentPerson.major}</div>
                    {currentPerson.minor && <div>Minor: {currentPerson.minor}</div>}
                  </div>
                )}
                <div className="score-badge">Match Score: {currentPerson.matchScore}%</div>
              </div>

            </div>


            {/* ----------- This is the subcolums inside the card deck  ----------- */}
            <div className="card-columns">

              {/* MUTUALS */}
              <div>
                <div className="pill-header">Mutuals</div>
                <ul>
                  {currentPerson.mutuals.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </div>

              {/* SHARED CLASSES */}
              <div>
                <div className="pill-header">Shared Classes</div>
                <ul>
                  {currentPerson.sharedClasses.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>

              {/* SHARED HOBBIES */}
              <div>
                <div className="pill-header">Shared Hobbies</div>
                <ul>
                  {currentPerson.sharedHobbies.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
            </div>

            <div className="card-actions">
              <button type="button" onClick={handleNext}>Dismiss Card</button>
              <button type="button" onClick={handleNext}>Link, Say Hi</button>
            </div>
          </div>
        ) : (
          <div className="match-card">
            <h2>No more people in your deck right now!</h2>
          </div>
        )}
      </div>
    </>
  );
}

export default Connect;