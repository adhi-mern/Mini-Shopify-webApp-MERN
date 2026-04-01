import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const s = {
  page: {
    minHeight: '100vh', background: '#0d0d0d',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  box: {
    background: '#161616', border: '1px solid #2a2a2a',
    borderRadius: '16px', padding: '48px', width: '100%', maxWidth: '420px'
  },
  logo: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '24px',
    marginBottom: '8px', color: '#f0f0f0'
  },
  sub: { color: '#888', fontSize: '14px', marginBottom: '36px' },
  label: { display: 'block', fontSize: '13px', color: '#888', marginBottom: '6px', fontWeight: 500 },
  field: { marginBottom: '20px' },
  btn: {
    width: '100%', padding: '12px', background: '#e8ff47', color: '#0d0d0d',
    border: 'none', borderRadius: '8px', fontFamily: 'Syne, sans-serif',
    fontWeight: 700, fontSize: '15px', cursor: 'pointer', marginTop: '8px'
  },
  footer: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#888' },
  linkText: { color: '#e8ff47', fontWeight: 600 },
  hint: {
    marginTop: '24px', padding: '14px', background: '#1f1f1f',
    borderRadius: '8px', fontSize: '12px', color: '#666',
    border: '1px solid #2a2a2a', lineHeight: '1.8'
  }
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/shop');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@demo.com', password: 'admin123' });
    else setForm({ email: 'customer@demo.com', password: 'customer123' });
  };

  return (
    <div style={s.page}>
      <div style={s.box}>
        <div style={s.logo}>⬡ ShopifyMini</div>
        <p style={s.sub}>Sign in to your account</p>

        <form onSubmit={handleSubmit}>
          <div style={s.field}>
            <label style={s.label}>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button style={s.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div style={s.footer}>
          No account? <Link to="/register" style={s.linkText}>Register</Link>
        </div>

        <div style={s.hint}>
          <strong style={{ color: '#888' }}>Demo Accounts</strong><br />
          <span style={{ cursor: 'pointer', color: '#e8ff47' }} onClick={() => fillDemo('admin')}>
            👑 Admin: admin@demo.com / admin123
          </span><br />
          <span style={{ cursor: 'pointer', color: '#60a5fa' }} onClick={() => fillDemo('customer')}>
            🛒 Customer: customer@demo.com / customer123
          </span>
        </div>
      </div>
    </div>
  );
}
