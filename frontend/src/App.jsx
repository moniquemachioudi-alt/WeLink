import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Connect from './pages/Connect.jsx'
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/Registration.jsx';
import Marketplace from './pages/Marketplace.jsx';
import MyProfile from './pages/MyProfile.jsx';
// import MyChats from './pages/MyChats.jsx';

import './App.css'



// ========================
// use App.jsx to decide which page to show based on the URL
// ========================


function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/marketplace" element={<Marketplace />} />
        {/* <Route path="/chats" element={<MyChats />} /> */}
      </Routes>
    </BrowserRouter>
  )

}

export default App
