import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import './gaya/token.css'
import './gaya/komponen.css'
import './gaya/halaman.css'
import './gaya/mobile.css'
import { PenyediaPesan } from './konteks/Pesan.jsx'
import { PenyediaSesi } from './konteks/Sesi.jsx'
import { App } from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <PenyediaSesi>
        <PenyediaPesan>
          <App />
        </PenyediaPesan>
      </PenyediaSesi>
    </BrowserRouter>
  </StrictMode>,
)
