import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { SoundProvider } from './contexts/SoundContext'
import { TemplateProvider } from './contexts/TemplateContext'
import { SessionProvider } from './contexts/SessionContext'
import { AuthProvider } from './contexts/AuthContext'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <SoundProvider>
        <AuthProvider>
          <TemplateProvider>
            <SessionProvider>
              <App />
            </SessionProvider>
          </TemplateProvider>
        </AuthProvider>
      </SoundProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
