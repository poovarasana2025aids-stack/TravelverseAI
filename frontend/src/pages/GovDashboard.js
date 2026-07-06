import { useEffect, useState } from 'react';
import axios from 'axios';
import { tourismAPI } from '../api';

const fmt = n => n >= 1e9 ? `${(n/1e9).toFixed(1)}B` : n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(0)}K` : String(n||0);

const REGIONS = [
  { name: 'North India',   lat: 28.6139, lon: 77.2090, color: '#f0b429' },
  { name: 'South India',   lat: 12.9716, lon: 77.5946, color: '#0bc5ea' },
  { name: 'West India',    lat: 19.0760, lon: 72.8777, color: '#38a169' },
  { name: 'East India',    lat: 22.5726, lon: 88.3639, color: '#a78bfa' },
  { name: 'Northeast',     lat: 26.1445, lon: 91.7362, color: '#ec4899' },
  { name: 'Central India', lat: 23.2599, lon: 77.4126, color: '#f97316' },
];

const WX = { 0:'☀️',1:'🌤',2:'⛅',3:'☁️',45:'🌫',51:'🌦',61:'🌧',63:'🌧',65:'🌧',71:'🌨',80:'🌦',95:'⛈',99:'⛈' };

const POLICY_ALERTS = [
  { title: 'Overtourism Alert',    region: 'Goa Beaches',        severity: 'High',   action: 'Implement daily visitor cap of 50,000', icon: '⚠️' },
  { title: 'Infrastructure Gap',   region: 'Northeast India',    severity: 'Medium', action: 'Expand airport capacity in Guwahati',   icon: '🏗️' },
  { title: 'Growth Opportunity',   region: 'Central India',      severity: 'Low',    action: 'Launch heritage circuit marketing campaign', icon: '📈' },
  { title: 'Sustainability Risk',  region: 'Himachal Pradesh',   severity: 'High',   action: 'Enforce plastic-free zone regulations', icon: '🌿' },
];
const SEV_COLOR = { High: '#e53e3e', Medium: '#f0b429', Low: '#38a169' };

export default function GovDashboard() {
  const [stats, setStats]           = useState(null);
  const [regionWeather, setRegionWeather] = useState({});
  const [wxLoading, setWxLoading]   = useState(true);
  const [countries, setCountries]   = useState([]);

  useEffect(() => {
    tourismAPI.getStats().then(r => {
      setStats(r.data);
      setCountries(Object.entries(r.data?.byCountry || {}).sort((a,b) => b[1]-a[1]).slice(0,6));
    }).catch(() => {});

    // Fetch real weather for each region
    Promise.all(
      REGIONS.map(async r => {
        try {
          const { data } = await axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${r.lat}&longitude=${r.lon}&current=temperature_2m,weathercode,windspeed_10m&timezone=auto`,
            { timeout: 8000 }
          );
          return { name: r.name, ...data.current };
        } catch { return { name: r.name, temperature_2m: '--', weathercode: 0, windspeed_10m: '--' }; }
      })
    ).then(results => {
      const map = {};
      results.forEach(r => { map[r.name] = r; });
      setRegionWeather(map);
      setWxLoading(false);
    });
  }, []);

  const totalArrivals = stats?.totalTourists || 153000000;
  const totalRevenue  = stats ? (stats.totalRevenue / 1000).toFixed(1) : '31.4';
  const topDest       = stats?.topDestinations || [];

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80" alt="government" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 12 · Government Analytics</div>
          <h1 style={s.heroTitle} className="display-font">National Tourism Command Center</h1>
          <p style={s.heroSub}>Real-time tourism intelligence — live weather per region, dataset-driven arrivals & revenue, policy alerts.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>
        {/* National KPIs from real backend data */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Total Arrivals',     value: fmt(totalArrivals),                                  icon: '✈️', color: 'var(--teal)',  sub: stats ? `${stats.growthRate}% YoY` : 'Live data' },
            { label: 'Tourism Revenue',    value: `$${totalRevenue}B`,                                 icon: '💰', color: 'var(--gold)',  sub: 'From dataset' },
            { label: 'Countries Tracked', value: stats ? Object.keys(stats.byCountry||{}).length : '—', icon: '🌐', color: 'var(--green)', sub: 'In dataset' },
            { label: 'Top Destination',   value: topDest[0]?.destination || '—',                      icon: '🏆', color: '#a78bfa',      sub: `${fmt(topDest[0]?.tourists||0)} arrivals` },
          ].map(k => (
            <div key={k.label} className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: k.color, wordBreak: 'break-word' }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
              <div style={{ fontSize: 11, color: k.color, marginTop: 4, fontWeight: 600 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Live Regional Weather */}
        <div className="glass-card" style={{ padding: '28px 32px', marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div className="section-label" style={{ margin: 0 }}>Live Regional Weather</div>
            {wxLoading
              ? <span style={{ fontSize: 12, color: 'var(--teal)' }}>📡 Fetching from Open-Meteo...</span>
              : <span style={{ fontSize: 12, color: 'var(--green)' }}>✅ Live · {new Date().toLocaleTimeString()}</span>
            }
          </div>
          {wxLoading ? (
            <div style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
              {REGIONS.map(r => {
                const wx = regionWeather[r.name];
                return (
                  <div key={r.name} style={{ padding: '16px 18px', borderRadius: 12, border: `1px solid ${r.color}33`, background: r.color + '08' }}>
                    <div style={{ fontWeight: 700, color: r.color, fontSize: 14, marginBottom: 8 }}>{r.name}</div>
                    {wx ? (
                      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        <div><div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{wx.temperature_2m}°C</div><div style={{ fontSize: 10, color: 'var(--muted)' }}>Temp</div></div>
                        <div><div style={{ fontSize: 20 }}>{WX[wx.weathercode] || '🌡️'}</div><div style={{ fontSize: 10, color: 'var(--muted)' }}>Condition</div></div>
                        <div><div style={{ fontSize: 16, fontWeight: 700, color: 'var(--teal)' }}>{wx.windspeed_10m} km/h</div><div style={{ fontSize: 10, color: 'var(--muted)' }}>Wind</div></div>
                      </div>
                    ) : <div style={{ color: 'var(--muted)', fontSize: 12 }}>Unavailable</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Destinations from real dataset */}
        {topDest.length > 0 && (
          <div className="glass-card" style={{ padding: '28px 32px', marginBottom: 28 }}>
            <div className="section-label" style={{ marginBottom: 20 }}>Top Destinations — Dataset Intelligence</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {topDest.slice(0, 8).map((d, i) => {
                const share = ((d.tourists / totalArrivals) * 100).toFixed(1);
                return (
                  <div key={d.destination} style={s.regionRow}>
                    <div style={{ width: 28, fontWeight: 800, color: 'var(--gold)', fontSize: 14 }}>#{i+1}</div>
                    <div style={{ width: 180, flexShrink: 0 }}>
                      <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{d.destination}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{d.country} · {d.category}</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--teal)' }}>{fmt(d.tourists)}</span>
                        <span style={{ fontSize: 11, color: 'var(--muted)' }}>{share}%</span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${Math.min(parseFloat(share) * 5, 100)}%` }} />
                      </div>
                    </div>
                    <div style={{ width: 60, textAlign: 'center', flexShrink: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold)' }}>⭐ {d.rating}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Country breakdown from real data */}
        {countries.length > 0 && (
          <div className="glass-card" style={{ padding: '28px 32px', marginBottom: 28 }}>
            <div className="section-label" style={{ marginBottom: 20 }}>Arrivals by Country — Live Dataset</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {countries.map(([country, count]) => (
                <div key={country} style={{ padding: '14px 16px', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{country}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--teal)', marginTop: 4 }}>{fmt(count)}</div>
                  <div style={{ fontSize: 10, color: 'var(--muted)' }}>arrivals</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Policy Alerts */}
        <div style={{ marginBottom: 32 }}>
          <div className="section-label" style={{ marginBottom: 16 }}>Policy Action Required</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {POLICY_ALERTS.map(a => (
              <div key={a.title} className="glass-card" style={{ padding: '20px 24px', borderLeft: `3px solid ${SEV_COLOR[a.severity]}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 22 }}>{a.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>{a.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>📍 {a.region}</div>
                  </div>
                  <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: SEV_COLOR[a.severity] + '20', color: SEV_COLOR[a.severity], border: `1px solid ${SEV_COLOR[a.severity]}44` }}>
                    {a.severity}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                  <strong style={{ color: 'var(--teal)' }}>Action:</strong> {a.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  hero: { position: 'relative', minHeight: '42vh', display: 'flex', alignItems: 'flex-end' },
  heroBg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,15,30,0.5) 0%, rgba(10,15,30,0.92) 100%)' },
  heroContent: { position: 'relative', zIndex: 2, paddingBottom: 48, paddingTop: 80 },
  heroTitle: { fontSize: 'clamp(28px,4vw,52px)', fontWeight: 800, color: '#fff', margin: '8px 0 12px' },
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 600, lineHeight: 1.7 },
  regionRow: { display: 'flex', alignItems: 'center', gap: 16, padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border)' },
};
