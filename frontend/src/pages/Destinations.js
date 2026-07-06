import { useEffect, useState } from 'react';
import { tourismAPI } from '../api';

const CATEGORIES = ['All', 'Beach', 'Heritage', 'Nature', 'City', 'Entertainment'];
const fmt = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(0)}K` : String(n);

export default function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [countries,    setCountries]    = useState([]);
  const [search,       setSearch]       = useState('');
  const [category,     setCategory]     = useState('All');
  const [country,      setCountry]      = useState('');
  const [year,         setYear]         = useState('');
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    Promise.all([tourismAPI.getDestinations({ limit: 200 }), tourismAPI.getCountries()])
      .then(([d, c]) => {
        setDestinations(Array.isArray(d.data) ? d.data : []);
        setCountries(Array.isArray(c.data) ? c.data : []);
      })
      .catch((err) => console.error('Destinations fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = destinations.filter((d) => {
    const q = search.toLowerCase();
    return (
      (category === 'All' || d.category === category) &&
      (!country || d.country === country) &&
      (!year    || String(d.year) === year) &&
      (!search  || d.destination.toLowerCase().includes(q) || d.country.toLowerCase().includes(q) || d.city?.toLowerCase().includes(q))
    );
  });

  const years = [...new Set(destinations.map((d) => d.year))].sort();

  return (
    <div style={s.page}>
      <section style={{ background: 'linear-gradient(135deg,rgba(10,15,30,1) 0%,rgba(26,34,53,1) 100%)', padding: '80px 0 40px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-label">Dataset · {filtered.length} Records</div>
          <h1 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }} className="display-font">Destinations Directory</h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', maxWidth: 560 }}>Browse, search, and filter all tourism destinations from the national dataset</p>
        </div>
      </section>

      <div style={s.container}>
        {/* Filters */}
        <div className="glass-card" style={s.filterCard}>
          <input
            className="input-dark"
            placeholder="Search destination, city, or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: 260 }}
          />
          <select className="input-dark" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
          </select>
          <select className="input-dark" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">All Countries</option>
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input-dark" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All Years</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <span style={s.count}>{filtered.length} record{filtered.length !== 1 ? 's' : ''} found</span>
          {(search || category !== 'All' || country || year) && (
            <button className="btn btn-ghost" onClick={() => { setSearch(''); setCategory('All'); setCountry(''); setYear(''); }}>
              Clear Filters
            </button>
          )}
        </div>

        {/* Table */}
        <div className="glass-card">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>Tourism Destinations Dataset</span>
            <span style={{ fontSize: 12, color: '#5a6a7a' }}>{filtered.length} destinations</span>
          </div>
          {loading ? (
            <div style={s.empty}>Loading destinations...</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Destination</th>
                    <th>City</th>
                    <th>Country</th>
                    <th>Category</th>
                    <th>Year</th>
                    <th>Peak Month</th>
                    <th>Tourist Arrivals</th>
                    <th>Revenue (USD M)</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d, i) => (
                    <tr key={i}>
                      <td style={{ color: '#9aabb8' }}>{i + 1}</td>
                      <td><strong>{d.destination}</strong></td>
                      <td>{d.city}</td>
                      <td>{d.country}</td>
                      <td><span className="badge badge-teal">{d.category}</span></td>
                      <td>{d.year}</td>
                      <td>{d.month}</td>
                      <td><strong>{fmt(d.tourists)}</strong></td>
                      <td>${d.revenue?.toLocaleString()}</td>
                      <td>
                        <span className={d.rating >= 4.8 ? 'badge badge-gold' : 'badge'}>
                          ⭐ {d.rating}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={10} style={s.empty}>No destinations match your filters.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page:       { paddingTop: 68, minHeight: '100vh', background: 'var(--ink)' },
  container:  { maxWidth: 1300, margin: '0 auto', padding: '32px 28px 80px' },
  filterCard: { padding: '16px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14 },
  count:      { fontSize: 12, color: 'var(--muted)', marginLeft: 'auto' },
  empty:      { padding: '32px', textAlign: 'center', color: 'var(--muted)' },
};
