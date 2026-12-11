import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccessMessage('');
    setPassword('');
    setConfirmPassword('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setError('Please enter both email and password.');
        return;
      }

      setLoading(true);
      try {
        await login(email.trim(), password);
        navigate('/', { replace: true });
      } catch (err) {
        setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Create User (Register) mode
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await register(name.trim(), email.trim(), password);
      const createdEmail = email.trim().toLowerCase();
      setMode('login');
      setName('');
      setEmail(createdEmail);
      setPassword('');
      setConfirmPassword('');
      setSuccessMessage(res.message || 'User account created successfully. Please sign in.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div className="card shadow-sm border-0" style={{ width: '100%', maxWidth: '440px' }}>
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div
              className="college-logo-box mx-auto mb-3"
              style={{ width: 52, height: 52, fontSize: '1.3rem' }}
            >
              SC
            </div>
            <h4 className="fw-bold mb-1">Springfield College</h4>
            <p className="text-muted small mb-0">
              {mode === 'login' ? 'Admin Login Portal' : 'Create Admin Account'}
            </p>
          </div>

          {/* Mode Toggle */}
          <ul className="nav nav-pills nav-fill bg-light p-1 rounded mb-4">
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 ${mode === 'login' ? 'active' : 'text-dark'}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 ${mode === 'register' ? 'active' : 'text-dark'}`}
                onClick={() => switchMode('register')}
              >
                Create User
              </button>
            </li>
          </ul>

          {successMessage && (
            <div className="alert alert-success py-2 small" role="alert">
              <i className="bi bi-check-circle-fill me-2" />
              {successMessage}
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-exclamation-circle-fill me-2" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="mb-3">
                <label htmlFor="name" className="form-label fw-medium">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  placeholder="Enter full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="email" className="form-label fw-medium">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="admin@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus={mode === 'login'}
              />
            </div>

            <div className={mode === 'register' ? 'mb-3' : 'mb-4'}>
              <label htmlFor="password" className="form-label fw-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder={
                  mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="mb-4">
                <label htmlFor="confirmPassword" className="form-label fw-medium">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating User...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create User'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
