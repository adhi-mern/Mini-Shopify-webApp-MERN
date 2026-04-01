import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const statusColors = {
  pending:   { bg: '#2a2000', color: '#fbbf24' },
  confirmed: { bg: '#001a2a', color: '#60a5fa' },
  shipped:   { bg: '#1a002a', color: '#c084fc' },
  delivered: { bg: '#002a0a', color: '#4ade80' },
  cancelled: { bg: '#2a0000', color: '#f87171' }
};

export default function OrderHistory() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/orders')
      .then(r => setOrders(r.data.orders))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><p style={{ color: '#888', textAlign: 'center', padding: '80px' }}>Loading orders...</p></Layout>;

  return (
    <Layout>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '28px', marginBottom: '8px' }}>My Orders</h1>
      <p style={{ color: '#888', marginBottom: '28px' }}>{orders.length} orders total</p>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', background: '#161616', borderRadius: '16px', border: '1px solid #2a2a2a' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📦</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', marginBottom: '8px' }}>No orders yet</h2>
          <p style={{ color: '#888' }}>Place your first order from the shop!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {orders.map(order => {
            const sc = statusColors[order.status] || { bg: '#1f1f1f', color: '#888' };
            return (
              <div key={order._id} style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', cursor: 'pointer' }}
                  onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                  <div style={{ display: 'flex', gap: '24px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#888', marginBottom: '2px' }}>ORDER</div>
                      <div style={{ fontSize: '14px', fontFamily: 'monospace' }}>#{order._id.slice(-8).toUpperCase()}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#888', marginBottom: '2px' }}>DATE</div>
                      <div style={{ fontSize: '14px' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#888', marginBottom: '2px' }}>ITEMS</div>
                      <div style={{ fontSize: '14px' }}>{order.items?.length} item(s)</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ fontSize: '20px', fontFamily: 'Syne,sans-serif', fontWeight: 800, color: '#e8ff47' }}>
                      ${order.totalPrice?.toFixed(2)}
                    </div>
                    <span style={{ background: sc.bg, color: sc.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, textTransform: 'capitalize' }}>
                      {order.status}
                    </span>
                    <span style={{ color: '#888' }}>{expanded === order._id ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Expanded */}
                {expanded === order._id && (
                  <div style={{ borderTop: '1px solid #2a2a2a', padding: '20px' }}>
                    <h4 style={{ fontSize: '13px', color: '#888', marginBottom: '12px' }}>ITEMS</h4>
                    {order.items?.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '8px 0', borderBottom: '1px solid #1f1f1f' }}>
                        <div>
                          <span style={{ fontWeight: 500 }}>{item.name}</span>
                          <span style={{ color: '#888', marginLeft: '8px' }}>× {item.quantity}</span>
                        </div>
                        <span style={{ color: '#e8ff47', fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}

                    {order.shippingAddress && (
                      <div style={{ marginTop: '16px' }}>
                        <h4 style={{ fontSize: '13px', color: '#888', marginBottom: '8px' }}>SHIPPING TO</h4>
                        <div style={{ fontSize: '14px', color: '#ccc', lineHeight: '1.8' }}>
                          {order.shippingAddress.street}, {order.shippingAddress.city},&nbsp;
                          {order.shippingAddress.state} {order.shippingAddress.zip}, {order.shippingAddress.country}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
