import { useEffect, useState } from 'react';
import { tourismAPI } from '../api';

const fmt = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(0)}K` : String(n);

const MONTH_ORDER = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function Analytics() {
  const [stats,        setStats]        = useState(null);
  const [trends,       setTrends]       = useState([]);
  const [seasonal,     setSeasonal]     = useState({});
  const [destinations, setDestinations] = useState([]);
  const [countries,    setCountries]    = useState([]);
  const [selDest,      setSelDest]      = useState('');
  const [selCountry,   setSelCountry]   = useState('');
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    Promise.all([
      tourismAPI.getStats(),
      tourismAPI.getTrends(),
      tourismAPI.getSeasonal(),
      tourismAPI.getDestinations({ limit: 100 }),
      tourismAPI.getCountries(),
    ]).then(([s, t, sea, d, c]) => {
      setStats(s.data);
      setTrends(t.data);
      setSeasonal(sea.data);
      setDestinations(d.data);
      setCountries(c.data);
    }).finally(() => setLoading(false));
  }, []);

  const applyFilter = async () => {
    const [t, sea] = await Promise.all([
      tourismAPI.getTrends({ destination: selDest, country: selCountry }),
      tourismAPI.getSeasonal({ destination: selDest, country: selCountry }),
    ]);
    setTrends(t.data);
    setSeasonal(sea.data);
  };

  const resetFilter = async () => {
    setSelDest(''); setSelCountry('');
    const [t, sea] = await Promise.all([tourismAPI.getTrends(), tourismAPI.getSeasonal()]);
    setTrends(t.data); setSeasonal(sea.data);
  };

  // Sort seasonal by calendar month order
  const seasonalRows = MONTH_ORDER
    .filter((m) => seasonal[m] !== undefined)
    .map((m) => ({ month: m, tourists: seasonal[m] }));

  const maxSeasonal = Math.max(...seasonalRows.map((r) => r.tourists), 1);
  const maxTrend    = Math.max(...trends.map((t) => t.tourists), 1);

  const byCountry = Object.entries(stats?.byCountry || {}).sort((a, b) => b[1].total - a[1].total);
  const byCategory = Object.entries(stats?.byCategory || {}).sort((a, b) => b[1] - a[1]);

  // Tourist behavior: top rated destinations
  const topRated = [...destinations].sort((a, b) => b.rating - a.rating).slice(0, 10);
  // Emerging: lower tourist count but high rating
  const emerging = [...destinations]
    .filter((d) => d.tourists < 1500000 && d.rating >= 4.6)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  if (loading) return <div style={s.center}><div className="spinner" /></div>;

  return (
    <div style={s.page}>
      <section style={{ background: 'linear-gradient(135deg,rgba(10,15,30,1) 0%,rgba(26,34,53,1) 100%)', padding: '80px 0 40px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-label">Data Intelligence · Real Dataset</div>
          <h1 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }} className="display-font">Tourism Analytics</h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', maxWidth: 560 }}>Travel trends · Seasonal patterns · Country comparison · Tourist preferences</p>
        </div>
      </section>

      <div style={s.container}>
        {/* Filter Panel */}
        <div style={s.filterCard}>
          <strong style={{ color: 'var(--gold)', fontSize: 13 }}>Filter Analysis:</strong>
          <select className="input-dark" value={selDest} onChange={(e) => setSelDest(e.target.value)} style={{ minWidth: 180 }}>
            <option value="">All Destinations</option>
            {[...new Set(destinations.map((d) => d.destination))].sort().map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select className="input-dark" value={selCountry} onChange={(e) => setSelCountry(e.target.value)} style={{ minWidth: 160 }}>
            <option value="">All Countries</option>
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn btn-gold" onClick={applyFilter}>Apply</button>
          <button className="btn btn-ghost" onClick={resetFilter}>Reset</button>
        </div>

        {/* Objective 1: Travel Trends */}
        <div className="glass-card" style={s.mb}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>📈 Objective 1 — Travel Trends Over Time</span>
            <span style={s.objTag}>Year-wise Analysis</span>
          </div>
          <table>
            <thead>
              <tr><th>Year</th><th>Tourist Arrivals</th><th>Visual Trend</th><th>YoY Change</th></tr>
            </thead>
            <tbody>
              {trends.map((t, i) => {
                const prev = i > 0 ? trends[i - 1].tourists : null;
                const change = prev ? (((t.tourists - prev) / prev) * 100).toFixed(1) : null;
                return (
                  <tr key={t.year}>
                    <td><strong>{t.year}</strong></td>
                    <td>{fmt(t.tourists)}</td>
                    <td>
                      <div style={s.barWrap}>
                        <div style={{ ...s.bar, width: `${(t.tourists / maxTrend) * 100}%` }} />
                      </div>
                    </td>
                    <td>
                      {change !== null
                        ? <span style={{ color: parseFloat(change) >= 0 ? '#2e7d32' : '#c62828', fontWeight: 600 }}>
                            {parseFloat(change) >= 0 ? '▲' : '▼'} {Math.abs(change)}%
                          </span>
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Objective 2: Seasonal Patterns */}
        <div className="glass-card" style={s.mb}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>🗓 Objective 2 — Peak & Off-Peak Tourist Seasons</span>
            <span style={s.objTag}>Monthly Seasonal Analysis</span>
          </div>
          {seasonalRows.length === 0 ? (
            <div style={s.empty}>No seasonal data available for the selected filter.</div>
          ) : (
            <table>
              <thead>
                <tr><th>Month</th><th>Tourist Arrivals</th><th>Seasonal Pattern</th><th>Season Type</th></tr>
              </thead>
              <tbody>
                {seasonalRows.map((r) => {
                  const pct = (r.tourists / maxSeasonal) * 100;
                  const isPeak = pct >= 70;
                  const isOff  = pct <= 30;
                  return (
                    <tr key={r.month}>
                      <td><strong>{r.month}</strong></td>
                      <td>{fmt(r.tourists)}</td>
                      <td>
                        <div style={s.barWrap}>
                          <div style={{ ...s.bar, width: `${pct}%`, background: isPeak ? '#c8a84b' : isOff ? '#90a4ae' : '#2a5298' }} />
                        </div>
                      </td>
                      <td>
                        {isPeak ? <span className="badge badge-gold">Peak Season</span>
                          : isOff ? <span className="badge badge-slate" style={{ background: '#eceff1', color: '#546e7a' }}>Off-Peak</span>
                          : <span className="badge badge-slate">Moderate</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:20, marginBottom:24 }}>
          {/* Objective 3: Popular Destinations */}
          <div className="glass-card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>📍 Objective 3 — Most Visited Destinations</span>
            </div>
            <table>
              <thead>
                <tr><th>#</th><th>Destination</th><th>Country</th><th>Tourists</th><th>Category</th></tr>
              </thead>
              <tbody>
                {destinations.slice(0, 10).map((d, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td><strong>{d.destination}</strong></td>
                    <td>{d.country}</td>
                    <td>{fmt(d.tourists)}</td>
                    <td><span className="badge badge-slate">{d.category}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Emerging Destinations */}
          <div className="glass-card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>🌱 Emerging Destinations (High Rating, Lower Traffic)</span>
            </div>
            <table>
              <thead>
                <tr><th>Destination</th><th>Country</th><th>Tourists</th><th>Rating</th></tr>
              </thead>
              <tbody>
                {emerging.length === 0
                  ? <tr><td colSpan={4} style={s.empty}>No emerging destinations found.</td></tr>
                  : emerging.map((d, i) => (
                    <tr key={i}>
                      <td><strong>{d.destination}</strong></td>
                      <td>{d.country}</td>
                      <td>{fmt(d.tourists)}</td>
                      <td><span className="badge badge-green">⭐ {d.rating}</span></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Objective 4: Tourist Preferences & Behavior */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:20, marginBottom:24 }}>
          <div className="glass-card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>👥 Objective 4 — Tourist Preferences by Category</span>
            </div>
            <table>
              <thead>
                <tr><th>Category</th><th>Total Tourists</th><th>Market Share</th></tr>
              </thead>
              <tbody>
                {byCategory.map(([cat, total]) => {
                  const share = stats?.totalTourists ? ((total / stats.totalTourists) * 100).toFixed(1) : 0;
                  return (
                    <tr key={cat}>
                      <td><span className="badge badge-slate">{cat}</span></td>
                      <td>{fmt(total)}</td>
                      <td>
                        <div style={s.barWrap}>
                          <div style={{ ...s.bar, width: `${share}%`, background: '#c8a84b' }} />
                          <span style={s.barLabel}>{share}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="glass-card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>⭐ Top Rated Destinations (Tourist Satisfaction)</span>
            </div>
            <table>
              <thead>
                <tr><th>Destination</th><th>Country</th><th>Rating</th><th>Category</th></tr>
              </thead>
              <tbody>
                {topRated.map((d, i) => (
                  <tr key={i}>
                    <td><strong>{d.destination}</strong></td>
                    <td>{d.country}</td>
                    <td><span className="badge badge-gold">⭐ {d.rating}</span></td>
                    <td><span className="badge badge-slate">{d.category}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Country Comparison */}
        <div className="glass-card">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <span style={{ fontSize:16, fontWeight:700, color:"#fff" }}>🌍 Country-wise Comparison — Decision Support Data</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Rank</th><th>Country</th><th>Total Tourists</th><th>Destinations</th><th>Avg per Destination</th><th>Share</th></tr>
              </thead>
              <tbody>
                {byCountry.map(([country, v], i) => {
                  const share = stats?.totalTourists ? ((v.total / stats.totalTourists) * 100).toFixed(1) : 0;
                  return (
                    <tr key={country}>
                      <td>{i + 1}</td>
                      <td><strong>{country}</strong></td>
                      <td>{fmt(v.total)}</td>
                      <td>{v.count}</td>
                      <td>{fmt(Math.round(v.total / v.count))}</td>
                      <td>
                        <div style={s.barWrap}>
                          <div style={{ ...s.bar, width: `${Math.min(parseFloat(share) * 2, 100)}%` }} />
                          <span style={s.barLabel}>{share}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page:       { paddingTop: 68, minHeight: '100vh', background: 'var(--ink)' },
  center:     { paddingTop: 120, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' },
  container:  { maxWidth: 1300, margin: '0 auto', padding: '32px 28px 80px' },
  filterCard: { padding: '16px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14 },
  mb:         { marginBottom: 24 },
  objTag:     { fontSize: 11, color: 'var(--muted)', fontWeight: 600 },
  barWrap:    { display: 'flex', alignItems: 'center', gap: 6, minWidth: 120 },
  bar:        { height: 8, background: 'var(--teal)', borderRadius: 4, minWidth: 4 },
  barLabel:   { fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap' },
  empty:      { padding: '20px', textAlign: 'center', color: 'var(--muted)' },
};
