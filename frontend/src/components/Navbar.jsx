import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(13,13,13,0.95)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid #2a2a2a',
    padding: '0 32px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: '64px'
  },
  logo: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '20px',
    display: 'flex', alignItems: 'center', gap: '8px'
  },
  dot: {
    width: '8px', height: '8px', borderRadius: '50%',
    background: '#e8ff47', display: 'inline-block'
  },
  links: { display: 'flex', alignItems: 'center', gap: '8px' },
  link: {
    padding: '6px 14px', borderRadius: '6px',
    fontSize: '14px', color: '#888',
    transition: 'all 0.2s', fontWeight: 500
  },
  linkActive: {
    padding: '6px 14px', borderRadius: '6px',
    fontSize: '14px', color: '#f0f0f0',
    background: '#1f1f1f', fontWeight: 500
  },
  cartBtn: {
    position: 'relative', padding: '8px 16px',
    background: '#e8ff47', color: '#0d0d0d',
    border: 'none', borderRadius: '6px',
    fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '14px',
    display: 'flex', alignItems: 'center', gap: '6px', transition: 'opacity 0.2s'
  },
  badge: {
    position: 'absolute', top: '-6px', right: '-6px',
    background: '#ff6b35', color: '#fff',
    width: '18px', height: '18px', borderRadius: '50%',
    fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700
  },
  logoutBtn: {
    padding: '6px 14px', borderRadius: '6px', fontSize: '14px',
    background: 'transparent', border: '1px solid #2a2a2a', color: '#888',
    transition: 'all 0.2s', cursor: 'pointer'
  },
  userInfo: { fontSize: '13px', color: '#888' }
};

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>
        <span style={styles.dot}></span>
        SHOPIFY<span style={{ color: '#e8ff47' }}>MINI</span>
      </div>

      <div style={styles.links}>
        {isAdmin ? (
          <>
            <Link to="/admin"          style={isActive('/admin') ? styles.linkActive : styles.link}>Dashboard</Link>
            <Link to="/admin/products" style={isActive('/admin/products') ? styles.linkActive : styles.link}>Products</Link>
            <Link to="/admin/orders"   style={isActive('/admin/orders') ? styles.linkActive : styles.link}>Orders</Link>
          </>
        ) : (
          <>
            <Link to="/shop"   style={isActive('/shop') ? styles.linkActive : styles.link}>Shop</Link>
            <Link to="/orders" style={isActive('/orders') ? styles.linkActive : styles.link}>My Orders</Link>
            <Link to="/cart"   style={styles.cartBtn}>
              🛒 Cart
              {totalItems > 0 && <span style={styles.badge}>{totalItems}</span>}
            </Link>
          </>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={styles.userInfo}>{user?.name} · <span style={{ color: '#e8ff47' }}>{user?.role}</span></span>
        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
