import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'hsl(0, 0%, 100%)',
            color: 'hsl(210, 50%, 15%)',
            borderRadius: '10px',
            border: '1px solid hsl(210, 20%, 90%)',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)