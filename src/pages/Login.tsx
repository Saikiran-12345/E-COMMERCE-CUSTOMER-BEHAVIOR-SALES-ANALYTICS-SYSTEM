import React, { useState } from 'react';
import { Lock, Mail, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (email: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Simple delay to simulate authentication
    setTimeout(() => {
      if (email.trim() === 'admin@example.com' && password === 'demo123') {
        onLogin(email);
      } else {
        setError('Invalid email or password. Use the demo credentials below.');
        setIsLoading(false);
      }
    }, 600);
  };

  const fillDemoCredentials = () => {
    setEmail('admin@example.com');
    setPassword('demo123');
    setError(null);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-main, #f8fafc)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '1.5rem'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: 'var(--card-bg, #ffffff)',
          borderRadius: '16px',
          border: '1px solid var(--border-color, #e2e8f0)',
          padding: '2.5rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        }}
      >
        {/* Brand/Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              borderRadius: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              fontWeight: 'bold',
              marginBottom: '1rem'
            }}
          >
            A
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-dark, #0f172a)', margin: '0 0 0.5rem' }}>
            Welcome Back
          </h1>
          <p style={{ color: 'var(--text-muted, #64748b)', margin: 0, fontSize: '0.9rem' }}>
            Sign in to access your business insights
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fee2e2',
              color: '#b91c1c',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
              fontSize: '0.85rem'
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Email field */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: 'var(--text-dark, #334155)',
                marginBottom: '0.5rem'
              }}
            >
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Mail size={18} />
              </div>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                style={{
                  width: '100%',
                  padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: 'var(--input-bg, #ffffff)',
                  color: 'var(--text-main, #1e293b)'
                }}
              />
            </div>
          </div>

          {/* Password field */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: 'var(--text-dark, #334155)',
                marginBottom: '0.5rem'
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Lock size={18} />
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: 'var(--input-bg, #ffffff)',
                  color: 'var(--text-main, #1e293b)'
                }}
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              border: 'none',
              padding: '0.8rem',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
              boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
              transition: 'background-color 0.2s',
              marginBottom: '1.5rem'
            }}
            onMouseOver={(e) => { if (!isLoading) e.currentTarget.style.backgroundColor = '#4338ca'; }}
            onMouseOut={(e) => { if (!isLoading) e.currentTarget.style.backgroundColor = '#4f46e5'; }}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Warning / Autofill helper */}
        <div
          style={{
            borderTop: '1px dashed var(--border-color, #e2e8f0)',
            paddingTop: '1.25rem',
            textAlign: 'center'
          }}
        >
          <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '0.5rem' }}>
            DEMONSTRATION AUTHENTICATION ONLY
          </span>
          <button
            type="button"
            onClick={fillDemoCredentials}
            style={{
              background: 'none',
              border: 'none',
              color: '#4f46e5',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Autofill Demo Credentials
          </button>
          <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>
            Email: <code>admin@example.com</code> | Pass: <code>demo123</code>
          </div>
        </div>
      </div>
    </div>
  );
};
