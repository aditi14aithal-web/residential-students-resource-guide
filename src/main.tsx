import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { HostelProvider } from './context/HostelContext'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <HostelProvider>
        <App />
      </HostelProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
