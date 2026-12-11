import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './rc/rc.css'
import RaceApp from './rc/RaceApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RaceApp />
  </StrictMode>,
)
