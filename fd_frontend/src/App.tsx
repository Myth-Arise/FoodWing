import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import './App.css'
import Signup from './Signup';
import Login from './Login';
import Dashboard from './Dashboard';
import NGOdash from './NGOdash';

// Helper to pass state message to Login
const LoginWithMessage: React.FC = () => {
  const location = useLocation();
  // @ts-ignore
  const message = location.state?.message;
  return <Login message={message} />;
};

function App() {
  return (
    <BrowserRouter>

      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<LoginWithMessage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ngodash" element={<NGOdash />} />
        {/* Redirect root to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        {/* Fallback to login for unknown routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
