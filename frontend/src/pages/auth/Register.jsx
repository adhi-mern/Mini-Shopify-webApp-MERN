import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const s = {
  page: { minHeight: '100vh', background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  box: { background: '#161616', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '48px', width: '100%', maxWidth: '420px' },
  logo: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '24px', marginBottom: '8px' },
  sub: { color: '#888', fontSize: '14px', marginBottom: '36px' },
  label: { display: 'block', fontSize: '13px', color: '#888', marginBottom: '6px', fontWeight: 500 },
  field: { marginBottom: '20px' },
  btn: { width: '100%', padding: '12px', background: '#e8ff47', color: '#0d0d0d', border: 'none', borderRadius: '8px', fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '15px', cursor: 'pointer', marginTop: '8px' },
  footer: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#888' },
  linkText: { color: '#e8ff47', fontWeight: 600 }
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created!');
      navigate('/shop');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.box}>
        <div style={s.logo}>⬡ ShopifyMini</div>
        <p style={s.sub}>Create your account</p>
        <form onSubmit={handleSubmit}>
          <div style={s.field}>
            <label style={s.label}>Full Name</label>
            <input placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div style={s.field}>
            <label style={s.label}>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input type="password" placeholder="min. 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button style={s.btn} type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Account →'}</button>
        </form>
        <div style={s.footer}>Already have an account? <Link to="/login" style={s.linkText}>Sign in</Link></div>
      </div>
    </div>
  );
}
