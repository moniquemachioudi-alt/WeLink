import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar'; 

import './Chats.css';
import mcgillBanner from '../images/banner1.png';
const API = 'http://localhost:8000';

// Make mock connections for like testing
const MOCK_CONNECTIONS = [
  { student_id: 201, first_name: 'Sarah', last_name: 'Jenkins', last_message: 'Hey! Are you going to Trottier?' },
  { student_id: 202, first_name: 'Marcus', last_name: 'Vance', last_message: 'Sounds good!' },
];


function Chats() {

  const [activeTab, setActiveTab] = useState('private');                        // to remember which tab you are viewing 'private' | 'groups' | 'classes'
  const [connections, setConnections] = useState(MOCK_CONNECTIONS);
  const [selectedFriend, setSelectedFriend] = useState(MOCK_CONNECTIONS[0]);    // to rememebr what tab is currently open
  const [messages, setMessages] = useState([]);                                 // to holds the list of chat messages 
  const [draft, setDraft] = useState('');                                       // to rememebr the text you drafted
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);                                             // text grows as you type




  // Auto-scroll to bottom when a new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // when you hit "send" display the text in the screen (not the chat box)
  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !selectedFriend) return;

    // Temporary UI append (later becomes POST send_message.php)
    setMessages((prev) => [
      ...prev,
      {
        message_id: Date.now(),
        sender_id: 'me',
        content: draft.trim(),
        sent_at: new Date().toISOString(),
      },
    ]);
    setDraft('');
    if (textareaRef.current) {
    textareaRef.current.style.height = 'auto'; // Reset input box height after sending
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




  // const [avatarUrl, setAvatarUrl] = useState(null);
  //   const handleImageUpload = (e) => {
  //   const file = e.target.files[0];
  //   if (file) {
  //     setAvatarUrl(URL.createObjectURL(file));
  //   }
    // };

    return (
      <>
        <Navbar/>
        <div className="connect-page" style={{ backgroundImage: `url(${mcgillBanner})` }}>


          <div className="chats-page">

            {/* =================== Implement a sub-nav Bar =================== */}
            <div className = "chat-subnav">
              <button
                // type="button"
                className={activeTab === 'private' ? 'active' : ''} // if curret tab 'private' then 'active, else ''
                onClick={() => setActiveTab('private')}             // display the current "private message"
              >
                Private Message
              </button>

              <button
                // type="button"
                className={activeTab === 'groups' ? 'active' : ''}  // if curret tab 'groups' then 'active, else ''
                onClick={() => setActiveTab('groups')}              // display the current "group chats"
              >
                Group Chats
              </button>

              <button
                // type="button"
                className={activeTab === 'classes' ? 'active' : ''} // if curret tab 'classes' then 'active, else ''
                onClick={() => setActiveTab('classes')}             // display the current "class chats"
              >
                Class Chats
              </button>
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
                        {messages.map((msg) => (
                          <div
                            key={msg.message_id}
                            className={`message-bubble ${msg.sender_id === 'me' ? 'outgoing' : 'incoming'}`}
                          >
                            <p>{msg.content}</p>
                            <small>{new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                          </div>
                        ))}
                        <div ref={bottomRef} />
                      </div>

                      <form className="chat-input-bar" onSubmit={handleSend}>
                        <textarea
                          ref={textareaRef}
                          type="text"
                          rows={1}
                          placeholder={`Write a message ...`}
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
