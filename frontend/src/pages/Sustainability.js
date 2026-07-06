import { useState, useEffect } from 'react';
import axios from 'axios';

const DESTINATIONS_ECO = [
  { name: 'Goa',               lat: 15.2993, lon: 74.1240 },
  { name: 'Kerala',            lat: 10.8505, lon: 76.2711 },
  { name: 'Rajasthan',         lat: 27.0238, lon: 74.2179 },
  { name: 'Himachal Pradesh',  lat: 31.1048, lon: 77.1734 },
  { name: 'Uttarakhand',       lat: 30.0668, lon: 79.0193 },
];

const ECO_TIPS = [
  { icon: '🚂', title: 'Choose Train over Flight', desc: 'Rail travel emits 80% less CO₂ than flying for the same distance.', saving: 'Save ~180kg CO₂' },
  { icon: '🏡', title: 'Stay in Eco-Certified Hotels', desc: 'Green-certified properties use 30% less water and 40% less energy.', saving: 'Save 2,000L water' },
  { icon: '🛍️', title: 'Avoid Single-Use Plastics', desc: 'Carry a reusable bottle and bag. Refuse plastic straws and cutlery.', saving: 'Prevent 50+ items' },
  { icon: '🚶', title: 'Walk or Cycle Locally', desc: 'Explore destinations on foot or by bicycle — zero emissions, more authentic.', saving: 'Zero emissions' },
  { icon: '🍽️', title: 'Eat Local Food', desc: 'Local cuisine has a fraction of the carbon footprint of imported food.', saving: 'Save ~40kg CO₂' },
  { icon: '💧', title: 'Conserve Water', desc: 'Take shorter showers, reuse towels, and report leaking taps in hotels.', saving: 'Save 100L/day' },
];

// Derive eco scores from real weather data (temperature, UV, precipitation as proxies)
function deriveEcoScores(weather) {
  if (!weather) return { carbonScore: 60, plasticScore: 60, waterScore: 60, overallScore: 60 };
  const temp = weather.temperature_2m || 25;
  const precip = weather.precipitation_sum?.[0] ?? 0;
  const uv = weather.daily?.uv_index_max?.[0] ?? 5;
  // Higher temp → higher water stress; higher UV → higher carbon proxy; lower precip → higher water score
  const waterScore  = Math.min(100, Math.round(20 + temp * 1.5 + Math.max(0, 10 - precip)));
  const carbonScore = Math.min(100, Math.round(30 + uv * 5));
  const plasticScore = Math.min(100, Math.round(40 + temp * 0.8));
  const overallScore = Math.round((waterScore + carbonScore + plasticScore) / 3);
  return { carbonScore, plasticScore, waterScore, overallScore };
}

function getGrade(score) {
  if (score < 35) return { grade: 'A+', color: '#38a169', label: 'Excellent' };
  if (score < 50) return { grade: 'A',  color: '#48bb78', label: 'Good' };
  if (score < 65) return { grade: 'B',  color: '#f0b429', label: 'Moderate' };
  return              { grade: 'C',  color: '#e53e3e', label: 'Needs Improvement' };
}

