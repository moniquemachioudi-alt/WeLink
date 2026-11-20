import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Connect from './pages/Connect.jsx'
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import Marketplace from './pages/Marketplace.jsx';
import MyProfile from './pages/MyProfile.jsx';

import './App.css'



// ========================
// use App.jsx to decide which page to show based on the URL
// ========================


function App() {

  return (
    <BrowserRouter>
    
      {/* <nav>
        <Link to="/">LoginPage </Link>
      </nav> */}


      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/marketplace" element={<Marketplace />} />
      </Routes>


    </BrowserRouter>
  )

}

export default App
