import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import UserProvider from './Context/UserContext.jsx'
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UserProvider>
      <App />
        <ToastContainer
          position="top-right"
          autoClose={2800}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
          toastClassName="!rounded-2xl !font-sans !text-sm !shadow-lg !border !border-line"
        />
    </UserProvider>
  </StrictMode>,
)
