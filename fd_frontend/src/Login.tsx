import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import './Login.css';

const Login: React.FC<{ message?: string }> = ({ message }) => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  // @ts-ignore
  const stateMessage = location.state?.message || message;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (response.ok) {
        // Redirect based on role
        if (data.role === 'Donor') {
          navigate('/dashboard');
        } else if (data.role === 'NGO/volunteer') {
          navigate('/ngodash');
        } else {
          setError('Unknown user role');
        }
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <div className="card-container">
      <div className="login-container">
        <h2>Login Page</h2>
        {stateMessage && <div className="success-message">{stateMessage}</div>}
        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <button type="submit">Login</button>
        </form>
        {error && <div className="error-message">{error}</div>}
        <div className="switch-link">
          Don't have any account?{' '}
          <Link to="/signup">Register</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