function ScoreBar({ value }) {
  const c = value < 40 ? '#38a169' : value < 65 ? '#f0b429' : '#e53e3e';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div className="progress-track" style={{ flex: 1 }}>
        <div style={{ height: '100%', borderRadius: 3, background: c, width: `${value}%`, transition: 'width 0.8s' }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color: c, width: 32, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

export default function Sustainability() {
  const [weatherData, setWeatherData] = useState({});
  const [loading, setLoading]         = useState(true);
  const [selected, setSelected]       = useState(DESTINATIONS_ECO[0].name);

  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      const results = await Promise.all(
        DESTINATIONS_ECO.map(async d => {
          try {
            const { data } = await axios.get(
              `https://api.open-meteo.com/v1/forecast?latitude=${d.lat}&longitude=${d.lon}&current=temperature_2m,weathercode,windspeed_10m,precipitation&daily=uv_index_max,precipitation_sum&timezone=auto&forecast_days=1`,
              { timeout: 8000 }
            );
            return { name: d.name, weather: { ...data.current, daily: data.daily, precipitation_sum: data.daily?.precipitation_sum } };
          } catch { return { name: d.name, weather: null }; }
        })
      );
      const map = {};
      results.forEach(r => { map[r.name] = r.weather; });
      setWeatherData(map);
      setLoading(false);
    }
    fetchAll();
  }, []);

  const destData = DESTINATIONS_ECO.map(d => {
    const wx = weatherData[d.name];
    const scores = deriveEcoScores(wx);
    return { ...d, ...scores, weather: wx };
  });

  const sel = destData.find(d => d.name === selected) || destData[0];
  const g = getGrade(sel?.overallScore || 60);

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1600&q=80" alt="sustainability" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 11 · Sustainable Tourism</div>
          <h1 style={s.heroTitle} className="display-font">Eco-Tourism Dashboard</h1>
          <p style={s.heroSub}>Real-time eco scores derived from live weather data (Open-Meteo) — temperature, UV index, precipitation as environmental proxies.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>
        {/* Live data status */}
        <div className="glass-card" style={{ padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 16 }}>🌐</span>
          {loading
            ? <span style={{ fontSize: 13, color: 'var(--teal)' }}>📡 Fetching live environmental data from Open-Meteo...</span>
            : <span style={{ fontSize: 13, color: 'var(--green)' }}>✅ Live data · Temperature, UV Index, Precipitation · {new Date().toLocaleTimeString()}</span>
          }
        </div>

        {/* Global Stats */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Destinations Monitored', value: DESTINATIONS_ECO.length, icon: '🌡️', color: 'var(--gold)' },
            { label: 'Data Source', value: 'Open-Meteo', icon: '🌐', color: 'var(--teal)' },
            { label: 'Best Eco Score', value: loading ? '...' : `${Math.min(...destData.map(d=>d.overallScore))}/100`, icon: '🌿', color: 'var(--green)' },
            { label: 'Highest Risk', value: loading ? '...' : destData.sort((a,b)=>b.overallScore-a.overallScore)[0]?.name, icon: '⚠️', color: '#e53e3e' },
          ].map(k => (
            <div key={k.label} className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: k.color, wordBreak: 'break-word' }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, marginBottom: 32 }}>
            {/* Scores Table */}
            <div className="glass-card" style={{ padding: '28px 32px' }}>
              <div className="section-label" style={{ marginBottom: 20 }}>Live Eco Scores (from real weather data)</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {destData.map(d => {
                  const gr = getGrade(d.overallScore);
                  return (
                    <div key={d.name} style={{ ...s.destRow, ...(selected === d.name ? s.destRowActive : {}) }} onClick={() => setSelected(d.name)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                        <div style={{ ...s.gradeBadge, background: gr.color + '20', color: gr.color, borderColor: gr.color + '44' }}>{gr.grade}</div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>{d.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {gr.label} · {d.weather ? `${d.weather.temperature_2m}°C · ${d.weather.windspeed_10m} km/h wind` : 'No data'}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        {[['Carbon', d.carbonScore], ['Plastic', d.plasticScore], ['Water', d.waterScore]].map(([label, val]) => (
                          <div key={label}>
                            <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 4 }}>{label} Impact</div>
                            <ScoreBar value={val} />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detail Panel */}
            <div className="glass-card" style={{ padding: '28px 24px' }}>
              <div className="section-label" style={{ marginBottom: 16 }}>Live Analysis · {sel?.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ ...s.gradeBadge, background: g.color + '20', color: g.color, borderColor: g.color + '44', width: 52, height: 52, fontSize: 20 }}>{g.grade}</div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>{g.label}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>Overall eco score: {sel?.overallScore}/100</div>
                </div>
              </div>
              {sel?.weather && (
                <div style={{ padding: '12px 14px', background: 'rgba(11,197,234,0.06)', border: '1px solid rgba(11,197,234,0.2)', borderRadius: 10, marginBottom: 16 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--teal)', marginBottom: 6 }}>🌐 Live Weather Data</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                    🌡️ Temp: {sel.weather.temperature_2m}°C<br />
                    💨 Wind: {sel.weather.windspeed_10m} km/h<br />
                    🌧️ Precip: {sel.weather.precipitation} mm<br />
                    ☀️ UV Index: {sel.weather.daily?.uv_index_max?.[0] ?? 'N/A'}
                  </div>
                </div>
              )}
              {[['Carbon Emissions Index', sel?.carbonScore], ['Plastic Waste Index', sel?.plasticScore], ['Water Usage Index', sel?.waterScore], ['Overall Eco Score', sel?.overallScore]].map(([label, val]) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>{label}</div>
                  <ScoreBar value={val || 0} />
                </div>
              ))}
              <div style={{ marginTop: 16, padding: '12px 14px', background: 'rgba(56,161,105,0.08)', border: '1px solid rgba(56,161,105,0.2)', borderRadius: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)', marginBottom: 6 }}>💡 Recommendation</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
                  {(sel?.overallScore || 60) > 60
                    ? 'High environmental impact detected. Implement plastic-free zones and promote eco-certified accommodations.'
                    : 'Good eco performance. Maintain green certifications and expand eco-transport options.'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Eco Tips */}
        <div className="section-label" style={{ marginBottom: 16 }}>Responsible Travel Tips</div>
        <div className="grid-3">
          {ECO_TIPS.map(t => (
            <div key={t.title} className="glass-card" style={{ padding: '22px 24px' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{t.icon}</div>
              <h3 style={{ color: '#fff', fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{t.title}</h3>
              <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.6, marginBottom: 10 }}>{t.desc}</p>
              <span className="badge badge-green">{t.saving}</span>
            </div>
          ))}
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
  destRow: { padding: '16px 18px', borderRadius: 12, border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.2s' },
  destRowActive: { background: 'rgba(240,180,41,0.06)', borderColor: 'rgba(240,180,41,0.3)' },
  gradeBadge: { width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, border: '1px solid', flexShrink: 0 },
};
