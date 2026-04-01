import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Layout from '../../components/Layout';
import api from '../../utils/api';

const card = {
  background: '#161616', border: '1px solid #2a2a2a',
  borderRadius: '12px', padding: '24px'
};
const statCard = (accent) => ({
  ...card, borderTop: `3px solid ${accent}`
});

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><p style={{ color: '#888', textAlign: 'center', marginTop: '80px' }}>Loading dashboard...</p></Layout>;
  if (!stats) return <Layout><p style={{ color: '#f87171' }}>Failed to load dashboard.</p></Layout>;

  const statusMap = {};
  stats.ordersByStatus?.forEach(s => { statusMap[s._id] = s.count; });

  return (
    <Layout>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '28px', marginBottom: '8px' }}>Dashboard</h1>
      <p style={{ color: '#888', marginBottom: '32px' }}>Overview of your store performance</p>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: '16px', marginBottom: '32px' }}>
        {[
          { label: 'Total Revenue', value: `$${stats.totalSales?.toFixed(2)}`, accent: '#e8ff47' },
          { label: 'Total Orders', value: stats.totalOrders, accent: '#60a5fa' },
          { label: 'Products', value: stats.totalProducts, accent: '#c084fc' },
          { label: 'Customers', value: stats.totalCustomers, accent: '#4ade80' }
        ].map(({ label, value, accent }) => (
          <div key={label} style={statCard(accent)}>
            <div style={{ fontSize: '13px', color: '#888', marginBottom: '8px' }}>{label}</div>
            <div style={{ fontSize: '28px', fontFamily: 'Syne,sans-serif', fontWeight: 800, color: accent }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
        <div style={card}>
          <h3 style={{ fontSize: '16px', marginBottom: '20px' }}>Daily Sales (7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={stats.dailySales}>
              <XAxis dataKey="_id" stroke="#444" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis stroke="#444" tick={{ fill: '#888', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#f0f0f0' }} />
              <Line type="monotone" dataKey="sales" stroke="#e8ff47" strokeWidth={2} dot={{ fill: '#e8ff47', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={card}>
          <h3 style={{ fontSize: '16px', marginBottom: '20px' }}>Orders by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.ordersByStatus?.map(s => ({ name: s._id, count: s.count }))}>
              <XAxis dataKey="name" stroke="#444" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis stroke="#444" tick={{ fill: '#888', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#f0f0f0' }} />
              <Bar dataKey="count" fill="#60a5fa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Low Stock */}
        <div style={card}>
          <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#f87171' }}>⚠ Low Stock Alerts</h3>
          {stats.lowStockProducts?.length === 0
            ? <p style={{ color: '#888', fontSize: '14px' }}>All products have healthy stock.</p>
            : stats.lowStockProducts?.map(p => (
              <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #2a2a2a', fontSize: '14px' }}>
                <span>{p.name}</span>
                <span style={{ color: p.stock === 0 ? '#f87171' : '#fbbf24', fontWeight: 600 }}>
                  {p.stock === 0 ? 'OUT OF STOCK' : `${p.stock} left`}
                </span>
              </div>
            ))
          }
        </div>

        {/* Top Products */}
        <div style={card}>
          <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>🏆 Top Products</h3>
          {stats.topProducts?.map((p, i) => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #2a2a2a', fontSize: '14px' }}>
              <span style={{ color: '#888' }}>#{i + 1} {p.name}</span>
              <span style={{ color: '#e8ff47', fontWeight: 600 }}>{p.totalSold} sold</span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
