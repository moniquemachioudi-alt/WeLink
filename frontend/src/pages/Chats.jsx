// Yun Lei Lin
// Monique Machioudi
import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar'; 

import './Chats.css';
import mcgillBanner from '../images/banner1.png';
const API = '/backend';

// // Make mock connections for like testing
// const MOCK_CONNECTIONS = [
//   { student_id: 201, first_name: 'Sarah', last_name: 'Jenkins', last_message: 'Hey! Are you going to Trottier?' },
//   { student_id: 202, first_name: 'Marcus', last_name: 'Vance', last_message: 'Sounds good!' },
// ];

function Chats() {
  const [activeTab, setActiveTab] = useState('private');                        // to remember which tab you are viewing 'private' | 'groups' | 'classes'
  const [connections, setConnections] = useState([]);
  const [friends, setFriends] = useState([]);                                   // to display the list of friends
  const [selectedFriend, setSelectedFriend] = useState(null);                   // to rememebr what tab is currently open
  const [messages, setMessages] = useState([]);                                 // to holds the list of chat messages 
                                                                                // to rememebr the text you drafted
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);       
  const lastIdRef = useRef(0); //highest message_id this page has shown
  
  // the user's id returned by the backend to style outgoing
  const [currentUserId, setCurrentUserId] = useState(null); 

  // this is for draft text in the message box. 
  const [draft, setDraft] = useState(''); 
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [error, setError] = useState('');

  // used to display list of friends 
  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      setLoadingConvos(true);
      setError('');

      try {
        const [convosRes, friendsRes] = await Promise.all([
          fetch(`${API}/chat/get_conversations.php`, { credentials: 'include' }),
          fetch(`${API}/connect/list_friends.php`, { credentials: 'include' }),
        ]);

        const convosData = await convosRes.json();
        if (!convosRes.ok || !convosData.success) {
          throw new Error(convosData.error || 'Failed to load conversations');
        }

        const friendsData = friendsRes.ok ? await friendsRes.json() : { friends: [] };

        if (!isMounted) return;

        const normalized = (convosData.conversations || []).map((c) => ({
          conversation_id: c.conversation_id,
          student_id: Number(c.other_student_id),
          first_name: c.firstname || '',
          last_name: c.lastname || '',
          last_message: c.last_message || '',
          last_message_at: c.last_message_at,
        }));

        const rawFriends = Array.isArray(friendsData.friends) ? friendsData.friends : [];

        const normalizedFriends =
          rawFriends.length > 0
            ? rawFriends.map((f) => ({
                student_id: Number(f.student_id ?? f.id ?? f.friend_id),
                first_name: f.firstname ?? f.first_name ?? '',
                last_name: f.lastname ?? f.last_name ?? '',
                major: f.major ?? f.program_major ?? '',
              }))
            : normalized.map((c) => ({
                student_id: c.student_id,
                first_name: c.first_name,
                last_name: c.last_name,
                major: '',
              }));

        setConnections(normalized);
        setFriends(normalizedFriends);

        if (convosData.current_user_id) {
          setCurrentUserId(Number(convosData.current_user_id));
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoadingConvos(false);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  // load message history whenever the selected chat partner changes
  useEffect(() => {
    if (!selectedFriend?.student_id) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    let timer; //for the polling!!!

    async function loadMessages() {
      try {
        const res = await fetch(
          `${API}/chat/get_messages.php?student_id=${encodeURIComponent(selectedFriend.student_id)}`,
          { credentials: 'include' }
        );
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to load messages');
        }

        if (!isMounted) return;
        if (data.current_user_id) {
          setCurrentUserId(Number(data.current_user_id));
        }
        const list = data.messages || [];
        lastIdRef.current = Math.max(0, ...list.map((m) => Number(m.message_id)));
        setMessages(list);
      } catch (err) {
        if (isMounted) setError(err.message);
      }
    }

    // for now this only logs what the server says is new
    async function checkForNew() {
      try {
        const res = await fetch(
          `${API}/chat/get_messages.php?student_id=${encodeURIComponent(selectedFriend.student_id)}&after=${lastIdRef.current}`,
          { credentials: 'include' }
        );
        const data = await res.json();
        const fresh = data.messages || [];

        if (!isMounted || fresh.length === 0) return;   // nothing new thennnn change nothing

        lastIdRef.current = Number(fresh[fresh.length - 1].message_id);

        setMessages((prev) => {
          const seen = new Set(prev.map((m) => Number(m.message_id)));
          const add = fresh.filter((m) => !seen.has(Number(m.message_id)));
          return add.length ? [...prev, ...add] : prev;   // nothing new thennnnn return the same array
        });  
      } catch (err) {
        console.error(err);
      }
    }

    // start the timer only after the history has loaded, so lastIdRef is filled in
    loadMessages().then(() => {
      if (isMounted) timer = setInterval(checkForNew, 3000);
    });

    return () => {
      isMounted = false;
      clearInterval(timer);   // stop the timer when you switch friends or leave the page
    };
  }, [selectedFriend]);

  // Auto-scroll to bottom when a new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // dispaly the new connection in the Chats, when two people connect
  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();

    if (!trimmed || !selectedFriend) return;
    setError('');
    try {
      const res = await fetch(`${API}/chat/send_message.php`, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', 
        body: JSON.stringify({
          student_id: selectedFriend.student_id, 
          content: trimmed,
        }),
      });
      const data = await res.json(); 
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to send message'); 
      }

      setMessages((prev) => {
        if (prev.some((m) => Number(m.message_id) === Number(data.message_id))) return prev;
        return [
          ...prev,
          {
            message_id: data.message_id,
            sender_id: Number(data.sender_id),
            receiver_id: Number(data.receiver_id),
            content: data.content,
            sent_at: new Date().toISOString(),
          },
        ];
      });

      setCurrentUserId(Number(data.sender_id));

      setConnections((prev) => {
        const exists = prev.some(
          (person) => Number(person.student_id) === Number(selectedFriend.student_id)
        );
        if (exists) {
          return prev.map((person) =>
            Number(person.student_id) === Number(selectedFriend.student_id)
              ? { ...person, last_message: trimmed }
              : person
          );
        }
        return [
          {
            student_id: Number(selectedFriend.student_id),
            first_name: selectedFriend.first_name,
            last_name: selectedFriend.last_name,
            last_message: trimmed,
          },
          ...prev,
        ];
      });

      setDraft('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // when you write, text box grows in height until set max-height
  const handleDraftChange = (e) => {
    setDraft(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  // allow user to press "Enter" key to Send text
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  // allow opening existing chat if exist, sinon create a new chat
  const handleSayHi = (friend) => {
    const existingConvo = connections.find(
      (c) => Number(c.student_id) === Number(friend.student_id)
    );

    // If a chat already exists, just display that existing chat
    if (existingConvo) {
      setSelectedFriend(existingConvo);
      return;
    }

    // Otherwise open the chat draft with "Hi!" without adding to active chats yet
    setSelectedFriend({
      student_id: Number(friend.student_id),
      first_name: friend.first_name,
      last_name: friend.last_name,
      last_message: '',
    });
    setDraft('Hi!');
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
      }
    }, 0);
  };

  // const [avatarUrl, setAvatarUrl] = useState(null);
  //   const handleImageUpload = (e) => {
  //   const file = e.target.files[0];
  //   if (file) {
  //     setAvatarUrl(URL.createObjectURL(file));
  //   }
  // };

  return (
    <>
      <Navbar />
      <div className="connect-page" style={{ backgroundImage: `url(${mcgillBanner})` }}>
        <div className="chats-page">

          {/* =================== Implement a sub-nav Bar =================== */}
          <div className="chat-subnav">
            <button
              // type="button"
              className={activeTab === 'private' ? 'active' : ''} // if curret tab 'private' then 'active, else ''
              onClick={() => setActiveTab('private')}             // display the current "private message"
            >
              Private Message
            </button>

            {/* To be implemented later => Group Chats */}
            {/* <button
              // type="button"
              className={activeTab === 'groups' ? 'active' : ''}  // if curret tab 'groups' then 'active, else ''
              onClick={() => setActiveTab('groups')}              // display the current "group chats"
            >
              Group Chats
            </button> */}

            {/* To be implemented later => Class Chats */}
            {/* <button
              // type="button"
              className={activeTab === 'classes' ? 'active' : ''} // if curret tab 'classes' then 'active, else ''
              onClick={() => setActiveTab('classes')}             // display the current "class chats"
            >
              Class Chats
            </button> */}
          </div>

          {/* =================== "Coming Soon" for Group Chats and Class Chats =================== */}
          {activeTab !== 'private' ? (
            <div className="coming-soon-box">
              <h2>{activeTab === 'groups' ? 'Group Chats' : 'Class Chats'}</h2>
              <p>Coming soon</p>
            </div>

          // ================================== Private Messages ==================================
          ) : (
            <div className="chat-split-container">

              {/* ---------------- Far-Left Column : Connected Friends + Say Hi ---------------- */}
              <aside className="friends-column">
                <div className="sidebar-section-title">Connections ({friends.length})</div>

                {friends.length === 0 ? (
                  <p className="empty-sidebar">No connections yet. Link with students in Connect!</p>
                ) : (
                  friends.map((friend) => {
                    const hasExistingChat = connections.some(
                      (c) => Number(c.student_id) === Number(friend.student_id)
                    );
                    const isSelected =
                      Number(selectedFriend?.student_id) === Number(friend.student_id);

                    return (
                      <div
                        key={friend.student_id}
                        className={`friend-card ${isSelected ? 'selected' : ''}`}
                      >
                        <div className="friend-card-name">
                          {friend.first_name} {friend.last_name}
                        </div>
                        {friend.major && (
                          <div className="friend-card-sub">{friend.major}</div>
                        )}
                        <button
                          type="button"
                          className="say-hi-btn"
                          onClick={() => handleSayHi(friend)}
                        >
                          {hasExistingChat ? 'Open Chat' : 'Say Hi'}
                        </button>
                      </div>
                    );
                  })
                )}
              </aside>

              {/* ---------------- Left Panel : Only display accepted connections ---------------- */}
              <aside className='chat-sidebar'>           
                {connections.length === 0 ? (               // if there is no one '0' then display the following text => 
                  <p className="empty-sidebar">No connections yet. Socialize and link with students!</p>          
                ) : ( 
                  connections.map((person) => (             // else display the convos in the sidebars
                    <div
                      key={person.student_id}
                      className={`chat-contact ${selectedFriend?.student_id === person.student_id ? 'selected' : ''}`}
                      onClick={() => setSelectedFriend(person)}
                    >
                      <div className="contact-avatar">
                        {person.first_name[0]}{person.last_name[0]}
                      </div>

                      <div className="contact-info">
                        <strong>{person.first_name} {person.last_name}</strong>
                        <span className="contact-preview">{person.last_message}</span>
                      </div>
                    </div>
                  ))
                )}
              </aside>

              {/* ---------------- Right Panel : Display the convo ---------------- */}
              <section className="convo-window">
                {!selectedFriend ? (
                  <div className="chat-placeholder">Select a connection to start chatting</div>
                ) : (
                  <div>
                    <header className="chat-window-header">
                      <h3>{selectedFriend.first_name} {selectedFriend.last_name}</h3>
                      {/* <span>{selectedFriend.major}</span> */}
                    </header>

                    <div className="chat-messages-feed">
                      {messages.map((msg) => {
                        const isOutgoing = Number(msg.sender_id) === Number(currentUserId);
                        return (
                          <div
                            key={msg.message_id}
                            className={`message-bubble ${isOutgoing ? 'outgoing' : 'incoming'}`}
                          >
                            <p>{msg.content}</p>
                            <small>{new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                          </div>
                        );
                      })}
                      <div ref={bottomRef} />
                    </div>

                    <form className="chat-input-bar" onSubmit={handleSend}>
                      <textarea
                        ref={textareaRef}
                        type="text"
                        rows={1}
                        placeholder="Write a message ..."
                        value={draft}
                        onChange={handleDraftChange}
                        onKeyDown={handleKeyDown}
                      />
                      <button type="submit">Send</button>
                    </form>
                  </div>
                )}
              </section>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default Chats;