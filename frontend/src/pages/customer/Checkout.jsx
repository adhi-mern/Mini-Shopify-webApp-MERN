import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const labelStyle = { display: 'block', fontSize: '13px', color: '#888', marginBottom: '6px' };
const fieldStyle = { marginBottom: '16px' };
const inputStyle = { background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '6px', padding: '10px 14px', width: '100%', fontSize: '14px', outline: 'none' };

// Load Razorpay script dynamically
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src   = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Checkout() {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [loading, setLoading]   = useState(false);
  const [address, setAddress]   = useState({ street: '', city: '', state: '', zip: '', country: 'India' });
  const [payMode, setPayMode]   = useState('cod'); // 'cod' | 'razorpay'

  const items = cart?.items || [];

  // ── Place order (Cash on Delivery) ──────────────────────────────────────
  const placeCodOrder = async () => {
    const orderItems = items.map(i => ({ product: i.product._id, quantity: i.quantity }));
    const { data }   = await api.post('/orders', { items: orderItems, shippingAddress: address });
    await clearCart();
    toast.success('Order placed! 🎉');
    navigate('/orders');
  };

  // ── Place order + Razorpay payment ──────────────────────────────────────
  const placeRazorpayOrder = async () => {
    // 1. Create order in our DB first (status: pending, unpaid)
    const orderItems = items.map(i => ({ product: i.product._id, quantity: i.quantity }));
    const { data: orderData } = await api.post('/orders', { items: orderItems, shippingAddress: address });
    const dbOrder = orderData.order;

    // 2. Create Razorpay order
    const { data: rzpData } = await api.post('/payment/create-order', {
      amount:  totalPrice,
      orderId: dbOrder._id
    });

    // 3. Load Razorpay checkout
    const loaded = await loadRazorpay();
    if (!loaded) {
      toast.error('Failed to load Razorpay. Check your internet connection.');
      return;
    }

    const options = {
      key:         rzpData.keyId,
      amount:      rzpData.amount,
      currency:    rzpData.currency,
      name:        'ShopifyMini',
      description: `Order #${dbOrder._id.slice(-8).toUpperCase()}`,
      order_id:    rzpData.razorpayOrderId,
      prefill: {
        name:  user?.name,
        email: user?.email
      },
      theme: { color: '#e8ff47' },

      handler: async (response) => {
        try {
          // 4. Verify payment on backend
          await api.post('/payment/verify', {
            razorpay_order_id:   response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature:  response.razorpay_signature,
            orderId:             dbOrder._id
          });
          await clearCart();
          toast.success('Payment successful! Order confirmed 🎉');
          navigate('/orders');
        } catch {
          toast.error('Payment verification failed. Contact support.');
        }
      },

      modal: {
        ondismiss: () => {
          toast('Payment cancelled. Your order is saved as pending.', { icon: 'ℹ️' });
          navigate('/orders');
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  // ── Submit handler ───────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error('Cart is empty');
    setLoading(true);
    try {
      if (payMode === 'cod') await placeCodOrder();
      else                    await placeRazorpayOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '28px', marginBottom: '28px' }}>Checkout</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' }}>

        {/* Left — Shipping + Payment */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Shipping Form */}
          <div style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '28px' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '18px', marginBottom: '24px' }}>Shipping Address</h3>
            <form id="checkout-form" onSubmit={handleSubmit}>
              <div style={fieldStyle}>
                <label style={labelStyle}>Street Address</label>
                <input required placeholder="123 MG Road" value={address.street}
                  onChange={e => setAddress({ ...address, street: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>City</label>
                  <input required placeholder="Kochi" value={address.city}
                    onChange={e => setAddress({ ...address, city: e.target.value })} style={inputStyle} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>State</label>
                  <input required placeholder="Kerala" value={address.state}
                    onChange={e => setAddress({ ...address, state: e.target.value })} style={inputStyle} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>PIN Code</label>
                  <input required placeholder="682001" value={address.zip}
                    onChange={e => setAddress({ ...address, zip: e.target.value })} style={inputStyle} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Country</label>
                  <input required placeholder="India" value={address.country}
                    onChange={e => setAddress({ ...address, country: e.target.value })} style={inputStyle} />
                </div>
              </div>
            </form>
          </div>

          {/* Payment Method */}
          <div style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '28px' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '18px', marginBottom: '20px' }}>Payment Method</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

              {/* COD Option */}
              <div onClick={() => setPayMode('cod')}
                style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', borderRadius: '10px', border: `2px solid ${payMode === 'cod' ? '#e8ff47' : '#2a2a2a'}`, background: payMode === 'cod' ? '#1a1d00' : '#1a1a1a', cursor: 'pointer', transition: 'all 0.15s' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: `2px solid ${payMode === 'cod' ? '#e8ff47' : '#444'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {payMode === 'cod' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#e8ff47' }} />}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px' }}>💵 Cash on Delivery</div>
                  <div style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>Pay when your order arrives</div>
                </div>
              </div>

              {/* Razorpay Option */}
              <div onClick={() => setPayMode('razorpay')}
                style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', borderRadius: '10px', border: `2px solid ${payMode === 'razorpay' ? '#e8ff47' : '#2a2a2a'}`, background: payMode === 'razorpay' ? '#1a1d00' : '#1a1a1a', cursor: 'pointer', transition: 'all 0.15s' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: `2px solid ${payMode === 'razorpay' ? '#e8ff47' : '#444'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {payMode === 'razorpay' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#e8ff47' }} />}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px' }}>🔵 Razorpay</div>
                  <div style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>UPI · Cards · Net Banking · Wallets</div>
                </div>
              </div>

            </div>

            {payMode === 'razorpay' && (
              <div style={{ marginTop: '16px', padding: '12px 16px', background: '#0d1a00', borderRadius: '8px', border: '1px solid #2a3a00', fontSize: '13px', color: '#888', lineHeight: '1.8' }}>
                <strong style={{ color: '#e8ff47' }}>Test Mode Cards:</strong><br />
                UPI: <code style={{ color: '#4ade80' }}>success@razorpay</code><br />
                Card: <code style={{ color: '#4ade80' }}>4111 1111 1111 1111</code> — any future date, any CVV
              </div>
            )}
          </div>
        </div>

        {/* Right — Order Summary */}
        <div style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '24px', position: 'sticky', top: '80px' }}>
          <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '18px', marginBottom: '20px' }}>Order Summary</h3>

          {items.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '10px' }}>
              <div>
                <div style={{ fontWeight: 500 }}>{item.product?.name}</div>
                <div style={{ color: '#888', fontSize: '12px' }}>Qty: {item.quantity}</div>
              </div>
              <span style={{ color: '#e8ff47', fontWeight: 600 }}>₹{(item.product?.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}

          <div style={{ borderTop: '1px solid #2a2a2a', marginTop: '16px', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#888' }}>
              <span>Subtotal</span><span>₹{totalPrice.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#888' }}>
              <span>Shipping</span><span style={{ color: '#4ade80' }}>Free</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '22px', marginTop: '12px' }}>
              <span>Total</span>
              <span style={{ color: '#e8ff47' }}>₹{totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button form="checkout-form" type="submit" disabled={loading || items.length === 0}
            style={{ width: '100%', marginTop: '20px', padding: '14px', background: loading ? '#2a2a00' : '#e8ff47', color: '#0d0d0d', border: 'none', borderRadius: '8px', fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '15px', cursor: loading ? 'not-allowed' : 'pointer', transition: 'opacity 0.2s' }}>
            {loading ? 'Processing...' : payMode === 'razorpay' ? '🔵 Pay with Razorpay →' : '📦 Place Order →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: '#555', marginTop: '12px' }}>
            {payMode === 'razorpay' ? 'Secured by Razorpay' : 'Pay when your order arrives'}
          </p>
        </div>
      </div>
    </Layout>
  );
}