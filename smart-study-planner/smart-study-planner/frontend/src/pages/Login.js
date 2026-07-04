import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-slide">
        <div className="auth-logo">
          <div className="auth-logo-icon">📖</div>
          <h1 className="auth-title">Welcome back!</h1>
          <p className="auth-subtitle">Sign in to continue your study journey</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrap">
              <span className="icon">✉️</span>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="flex justify-between items-center mb-1">
              <label className="form-label" style={{ margin: 0 }}>Password</label>
              <span className="auth-link text-xs" onClick={() => navigate('/forgot-password')}>
                Forgot password?
              </span>
            </div>
            <div className="input-icon-wrap" style={{ position: 'relative' }}>
              <span className="icon">🔒</span>
              <input
                type={showPass ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                autoComplete="current-password"
                style={{ paddingRight: '3rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
              >
                {showPass ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg mt-4" disabled={loading}>
            {loading ? <><span className="spinner" /> Signing in...</> : '🚀 Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{' '}
          <span className="auth-link" onClick={() => navigate('/register')}>Create account</span>
        </p>

        {/* Demo hint */}
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(99,102,241,0.1)', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--primary)', textAlign: 'center' }}>
          💡 Create a new account to get started for free!
        </div>
      </div>
    </div>
  );
}
