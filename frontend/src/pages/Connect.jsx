import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import './Connect.css';
import mcgillBanner from '../images/banner1.png';


// const MOCK_CANDIDATES = [
//   {
//     firstname: 'Mia',
//     lastname: 'J.',
//     major: 'Joint Physics and Computer Science',
//     minor: 'Bioengineering',
//     matchScore: 78,
//     mutuals: ['Cameron Diaz', 'Andrew Mackenzie', 'Serena Williams', 'Micheal Garrett'],
//     sharedClasses: ['COMP-307 - PRINCIPLES OF WEB DEVELOPMENT', 'COMP-310 - OPERATING SYSTEMS', 'COMP-360 - ALGORITHM DESIGN'],
//     sharedHobbies: ['WRITING', 'CHESS'],
//   },
//   {
//     firstname: 'Thomas',
//     lastname: 'G.',
//     major: 'Major in Computer Science',
//     minor: 'Bioengineering',
//     matchScore: 60,
//     mutuals: ['Andrew Mackenzie'],
//     sharedClasses: ['COMP-307 - PRINCIPLES OF WEB DEVELOPMENT', 'COMP-360 - ALGORITHM DESIGN'],
//     sharedHobbies: ['HIKING', 'WRITING'],
//   },
// ];

const API = 'http://localhost:8000';


function Connect() {
  const [candidates, setCandidates] = useState([]);       // 'candidates' is the whole deck of people 
  const [loading, setLoading] = useState(true);           // 'loading' = "finding your matches"
  const [currentIndex, setCurrentIndex] = useState(0);    // which card you are currently looking at
  const currentPerson = candidates[currentIndex];         

  // loading the deck 
  useEffect(() => {
    fetch(`${API}/connect/get_matches.php`, { credentials: 'include' })     
      .then((res) => res.json())
      .then((data) => setCandidates(data.matches || []))
      .catch((err) => console.error('Could not load matches', err))
      .finally(() => setLoading(false));
  }, []);

  // moving to the next card 
  const handleNext = () => setCurrentIndex((prev) => prev + 1);    

  // to connect (link) with another person
  const handleLink = async () => {
    try {
      const res = await fetch(`${API}/connect/link_student.php`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: currentPerson.student_id }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Could not send request');
        return;
      }
      handleNext();
    } catch (err) {
      console.error('Could not send request', err);
      alert('Could not reach the server');
    }
  };

  // to dimiss the connection with another person
  const handleDismiss = async () => {
  try {
    const res = await fetch(`${API}/connect/dismiss_student.php`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: currentPerson.student_id }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Could not dismiss');
      return;
    }
    handleNext();
  } catch (err) {
    console.error('Could not dismiss', err);
    alert('Could not reach the server');
  }
};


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
              <button type="button" onClick={handleDismiss}>Dismiss Card</button>
              <button type="button" onClick={handleLink}>Link, Say Hi</button>
            </div>
          </div>
        ) : (
          <div className="match-card">
            <h2>{loading ? 'Finding your matches...' : 'No more people in your deck right now!'}</h2>
          </div>
        )}
      </div>
    </>
  );
}

export default Connect;