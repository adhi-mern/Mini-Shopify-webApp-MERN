import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, totalPrice, updateItem, removeItem, clearCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return <Layout><p style={{ color: '#888', textAlign: 'center', padding: '80px' }}>Loading cart...</p></Layout>;

  const items = cart?.items || [];

  return (
    <Layout>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '28px', marginBottom: '28px' }}>
        Shopping Cart <span style={{ color: '#888', fontWeight: 400, fontSize: '18px' }}>({items.length} items)</span>
      </h1>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', background: '#161616', borderRadius: '16px', border: '1px solid #2a2a2a' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🛒</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', marginBottom: '8px' }}>Your cart is empty</h2>
          <p style={{ color: '#888', marginBottom: '24px' }}>Discover products and add them to your cart</p>
          <button onClick={() => navigate('/shop')} style={{ padding: '12px 28px', background: '#e8ff47', color: '#0d0d0d', border: 'none', borderRadius: '8px', fontFamily: 'Syne,sans-serif', fontWeight: 700, cursor: 'pointer' }}>
            Browse Shop
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
          {/* Items */}
          <div style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
            {items.map((item, i) => (
              <div key={item.product?._id || i} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', borderBottom: i < items.length - 1 ? '1px solid #2a2a2a' : 'none' }}>
                {/* Product Image */}
                <div style={{ width: '70px', height: '70px', background: '#1f1f1f', borderRadius: '8px', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.product?.image ? <img src={item.product.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '28px' }}>📦</span>}
                </div>

                {/* Details */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, marginBottom: '2px' }}>{item.product?.name}</div>
                  <div style={{ color: '#888', fontSize: '13px' }}>{item.product?.category}</div>
                  <div style={{ color: '#e8ff47', fontWeight: 600, marginTop: '4px' }}>${item.product?.price}</div>
                </div>

                {/* Quantity */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => updateItem(item.product._id, item.quantity - 1)}
                    style={{ width: '32px', height: '32px', background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '6px', cursor: 'pointer', fontSize: '16px' }}>−</button>
                  <span style={{ width: '32px', textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                  <button onClick={() => updateItem(item.product._id, item.quantity + 1)}
                    style={{ width: '32px', height: '32px', background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '6px', cursor: 'pointer', fontSize: '16px' }}>+</button>
                </div>

                {/* Subtotal */}
                <div style={{ width: '80px', textAlign: 'right', fontFamily: 'Syne,sans-serif', fontWeight: 700 }}>
                  ${(item.product?.price * item.quantity).toFixed(2)}
                </div>

                {/* Remove */}
                <button onClick={() => { removeItem(item.product._id); toast.success('Removed'); }}
                  style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '18px', padding: '4px' }}>✕</button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '24px', position: 'sticky', top: '80px' }}>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '18px', marginBottom: '20px' }}>Order Summary</h3>
            {items.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
                <span style={{ color: '#888' }}>{item.product?.name} × {item.quantity}</span>
                <span>${(item.product?.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #2a2a2a', marginTop: '16px', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '20px' }}>
              <span>Total</span>
              <span style={{ color: '#e8ff47' }}>${totalPrice.toFixed(2)}</span>
            </div>

            <button onClick={() => navigate('/checkout')}
              style={{ width: '100%', marginTop: '20px', padding: '14px', background: '#e8ff47', color: '#0d0d0d', border: 'none', borderRadius: '8px', fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '15px', cursor: 'pointer' }}>
              Proceed to Checkout →
            </button>
            <button onClick={() => { clearCart(); toast.success('Cart cleared'); }}
              style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'transparent', color: '#888', border: '1px solid #2a2a2a', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>
              Clear Cart
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
