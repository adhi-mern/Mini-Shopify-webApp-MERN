import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const modalBg = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 };
const modalBox = { background: '#161616', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '480px' };
const inputStyle = { background: '#1f1f1f', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '6px', padding: '10px 14px', width: '100%', fontSize: '14px', outline: 'none' };
const labelStyle = { display: 'block', fontSize: '13px', color: '#888', marginBottom: '6px' };
const btnPrimary = { padding: '10px 20px', background: '#e8ff47', color: '#0d0d0d', border: 'none', borderRadius: '8px', fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '14px', cursor: 'pointer' };
const btnDanger  = { padding: '6px 14px', background: '#2a0000', color: '#f87171', border: '1px solid #3a1010', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' };
const btnEdit    = { padding: '6px 14px', background: '#1f1f1f', color: '#f0f0f0', border: '1px solid #2a2a2a', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', marginRight: '8px' };

const EMPTY = { name: '', price: '', stock: '', category: '', description: '', image: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [loading, setLoading]   = useState(false);
  const [page, setPage]         = useState(1);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get(`/products?search=${search}&page=${page}&limit=10`);
      setProducts(data.products);
      setTotal(data.total);
    } catch { toast.error('Failed to load products'); }
  };

  useEffect(() => { fetchProducts(); }, [search, page]);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setShowModal(true); };
  const openEdit   = (p) => { setForm({ name: p.name, price: p.price, stock: p.stock, category: p.category, description: p.description || '', image: p.image || '' }); setEditing(p._id); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/products/${editing}`, form);
        toast.success('Product updated');
      } else {
        await api.post('/products', form);
        toast.success('Product created');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '28px' }}>Products</h1>
          <p style={{ color: '#888', fontSize: '14px' }}>{total} products total</p>
        </div>
        <button style={btnPrimary} onClick={openCreate}>+ Add Product</button>
      </div>

      <input placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
        style={{ ...inputStyle, marginBottom: '20px', maxWidth: '340px' }} />

      <div style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #2a2a2a' }}>
              {['Name', 'Category', 'Price', 'Stock', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p._id} style={{ borderBottom: '1px solid #1f1f1f' }}>
                <td style={{ padding: '14px 16px', fontSize: '14px' }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>{p.description?.slice(0, 40)}...</div>
                </td>
                <td style={{ padding: '14px 16px', fontSize: '14px', color: '#888' }}>{p.category}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px', color: '#e8ff47', fontWeight: 600 }}>${p.price}</td>
                <td style={{ padding: '14px 16px', fontSize: '14px' }}>
                  <span style={{ color: p.stock === 0 ? '#f87171' : p.stock <= 5 ? '#fbbf24' : '#4ade80', fontWeight: 600 }}>
                    {p.stock === 0 ? 'Out of stock' : p.stock}
                  </span>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <button style={btnEdit} onClick={() => openEdit(p)}>Edit</button>
                  <button style={btnDanger} onClick={() => handleDelete(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p style={{ textAlign: 'center', padding: '40px', color: '#888' }}>No products found</p>}
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
        {page > 1 && <button style={btnEdit} onClick={() => setPage(p => p - 1)}>← Prev</button>}
        {products.length === 10 && <button style={btnEdit} onClick={() => setPage(p => p + 1)}>Next →</button>}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={modalBg} onClick={() => setShowModal(false)}>
          <div style={modalBox} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', marginBottom: '24px' }}>{editing ? 'Edit Product' : 'New Product'}</h2>
            <form onSubmit={handleSubmit}>
              {[
                { label: 'Product Name', key: 'name', placeholder: 'e.g. Running Shoes', required: true },
                { label: 'Category', key: 'category', placeholder: 'e.g. Footwear', required: true },
                { label: 'Price ($)', key: 'price', placeholder: '29.99', type: 'number', required: true },
                { label: 'Stock', key: 'stock', placeholder: '100', type: 'number', required: true },
                { label: 'Image URL', key: 'image', placeholder: 'https://...' },
              ].map(({ label, key, placeholder, type = 'text', required }) => (
                <div key={key} style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>{label}</label>
                  <input type={type} placeholder={placeholder} required={required} value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })} style={inputStyle} />
                </div>
              ))}
              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Description</label>
                <textarea rows={3} placeholder="Product description..." value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ ...inputStyle, resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)}
                  style={{ ...btnEdit, flex: 1, textAlign: 'center' }}>Cancel</button>
                <button type="submit" style={{ ...btnPrimary, flex: 1 }} disabled={loading}>
                  {loading ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
