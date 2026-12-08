import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerCustomer } from '../services/api';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (isRegisterMode) {
        await registerCustomer({ name, email, password, phone });
        setSuccessMessage('Registration successful. You can now sign in.');
        setIsRegisterMode(false);
        setPassword('');
      } else {
        const response = await loginUser({ email, password });
        const { customer, token, role } = response.data;
        login({ customer, token, role });
        navigate(role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (isRegisterMode ? 'Registration failed. Please try again.' : 'Login failed. Please check your credentials.');
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setIsRegisterMode((prev) => !prev);
    setError('');
    setSuccessMessage('');
  }

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div className="auth-header">
          <h1 className="page-title">{isRegisterMode ? 'Create Customer Account' : 'Sign in to SwiftParcel'}</h1>
          <p className="page-subtitle">
            {isRegisterMode
              ? 'Register to book and track your courier parcels.'
              : 'Enter your credentials to manage your shipments.'}
          </p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}
          {successMessage && <div className="alert alert-success">{successMessage}</div>}

          {isRegisterMode && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Patel"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? isRegisterMode
                ? 'Creating Account…'
                : 'Signing In…'
              : isRegisterMode
              ? 'Register'
              : 'Login'}
          </button>
        </form>

        <div className="auth-toggle">
          {isRegisterMode ? 'Already have an account?' : 'New to SwiftParcel?'}
          <button type="button" className="link-button" onClick={toggleMode}>
            {isRegisterMode ? 'Sign in' : 'Register as customer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
