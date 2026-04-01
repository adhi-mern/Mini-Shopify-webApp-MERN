import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function Shop() {
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch]         = useState('');
  const [category, setCategory]     = useState('');
  const [minPrice, setMinPrice]     = useState('');
  const [maxPrice, setMaxPrice]     = useState('');
  const [loading, setLoading]       = useState(true);
  const [addingId, setAddingId]     = useState(null);
  const [page, setPage]             = useState(1);
  const [total, setTotal]           = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(r.data.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get(`/products?search=${search}&category=${category}&minPrice=${minPrice}&maxPrice=${maxPrice}&page=${page}&limit=12`)
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  }, [search, category, minPrice, maxPrice, page]);

  const handleAdd = async (productId) => {
    setAddingId(productId);
    try {
      await addToCart(productId, 1);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding to cart');
    } finally {
      setAddingId(null);
    }
  };

  const filterBtn = (active) => ({
    padding: '7px 16px', borderRadius: '20px', border: '1px solid',
    fontSize: '13px', cursor: 'pointer', fontWeight: 500, transition: 'all 0.15s',
    background: active ? '#e8ff47' : 'transparent',
    color: active ? '#0d0d0d' : '#888',
    borderColor: active ? '#e8ff47' : '#2a2a2a'
  });

  return (
    <Layout>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '32px', marginBottom: '4px' }}>Shop</h1>
        <p style={{ color: '#888' }}>{total} products available</p>
      </div>

      {/* Search + Price Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input placeholder="🔍  Search products..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{ background: '#161616', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '8px', padding: '10px 16px', fontSize: '14px', outline: 'none', width: '240px' }} />
        <input placeholder="Min $" type="number" value={minPrice}
          onChange={e => { setMinPrice(e.target.value); setPage(1); }}
          style={{ background: '#161616', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '8px', padding: '10px 12px', fontSize: '14px', outline: 'none', width: '90px' }} />
        <input placeholder="Max $" type="number" value={maxPrice}
          onChange={e => { setMaxPrice(e.target.value); setPage(1); }}
          style={{ background: '#161616', border: '1px solid #2a2a2a', color: '#f0f0f0', borderRadius: '8px', padding: '10px 12px', fontSize: '14px', outline: 'none', width: '90px' }} />
        {(search || minPrice || maxPrice || category) && (
          <button onClick={() => { setSearch(''); setMinPrice(''); setMaxPrice(''); setCategory(''); setPage(1); }}
            style={{ padding: '8px 14px', background: 'transparent', border: '1px solid #2a2a2a', color: '#f87171', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <button style={filterBtn(!category)} onClick={() => { setCategory(''); setPage(1); }}>All</button>
        {categories.map(c => (
          <button key={c} style={filterBtn(category === c)} onClick={() => { setCategory(c); setPage(1); }}>{c}</button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: '20px' }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', height: '300px', opacity: 0.5 }} />
          ))}
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: '20px' }}>
            {products.map(p => (
              <div key={p._id}
                style={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', overflow: 'hidden', transition: 'transform 0.15s, border-color 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#404040'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.transform = 'none'; }}>

                <div style={{ height: '170px', background: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                  {p.stock <= 5 && p.stock > 0 && (
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#2a2000', color: '#fbbf24', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
                      LOW STOCK
                    </div>
                  )}
                  {p.stock === 0 && (
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#2a0000', color: '#f87171', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px' }}>
                      SOLD OUT
                    </div>
                  )}
                  {p.image
                    ? <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                    : <span style={{ fontSize: '52px' }}>📦</span>
                  }
                </div>

                <div style={{ padding: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{p.category}</div>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '15px', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '12px', height: '32px', overflow: 'hidden', lineHeight: '1.6' }}>{p.description}</div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '18px', color: '#e8ff47' }}>${p.price}</div>
                    <button onClick={() => handleAdd(p._id)} disabled={p.stock === 0 || addingId === p._id}
                      style={{ padding: '7px 14px', borderRadius: '7px', border: 'none', cursor: p.stock === 0 ? 'not-allowed' : 'pointer', background: p.stock === 0 ? '#1f1f1f' : '#e8ff47', color: p.stock === 0 ? '#444' : '#0d0d0d', fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '12px' }}>
                      {addingId === p._id ? '...' : p.stock === 0 ? 'Sold Out' : '+ Add'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px', color: '#888' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
                <p>No products match your search.</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '32px' }}>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              style={{ padding: '8px 20px', background: '#161616', border: '1px solid #2a2a2a', color: page === 1 ? '#444' : '#f0f0f0', borderRadius: '8px', cursor: page === 1 ? 'not-allowed' : 'pointer' }}>
              ← Prev
            </button>
            <span style={{ color: '#888', fontSize: '14px' }}>Page {page}</span>
            <button disabled={products.length < 12} onClick={() => setPage(p => p + 1)}
              style={{ padding: '8px 20px', background: '#161616', border: '1px solid #2a2a2a', color: products.length < 12 ? '#444' : '#f0f0f0', borderRadius: '8px', cursor: products.length < 12 ? 'not-allowed' : 'pointer' }}>
              Next →
            </button>
          </div>
        </>
      )}
    </Layout>
  );
}
