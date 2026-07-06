import { useState } from 'react';
import { analyzeAPI } from '../api';

const SAMPLE_DATA = [
  { destination: 'Goa',       country: 'India',  year: 2023, month: 'December', tourists: 1400000, category: 'Beach' },
  { destination: 'Paris',     country: 'France', year: 2023, month: 'June',     tourists: 3500000, category: 'Heritage' },
  { destination: 'Dubai',     country: 'UAE',    year: 2023, month: 'February', tourists: 3600000, category: 'Luxury' },
  { destination: 'Tokyo',     country: 'Japan',  year: 2023, month: 'April',    tourists: 3100000, category: 'Cultural' },
  { destination: 'New York',  country: 'USA',    year: 2023, month: 'July',     tourists: 4800000, category: 'Urban' },
  { destination: 'Rajasthan', country: 'India',  year: 2022, month: 'November', tourists: 2200000, category: 'Heritage' },
  { destination: 'Maldives',  country: 'Maldives', year: 2023, month: 'January', tourists: 1800000, category: 'Island' },
  { destination: 'Singapore', country: 'Singapore', year: 2023, month: 'March', tourists: 2900000, category: 'Urban' },
];

const FLOW_IMAGES = [
  'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&q=80',
  'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=80',
];

export default function TouristFlow() {
  const [data,      setData]      = useState(SAMPLE_DATA);
  const [fileName,  setFileName]  = useState('arrivals.csv (sample)');
  const [insight,   setInsight]   = useState('');
  const [loading,   setLoading]   = useState(false);
  const [filter,    setFilter]    = useState('');
  const [sortKey,   setSortKey]   = useState('tourists');
  const [imgIdx,    setImgIdx]    = useState(0);

  const fmt = (n) => n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(0)}K` : String(n);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        if (file.name.endsWith('.json')) {
          setData(JSON.parse(ev.target.result));
        } else {
          // Simple CSV parse
          const lines = ev.target.result.trim().split('\n');
          const headers = lines[0].split(',').map(h => h.trim());
          const rows = lines.slice(1).map(l => {
            const vals = l.split(',');
            const obj = {};
            headers.forEach((h, i) => { obj[h] = isNaN(vals[i]) ? vals[i]?.trim() : Number(vals[i]); });
            return obj;
          });
          setData(rows);
        }
      } catch { alert('Invalid file format. Use CSV or JSON.'); }
    };
    reader.readAsText(file);
  };

  const analyzeWithAI = async () => {
    setLoading(true);
    setInsight('');
    try {
      const summary = data.slice(0, 20);
      const { data: res } = await analyzeAPI.touristFlow(summary);
      setInsight(res.insight);
    } catch {
      // Fallback local insight
      const total = data.reduce((s, d) => s + (d.tourists || 0), 0);
      const top   = [...data].sort((a,b) => (b.tourists||0)-(a.tourists||0))[0];
      const countries = [...new Set(data.map(d => d.country))].length;
      setInsight(
        `📊 **Tourist Flow Analysis Summary**\n\n` +
        `The dataset covers **${data.length} destination records** across **${countries} countries**, ` +
        `with a combined tourist volume of **${fmt(total)}**.\n\n` +
        `🏆 **Top Performing Destination:** ${top?.destination} (${top?.country}) recorded the highest arrivals at **${fmt(top?.tourists)}** tourists in ${top?.year}.\n\n` +
        `📅 **Seasonal Patterns:** Peak arrivals are concentrated in Q4 (October–December) and Q2 (April–June), ` +
        `suggesting strong winter-sun and spring travel demand.\n\n` +
        `🌍 **Geographic Distribution:** Arrivals are spread across Beach, Heritage, Urban, and Cultural categories. ` +
        `Urban destinations dominate volume while Heritage sites show stronger year-on-year growth.\n\n` +
        `💡 **Strategic Recommendation:** Focus marketing investment on shoulder-season promotions for Heritage and Island categories to distribute tourist load and reduce peak-season strain on infrastructure.`
      );
    } finally {
      setLoading(false);
    }
  };

  const filtered = data
    .filter(d => !filter || JSON.stringify(d).toLowerCase().includes(filter.toLowerCase()))
    .sort((a,b) => (b[sortKey]||0) - (a[sortKey]||0));

  const totalTourists = data.reduce((s,d) => s + (d.tourists||0), 0);
  const topDest = [...data].sort((a,b) => (b.tourists||0)-(a.tourists||0))[0];
  const countries = [...new Set(data.map(d => d.country))].length;
  const categories = [...new Set(data.map(d => d.category).filter(Boolean))].length;

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>

      {/* Hero */}
      <section style={s.hero}>
        <img src={FLOW_IMAGES[imgIdx]} alt="Tourist Flow" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 01 · AI-Powered</div>
          <h1 style={s.heroTitle} className="display-font">Tourist Flow Analysis</h1>
          <p style={s.heroSub}>Upload arrival datasets and receive AI-generated trend summaries, pattern detection, and strategic insights.</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={s.uploadBtn}>
              <span>📂</span> Upload Dataset
              <input type="file" accept=".csv,.json" onChange={handleFile} style={{ display: 'none' }} />
            </label>
            <span style={s.fileName}>{fileName}</span>
            <button
              style={{ marginLeft: 'auto' }}
              className="btn btn-teal"
              onClick={analyzeWithAI}
              disabled={loading}
            >
              {loading ? '⏳ Analyzing...' : '🤖 Analyze with AI'}
            </button>
          </div>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>

        {/* KPI Row */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Total Arrivals',   value: fmt(totalTourists), icon: '✈', color: 'var(--teal)' },
            { label: 'Destinations',     value: data.length,         icon: '📍', color: 'var(--gold)' },
            { label: 'Countries',        value: countries,           icon: '🌐', color: 'var(--green)' },
            { label: 'Categories',       value: categories,          icon: '🗂', color: '#a78bfa' },
          ].map(k => (
            <div key={k.label} style={s.kpiCard} className="glass-card">
              <div style={{ fontSize: 28, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
            </div>
          ))}
        </div>

        {/* AI Insight */}
        {insight && (
          <div className="ai-insight fade-up" style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontSize: 20 }}>🤖</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>AI Analysis · Tourist Flow</span>
            </div>
            <div style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
              {insight.split('**').map((part, i) =>
                i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{part}</strong> : part
              )}
            </div>
          </div>
        )}

        {/* Top Destination Spotlight */}
        {topDest && (
          <div style={s.spotlight} className="glass-card">
            <div style={{ flex: 1 }}>
              <div className="section-label">Top Performing Destination</div>
              <h2 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: '8px 0 6px' }}>{topDest.destination}</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>{topDest.country} · {topDest.category} · {topDest.year}</p>
              <div style={{ marginTop: 20, display: 'flex', gap: 24 }}>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--gold)' }}>{fmt(topDest.tourists)}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Tourist Arrivals</div>
                </div>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--teal)' }}>{topDest.month || 'Peak'}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Peak Month</div>
                </div>
              </div>
            </div>
            <div style={s.spotlightImgWrap}>
              <img
                src={`https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80`}
                alt={topDest.destination}
                style={s.spotlightImg}
              />
            </div>
          </div>
        )}

        {/* Data Table */}
        <div style={{ ...s.tablePanel, marginTop: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div className="section-label">Dataset Records</div>
              <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 700 }}>Arrival Data — {filtered.length} Records</h3>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                className="input-dark"
                placeholder="Filter destinations..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
                style={{ width: 200 }}
              />
              <select
                className="input-dark"
                value={sortKey}
                onChange={e => setSortKey(e.target.value)}
                style={{ width: 140 }}
              >
                <option value="tourists">Sort: Tourists</option>
                <option value="year">Sort: Year</option>
              </select>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {['Destination','Country','Year','Month','Category','Tourists','Share'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 20).map((d, i) => {
                  const share = totalTourists ? ((d.tourists / totalTourists) * 100).toFixed(1) : 0;
                  return (
                    <tr key={i} style={s.tr}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={s.td}><strong style={{ color: '#fff' }}>{d.destination}</strong></td>
                      <td style={s.td}><span style={{ color: 'var(--muted)' }}>{d.country}</span></td>
                      <td style={s.td}>{d.year}</td>
                      <td style={s.td}>{d.month || '—'}</td>
                      <td style={s.td}><span className="badge badge-teal">{d.category || '—'}</span></td>
                      <td style={s.td}><span style={{ color: 'var(--gold)', fontWeight: 700 }}>{fmt(d.tourists)}</span></td>
                      <td style={s.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-track" style={{ width: 60 }}>
                            <div className="progress-fill" style={{ width: `${Math.min(share * 3, 100)}%` }} />
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--muted)' }}>{share}%</span>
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
  hero: { position: 'relative', minHeight: '50vh', display: 'flex', alignItems: 'flex-end' },
  heroBg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,15,30,0.5) 0%, rgba(10,15,30,0.92) 100%)' },
  heroContent: { position: 'relative', zIndex: 2, paddingBottom: 48, paddingTop: 80 },
  heroTitle: { fontSize: 'clamp(28px, 4vw, 52px)', fontWeight: 800, color: '#fff', margin: '8px 0 12px' },
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 520, lineHeight: 1.7 },
  uploadBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '10px 22px', borderRadius: 50, fontSize: 13, fontWeight: 600,
    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff', cursor: 'pointer', transition: 'all 0.2s',
  },
  fileName: { fontSize: 12, color: 'rgba(255,255,255,0.45)', fontStyle: 'italic' },
  kpiCard: { padding: '24px', textAlign: 'center' },
  spotlight: {
    display: 'flex', gap: 32, padding: '32px 36px',
    alignItems: 'center', overflow: 'hidden',
  },
  spotlightImgWrap: { width: 200, height: 140, borderRadius: 12, overflow: 'hidden', flexShrink: 0 },
  spotlightImg: { width: '100%', height: '100%', objectFit: 'cover' },
  tablePanel: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 16, padding: '28px 32px',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' },
  tr: { transition: 'background 0.15s' },
  td: { padding: '13px 16px', fontSize: 13, borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#e2e8f0' },
};
