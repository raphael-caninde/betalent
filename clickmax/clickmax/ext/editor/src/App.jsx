import React from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from 'react-router-dom'
import Edit from './containers/Edit'

function PrivateRoute({ children }) {
  const isNotClickmax = document.referrer !== `${import.meta.env.VITE_EDITOR_API_URL}/`

  if (isNotClickmax && !import.meta.env.DEV) {
    window.top.location.href = import.meta.env.VITE_EDITOR_API_URL
  }

  return children
}

function App() {
  const navigate = useNavigate()
  return (
    <Routes>
      <Route path="/edit" element={<PrivateRoute><Edit navigate={navigate}/></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/edit" replace />}/>
    </Routes>
  )
}

function AppWrapper() {
  return (
    <>
      <Router>
        <App />
      </Router>
    </>
  )
};

export default AppWrapper
