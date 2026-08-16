import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Briefcase, User as UserIcon, Lock, Mail } from 'lucide-react';

const Login = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('JOB_SEEKER');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLoginView) {
        await login(email, password);
        navigate('/'); // redirect to dashboard
      } else {
        await register(name, email, password, role);
        setSuccess('Registration successful! Please login.');
        setIsLoginView(true);
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="glass-card" style={{ width: '100%', maxWidth: '450px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.25rem', fontWeight: 800 }}>FutureHire AI</h1>
          <p style={{ fontSize: '0.95rem' }}>AI-Powered Career Guidance & Job Recommendation</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button 
            type="button"
            className={`btn ${isLoginView ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ flex: 1 }}
            onClick={() => { setIsLoginView(true); setError(''); }}
          >
            <LogIn size={18} /> Sign In
          </button>
          <button 
            type="button"
            className={`btn ${!isLoginView ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ flex: 1 }}
            onClick={() => { setIsLoginView(false); setError(''); }}
          >
            <UserPlus size={18} /> Register
          </button>
        </div>

        {error && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}

        {success && (
          <div className="badge badge-success" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLoginView && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <UserIcon size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '2.5rem' }} 
                  placeholder="John Doe" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                className="input-field" 
                style={{ paddingLeft: '2.5rem' }} 
                placeholder="email@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="input-field" 
                style={{ paddingLeft: '2.5rem' }} 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {!isLoginView && (
            <div className="form-group">
              <label className="form-label">I want to register as:</label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <label 
                  style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    padding: '1rem', 
                    border: `1px solid ${role === 'JOB_SEEKER' ? 'var(--accent-primary)' : 'var(--card-border)'}`, 
                    borderRadius: 'var(--border-radius-sm)', 
                    cursor: 'pointer',
                    background: role === 'JOB_SEEKER' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="JOB_SEEKER" 
                    checked={role === 'JOB_SEEKER'} 
                    onChange={() => setRole('JOB_SEEKER')}
                    style={{ display: 'none' }}
                  />
                  <UserIcon size={24} style={{ color: role === 'JOB_SEEKER' ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Job Seeker</span>
                </label>

                <label 
                  style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    padding: '1rem', 
                    border: `1px solid ${role === 'RECRUITER' ? 'var(--accent-primary)' : 'var(--card-border)'}`, 
                    borderRadius: 'var(--border-radius-sm)', 
                    cursor: 'pointer',
                    background: role === 'RECRUITER' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <input 
                    type="radio" 
                    name="role" 
                    value="RECRUITER" 
                    checked={role === 'RECRUITER'} 
                    onChange={() => setRole('RECRUITER')}
                    style={{ display: 'none' }}
                  />
                  <Briefcase size={24} style={{ color: role === 'RECRUITER' ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Recruiter</span>
                </label>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem', padding: '0.85rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : isLoginView ? 'Sign In' : 'Register Now'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
