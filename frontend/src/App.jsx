// Yun Lei Lin
// Monique Machioudi
import { HashRouter, Routes, Route, Link } from 'react-router-dom';

import LandingPage from './pages/LandingPage.jsx';
import Registration from './pages/Registration.jsx';

import Connect from './pages/Connect.jsx'
import Chats from './pages/Chats.jsx'
import Marketplace from './pages/Marketplace.jsx';
import MyProfile from './pages/MyProfile.jsx';
// import MyChats from './pages/MyChats.jsx';

import './App.css'



// ========================
// use App.jsx to decide which page to show based on the URL
// ========================


function App() {

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/connect" element={<Connect />} />        <Route path="/connect" element={<Connect />} />
        <Route path="/chats" element={<Chats />} />
        <Route path="/marketplace" element={<Marketplace />} />
        {/* <Route path="/chats" element={<MyChats />} /> */}
      </Routes>
    </HashRouter>
  )

}

export default App
