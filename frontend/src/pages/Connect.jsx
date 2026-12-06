import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import './Connect.css';
import mcgillBanner from '../images/banner1.png';
const API = '/backend';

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


function Connect() {
  const [candidates, setCandidates] = useState([]);       // 'candidates' is the whole deck of people 
  const [incoming, setIncoming] = useState([]);           // Added incoming state
  const [outgoing, setOutgoing] = useState([]);           // Added incoming state
  const [loading, setLoading] = useState(true);           // 'loading' = "finding your matches"
  const [currentIndex, setCurrentIndex] = useState(0);    // which card you are currently looking at
  const currentPerson = candidates[currentIndex];    
  const [friends, setFriends] = useState([]);            // the list that comes back from the server
  // const [showFriends, setShowFriends] = useState(false); // is the panel open?     

  // loading the deck (LHS center RHS)
  useEffect(() => {
    const load = (path) =>
      fetch(`${API}/connect/${path}`, { credentials: 'include' }).then((res) => res.json());

    load('get_matches.php')
      .then((data) => setCandidates(data.matches || []))
      .catch((err) => console.error('Could not load matches', err))
      .finally(() => setLoading(false));

    load('list_requests.php')
      .then((data) => setIncoming(data.requests || []))
      .catch((err) => console.error('Could not load incoming', err));

    load('list_outgoing.php')
      .then((data) => setOutgoing(data.requests || []))
      .catch((err) => console.error('Could not load outgoing', err));
  }, []);






  // moving to the next card 
  const handleNext = () => setCurrentIndex((prev) => prev + 1);    

  // ==================== LHS DECK - incoming request ====================
  const handleRespond = async (studentId, action) => {
    try {
      const res = await fetch(`${API}/connect/respond_request.php`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: studentId, action }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Could not respond to request');
        return;
      }
      // Remove from left stack once accepted or declined
      setIncoming((prev) => prev.filter((p) => p.student_id !== studentId));
    } catch (err) {
      console.error('Could not respond to request', err);
      alert('Could not reach the server');
    }
  };



  // ==================== MIDDLE DECK ====================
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

      setOutgoing((prev) => [
        { student_id: currentPerson.student_id, firstname: currentPerson.firstname,
          lastname: currentPerson.lastname, major: currentPerson.major },
        ...prev,
      ]);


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

// ==================== LHS DECK - incoming request ====================
const handleCancel = async (studentId) => {
  try {
    const res = await fetch(`${API}/connect/cancel_request.php`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: studentId }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Could not cancel request');
      return;
    }
     // remove from the right stack (outgoing) once cancelled
    setOutgoing((prev) => prev.filter((p) => p.student_id !== studentId));
  } catch (err) {
    console.error('Could not cancel request', err);
    alert('Could not reach the server');
  }
};

  // const toggleFriends = async () => {
  //   if (showFriends) {            // already open: just close it
  //     setShowFriends(false);
  //     return;
  //   }
  //   try {
  //     const res = await fetch(`${API}/connect/list_friends.php`, { credentials: 'include' });
  //     const data = await res.json();
  //     setFriends(data.friends || []);
  //     setShowFriends(true);
  //   } catch (err) {
  //     console.error('Could not load friends', err);
  //     alert('Could not reach the server');
  //   }
  // };


  return (
    <>
      <Navbar />

      {/* the entire screen below the Navbar */}
      <div className="connect-page" style={{ backgroundImage: `url(${mcgillBanner})` }}>


        {/* ============= On the LHS : Incoming requests ============= */}
        <div className="left-stack">
          <div className="pill-header">Incoming Requests ({incoming.length})</div>

          {incoming.length === 0 ? (
            <p className="stack-empty">No pending requests</p>
          ) : (
            <div className="mini-card-list">
              {incoming.map((p) => (
                <div className="mini-card" key={p.student_id}>
                  <div className="mini-name">{p.firstname} {p.lastname}</div>
                  {p.major && <div className="mini-major">{p.major}</div>}
                  <div className="mini-actions">
                    <button type="button" className="btn-decline" onClick={() => handleRespond(p.student_id, 'decline')}>
                      Decline
                    </button>
                    <button type="button" className="btn-accept" onClick={() => handleRespond(p.student_id, 'accept')}>
                      Accept
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}


          {/* <button type="button" className="btn-accept" onClick={toggleFriends}>
            {showFriends ? 'Hide friends' : 'See friends'}
          </button> */}

          {/* {showFriends && (
            friends.length === 0 ? (
              <p className="stack-empty">No friends yet</p>
            ) : (
              <div className="mini-card-list">
                {friends.map((f) => (
                  <div className="mini-card" key={f.student_id}>
                    <div className="mini-name">{f.firstname} {f.lastname}</div>
                    {f.major && <div className="mini-major">{f.major}</div>}
                    <div className="mini-actions">
                      <button
                        type="button"
                        className="btn-accept"
                        onClick={() => console.log('message', f.student_id)}
                      >
                        Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )} */}


        </div>


        {/* // ============= Center deck - red box in the middle ============= */}
        {currentPerson ? (
          <div className="center-deck">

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
          <div className="center-deck">
            <h2>{loading ? 'Finding your matches...' : 'No more people in your deck right now!'}</h2>
          </div>
        )}




        {/* ============= On the RHS : Outgoing requests ============= */}
        <div className="right-stack">
          <div className="pill-header">Outgoing Request ({outgoing.length})</div>

          {outgoing.length === 0 ? (
            <p className="stack-empty">No pending requests</p>
          ) : (
            <div className="mini-card-list">
              {outgoing.map((p) => (
                <div className="mini-card" key={p.student_id}>
                  <div className="mini-name">{p.firstname} {p.lastname}</div>
                  {p.major && <div className="mini-major">{p.major}</div>}
                  <div className="mini-actions">
                    <button type="button" className="btn-cancel" onClick={() => handleCancel(p.student_id, 'Cancel')}>
                      Cancel Request
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>







      </div>
    </>
  );
}

export default Connect;