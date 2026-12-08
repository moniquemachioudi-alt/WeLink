/* Yun Lei Lin 
Monique Machioudi */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'


// ========================
// use App.jsx to decide which page to show based on the URL
// ========================

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
