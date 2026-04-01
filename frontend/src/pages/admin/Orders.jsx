import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const badgeStyle = (status) => {
  const colors = {
    pending: { bg: '#2a2000', color: '#fbbf24' },
    confirmed: { bg: '#001a2a', color: '#60a5fa' },
    shipped: { bg: '#1a002a', color: '#c084fc' },
    delivered: { bg: '#002a0a', color: '#4ade80' },
    cancelled: { bg: '#2a0000', color: '#f87171' }
  };
  const c = colors[status] || { bg: '#1f1f1f', color: '#888' };
  return { background: c.bg, color: c.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, textTransform: 'capitalize' };
};

export default function AdminOrders() {
  const [orders, setOrders]       = useState([]);
  const [total, setTotal]         = useState(0);
  const [filter, setFilter]       = useState('');
  const [expanded, setExpanded]   = useState(null);
  const [page, setPage]           = useState(1);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get(`/orders?status=${filter}&page=${page}&limit=10`);
      setOrders(data.orders);
      setTotal(data.total);
    } catch { toast.error('Failed to load orders'); }
  };

  useEffect(() => { fetchOrders(); }, [filter, page]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '28px' }}>Orders</h1>
          <p style={{ color: '#888', fontSize: '14px' }}>{total} total orders</p>
        </div>
        <select value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}
          style={{ background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', padding: '8px 14px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', width: 'auto' }}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {orders.map(order => (
          <div key={order._id} style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
            {/* Order Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', cursor: 'pointer' }}
              onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#888' }}>Order ID</div>
                  <div style={{ fontSize: '14px', fontFamily: 'monospace' }}>#{order._id.slice(-8).toUpperCase()}</div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#888' }}>Customer</div>
                  <div style={{ fontSize: '14px' }}>{order.customer?.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#888' }}>Date</div>
                  <div style={{ fontSize: '14px' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ fontSize: '18px', fontFamily: 'Syne,sans-serif', fontWeight: 800, color: '#e8ff47' }}>
                  ${order.totalPrice?.toFixed(2)}
                </div>
                <span style={badgeStyle(order.status)}>{order.status}</span>
                <span style={{ color: '#888', fontSize: '18px' }}>{expanded === order._id ? '▲' : '▼'}</span>
              </div>
            </div>

            {/* Expanded Details */}
            {expanded === order._id && (
              <div style={{ borderTop: '1px solid #2a2a2a', padding: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                  {/* Items */}
                  <div>
                    <h4 style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>ITEMS</h4>
                    {order.items?.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1f1f1f', fontSize: '14px' }}>
                        <span>{item.name} × {item.quantity}</span>
                        <span style={{ color: '#888' }}>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Shipping */}
                  <div>
                    <h4 style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>SHIPPING ADDRESS</h4>
                    {order.shippingAddress ? (
                      <div style={{ fontSize: '14px', lineHeight: '1.8', color: '#ccc' }}>
                        {order.shippingAddress.street}<br />
                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}<br />
                        {order.shippingAddress.country}
                      </div>
                    ) : <span style={{ color: '#888', fontSize: '14px' }}>No address provided</span>}
                  </div>
                </div>

                {/* Status Update */}
                <div>
                  <h4 style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>UPDATE STATUS</h4>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {STATUSES.map(s => (
                      <button key={s} onClick={() => updateStatus(order._id, s)}
                        style={{
                          padding: '6px 14px', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: 500,
                          border: order.status === s ? '2px solid #e8ff47' : '1px solid #2a2a2a',
                          background: order.status === s ? '#1a1d00' : '#1f1f1f',
                          color: order.status === s ? '#e8ff47' : '#888',
                          textTransform: 'capitalize'
                        }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {orders.length === 0 && <p style={{ textAlign: 'center', padding: '60px', color: '#888' }}>No orders found</p>}
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
        {page > 1 && <button onClick={() => setPage(p => p - 1)} style={{ padding: '8px 16px', background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '6px', cursor: 'pointer' }}>← Prev</button>}
        {orders.length === 10 && <button onClick={() => setPage(p => p + 1)} style={{ padding: '8px 16px', background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '6px', cursor: 'pointer' }}>Next →</button>}
      </div>
    </Layout>
  );
}
