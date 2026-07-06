import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tourismAPI } from '../api';

const fmt = (n) => n >= 1e9 ? `${(n/1e9).toFixed(1)}B` : n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(0)}K` : String(n||0);

const MODULES = [
  { path: '/planner',          label: 'AI Trip Planner',     tag: 'M1 · Tourists',   desc: 'Generate complete day-wise itineraries with hotels, restaurants, costs, and adaptive alternatives using LLM AI.',                icon: '🗺️', color: '#f0b429', img: 'https://images.unsplash.com/photo-1488645495060-a8d2e5e5e5e5?w=800&q=80', cta: 'Plan Trip →' },
  { path: '/hotel-intel',      label: 'Hotel Intelligence',  tag: 'M2 · Hotels',     desc: 'AI-powered occupancy prediction, dynamic pricing, sentiment analysis, and revenue optimization for hotel operators.',     icon: '🏨', color: '#0bc5ea', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80', cta: 'View Intel →' },
  { path: '/tourist-flow',     label: 'Tourist Flow',        tag: 'M3 · Analytics',  desc: 'Upload arrival datasets and receive AI-generated trend summaries, pattern detection, and strategic insights.',              icon: '✈', color: '#38a169', img: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80', cta: 'Analyze Flow →' },
  { path: '/hidden-gems',      label: 'Hidden Gems',         tag: 'M4 · Discovery',  desc: 'Discover rural, eco, tribal, and heritage destinations beyond the tourist trail. Distribute traffic, support communities.',  icon: '💎', color: '#a78bfa', img: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', cta: 'Explore Gems →' },
  { path: '/demand-predictor', label: 'Demand Predictor',    tag: 'M6 · Forecast',   desc: 'Forecast peak seasons and demand surges using historical arrival data with AI-powered strategic recommendations.',          icon: '◈', color: '#f97316', img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', cta: 'Run Forecast →' },
  { path: '/crowd',            label: 'Crowd Predictor',     tag: 'M7 · Safety',     desc: 'Predict crowd levels using historical data, weather, festivals, and holidays. Plan smarter, avoid congestion.',             icon: '📊', color: '#ec4899', img: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80', cta: 'Check Crowds →' },
  { path: '/safety',           label: 'Safety Assistant',    tag: 'M8 · Emergency',  desc: 'Emergency SOS, live location sharing, disaster alerts, weather warnings, and safe route suggestions for travelers.',       icon: '🆘', color: '#e53e3e', img: 'https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=800&q=80', cta: 'Open Safety →' },
  { path: '/directions',       label: 'Nearby Spots',        tag: 'M9 · Maps',       desc: 'Discover real parks, temples, beaches, mountains, and more near you using live OpenStreetMap data — completely free.',      icon: '📍', color: '#0bc5ea', img: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80', cta: 'Find Spots →' },
  { path: '/marketplace',      label: 'Local Marketplace',   tag: 'M10 · Community', desc: 'Connect with local guides, homestays, artisans, and cultural workshops. Every booking empowers a local family.',           icon: '🛍️', color: '#38a169', img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80', cta: 'Browse Market →' },
  { path: '/sustainability',   label: 'Eco Dashboard',       tag: 'M11 · Green',     desc: 'Track carbon emissions, plastic waste, water usage, and sustainability scores. Travel responsibly, protect our planet.',   icon: '🌿', color: '#48bb78', img: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80', cta: 'Go Green →' },
  { path: '/gov-dashboard',    label: 'Gov Analytics',       tag: 'M12 · Policy',    desc: 'National tourism command center — arrivals, revenue, regional performance, and sustainability indicators for authorities.', icon: '🏛️', color: '#f0b429', img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80', cta: 'View Dashboard →' },
];

const DESTINATIONS = [
  { name: 'Maldives',  country: 'Indian Ocean',         img: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80',  tag: 'Island Paradise' },
  { name: 'Taj Mahal', country: 'Uttar Pradesh, India', img: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&q=80',  tag: 'Heritage' },
  { name: 'Santorini', country: 'Greece',               img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80',  tag: 'Scenic' },
  { name: 'Kyoto',     country: 'Japan',                img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80',  tag: 'Cultural' },
  { name: 'Dubai',     country: 'UAE',                  img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80',  tag: 'Luxury' },
  { name: 'Patagonia', country: 'Argentina',            img: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80',  tag: 'Adventure' },
];

const STAKEHOLDERS = [
  { icon: '🧳', label: 'Tourists',        desc: 'Personalized itineraries, crowd alerts, safety tools, hidden gems discovery', color: '#f0b429' },
  { icon: '🏨', label: 'Hotels',          desc: 'Dynamic pricing, occupancy forecasting, sentiment analysis, revenue optimization', color: '#0bc5ea' },
  { icon: '🛍️', label: 'Local Businesses', desc: 'Marketplace visibility, direct bookings, cultural experience promotion', color: '#38a169' },
  { icon: '🏛️', label: 'Government',      desc: 'Real-time analytics, crowd management, sustainability tracking, policy insights', color: '#a78bfa' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tourismAPI.getStats()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const topDest = stats?.topDestinations || [];
  const byYear  = Object.entries(stats?.byYear || {}).sort((a,b) => parseInt(a[0])-parseInt(b[0]));
  const maxY    = Math.max(...byYear.map(([,v]) => v), 1);

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>

      {/* HERO */}
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1800&q=85" alt="Tourism hero" style={s.heroBg} fetchpriority="high" />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="fade-up">
            <div className="section-label" style={{ color: '#f0b429', marginBottom: 16 }}>
              SIH Problem Statement 1591 · Smart India Hackathon 2025
            </div>
            <h1 style={s.heroTitle} className="display-font">
              TourSphere AI
            </h1>
            <p style={{ fontSize: 20, color: '#0bc5ea', fontWeight: 600, marginBottom: 12, letterSpacing: '0.02em' }}>
              Intelligent AI-Powered Tourism Ecosystem
            </p>
            <p style={s.heroSub}>
              12 AI modules for tourists, hotels, local businesses & government —<br />
              personalized, sustainable, and inclusive tourism for all stakeholders.
            </p>
            <div style={{ display: 'flex', gap: 14, marginTop: 36, flexWrap: 'wrap' }}>
              <button className="btn btn-gold" onClick={() => navigate('/planner')}>
                <span>🗺️</span> Plan My Trip
              </button>
              <button className="btn btn-teal" onClick={() => navigate('/gov-dashboard')}>
                <span>🏛️</span> Gov Dashboard
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('/hidden-gems')}>
                <span>💎</span> Hidden Gems
              </button>
            </div>
          </div>
        </div>

        {/* KPI strip */}
        {!loading && stats && (
          <div style={s.kpiStrip}>
            <div className="container">
              <div style={s.kpiRow}>
                {[
                  { label: 'Total Arrivals',    value: fmt(stats.totalTourists),                          icon: '✈' },
                  { label: 'Revenue Generated', value: `$${(stats.totalRevenue/1000).toFixed(1)}B`,       icon: '💰' },
                  { label: 'YoY Growth',        value: `${stats.growthRate}%`,                            icon: '📈' },
                  { label: 'Countries Tracked', value: Object.keys(stats.byCountry||{}).length,           icon: '🌐' },
                  { label: 'Top Destination',   value: topDest[0]?.destination || '—',                   icon: '🏆' },
                  { label: 'AI Modules',        value: '12',                                              icon: '🤖' },
                ].map((k) => (
                  <div key={k.label} style={s.kpiItem}>
                    <span style={s.kpiIcon}>{k.icon}</span>
                    <div>
                      <div style={s.kpiVal}>{k.value}</div>
                      <div style={s.kpiLabel}>{k.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* STAKEHOLDERS */}
      <section style={s.section}>
        <div className="container">
          <div style={s.sectionHead}>
            <div className="section-label">Who Benefits</div>
            <h2 style={s.sectionTitle}>Built for Every Stakeholder</h2>
          </div>
          <div className="grid-4">
            {STAKEHOLDERS.map(st => (
              <div key={st.label} className="glass-card" style={{ padding: '28px 24px', textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 14 }}>{st.icon}</div>
                <h3 style={{ color: st.color, fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{st.label}</h3>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, lineHeight: 1.6 }}>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODULE CARDS */}
      <section style={{ ...s.section, paddingTop: 0 }}>
        <div className="container">
          <div style={s.sectionHead}>
            <div className="section-label">12 AI-Powered Modules</div>
            <h2 style={s.sectionTitle}>Select Your Workspace</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {MODULES.map((m) => (
              <div
                key={m.path}
                style={s.moduleCard}
                onClick={() => navigate(m.path)}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = `0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px ${m.color}33`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = s.moduleCard.boxShadow; }}
              >
                <div style={s.moduleImgWrap}>
                  <img src={m.img} alt={m.label} style={s.moduleImg} loading="lazy" />
                  <div style={{ ...s.moduleImgOverlay, background: 'linear-gradient(180deg, transparent 30%, rgba(10,15,30,0.95) 100%)' }} />
                  <div style={{ ...s.moduleIconBadge, background: m.color + '22', border: `1px solid ${m.color}44`, color: m.color }}>
                    <span style={{ fontSize: 20 }}>{m.icon}</span>
                  </div>
                </div>
                <div style={s.moduleBody}>
                  <span className="badge badge-slate" style={{ marginBottom: 10 }}>{m.tag}</span>
                  <h3 style={s.moduleTitle}>{m.label}</h3>
                  <p style={s.moduleDesc}>{m.desc}</p>
                  <div style={{ ...s.moduleCta, color: m.color }}>{m.cta}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* YEAR TREND */}
      {byYear.length > 0 && (
        <section style={{ ...s.section, paddingTop: 0 }}>
          <div className="container">
            <div style={s.trendPanel}>
              <div style={{ marginBottom: 24 }}>
                <div className="section-label">Historical Performance</div>
                <h2 style={s.sectionTitle}>Tourist Arrival Trends</h2>
              </div>
              <div style={s.trendGrid}>
                {byYear.map(([year, tourists], i) => {
                  const prev   = i > 0 ? byYear[i-1][1] : null;
                  const change = prev ? (((tourists - prev) / prev) * 100).toFixed(1) : null;
                  const pct    = Math.round((tourists / maxY) * 100);
                  return (
                    <div key={year} style={s.trendItem}>
                      <div style={s.trendYear}>{year}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={s.trendVal}>{fmt(tourists)}</span>
                          {change !== null && (
                            <span style={{ fontSize: 11, fontWeight: 600, color: parseFloat(change) >= 0 ? 'var(--green)' : 'var(--red)' }}>
                              {parseFloat(change) >= 0 ? '▲' : '▼'} {Math.abs(change)}%
                            </span>
                          )}
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* DESTINATION GALLERY */}
      <section style={{ ...s.section, paddingTop: 0 }}>
        <div className="container">
          <div style={s.sectionHead}>
            <div className="section-label">Global Destinations</div>
            <h2 style={s.sectionTitle}>Featured Destinations</h2>
          </div>
          <div style={s.destGrid}>
            {DESTINATIONS.map((d) => (
              <div key={d.name} style={s.destCard}
                onMouseEnter={e => { e.currentTarget.querySelector('img').style.transform = 'scale(1.08)'; }}
                onMouseLeave={e => { e.currentTarget.querySelector('img').style.transform = 'scale(1)'; }}
              >
                <img src={d.img} alt={d.name} style={s.destImg} loading="lazy" />
                <div style={s.destOverlay} />
                <div style={s.destInfo}>
                  <span className="badge badge-gold" style={{ marginBottom: 6 }}>{d.tag}</span>
                  <div style={s.destName}>{d.name}</div>
                  <div style={s.destCountry}>{d.country}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP DESTINATIONS TABLE */}
      {topDest.length > 0 && (
        <section style={{ ...s.section, paddingTop: 0, paddingBottom: 80 }}>
          <div className="container">
            <div style={s.tablePanel}>
              <div style={{ marginBottom: 20 }}>
                <div className="section-label">Dataset Intelligence</div>
                <h2 style={s.sectionTitle}>Top Performing Destinations</h2>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {['Rank','Destination','Country','Category','Tourists','Rating','Status'].map(h => (
                        <th key={h} style={s.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {topDest.slice(0,8).map((d, i) => (
                      <tr key={i} style={s.tr}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={s.td}><span style={s.rank}>#{i+1}</span></td>
                        <td style={s.td}><strong style={{ color: '#fff' }}>{d.destination}</strong></td>
                        <td style={s.td}><span style={{ color: 'var(--muted)' }}>{d.country}</span></td>
                        <td style={s.td}><span className="badge badge-teal">{d.category}</span></td>
                        <td style={s.td}><span style={{ color: 'var(--gold)', fontWeight: 600 }}>{fmt(d.tourists)}</span></td>
                        <td style={s.td}>⭐ {d.rating}</td>
                        <td style={s.td}><span className="badge badge-green">Active</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

const s = {
  hero: { position: 'relative', minHeight: '92vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  heroBg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10,15,30,0.92) 0%, rgba(10,15,30,0.7) 60%, rgba(10,15,30,0.85) 100%)' },
  heroContent: { position: 'relative', zIndex: 2, paddingTop: 60, paddingBottom: 120 },
  heroTitle: { fontSize: 'clamp(42px, 6vw, 80px)', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: 12, background: 'linear-gradient(135deg, #fff 0%, #f0b429 50%, #0bc5ea 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' },
  heroSub: { fontSize: 16, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, maxWidth: 560 },
  kpiStrip: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 3, background: 'rgba(10,15,30,0.88)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.06)' },
  kpiRow: { display: 'flex', gap: 0, overflowX: 'auto' },
  kpiItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', borderRight: '1px solid rgba(255,255,255,0.06)', flexShrink: 0, minWidth: 160 },
  kpiIcon: { fontSize: 22 },
  kpiVal:  { fontSize: 18, fontWeight: 800, color: '#fff', lineHeight: 1 },
  kpiLabel:{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 3 },
  section: { padding: '80px 0' },
  sectionHead: { marginBottom: 40 },
  sectionTitle: { fontSize: 28, fontWeight: 700, color: '#fff', lineHeight: 1.2 },
  moduleCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', cursor: 'pointer', transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)', boxShadow: '0 8px 30px rgba(0,0,0,0.3)' },
  moduleImgWrap: { position: 'relative', height: 180, overflow: 'hidden' },
  moduleImg: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' },
  moduleImgOverlay: { position: 'absolute', inset: 0 },
  moduleIconBadge: { position: 'absolute', top: 14, right: 14, width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)' },
  moduleBody: { padding: '18px 20px 22px' },
  moduleTitle: { fontSize: 17, fontWeight: 700, color: '#fff', margin: '6px 0 8px' },
  moduleDesc: { fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.65, marginBottom: 14 },
  moduleCta: { fontSize: 12, fontWeight: 700, letterSpacing: '0.02em' },
  trendPanel: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px 36px' },
  trendGrid: { display: 'flex', flexDirection: 'column', gap: 16 },
  trendItem: { display: 'flex', alignItems: 'center', gap: 20 },
  trendYear: { fontSize: 13, fontWeight: 700, color: 'var(--muted)', width: 40, flexShrink: 0 },
  trendVal:  { fontSize: 13, fontWeight: 600, color: '#e2e8f0' },
  destGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(2, 200px)', gap: 12 },
  destCard: { position: 'relative', borderRadius: 12, overflow: 'hidden', cursor: 'pointer' },
  destImg: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease', display: 'block' },
  destOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(10,15,30,0.85) 100%)' },
  destInfo: { position: 'absolute', bottom: 14, left: 14 },
  destName: { fontSize: 16, fontWeight: 700, color: '#fff' },
  destCountry: { fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  tablePanel: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '32px 36px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--border)' },
  tr: { transition: 'background 0.15s', cursor: 'default' },
  td: { padding: '14px 16px', fontSize: 13, borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#e2e8f0' },
  rank: { fontSize: 12, fontWeight: 700, color: 'var(--gold)' },
};
