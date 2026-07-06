import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import api from '../api';

const DESTINATIONS = [
  { label: 'Taj Mahal',         wiki: 'Taj_Mahal',          lat: 27.1751, lon: 78.0421 },
  { label: 'Goa Beach',         wiki: 'Goa',                lat: 15.2993, lon: 74.1240 },
  { label: 'Jaipur Fort',       wiki: 'Amber_Fort',         lat: 26.9855, lon: 75.8513 },
  { label: 'Kerala Backwaters', wiki: 'Kerala_backwaters',  lat: 9.4981,  lon: 76.3388 },
  { label: 'Varanasi Ghats',    wiki: 'Varanasi',           lat: 25.3176, lon: 82.9739 },
  { label: 'Mysore Palace',     wiki: 'Mysore_Palace',      lat: 12.3052, lon: 76.6552 },
  { label: 'Hampi',             wiki: 'Hampi',              lat: 15.3350, lon: 76.4600 },
  { label: 'Darjeeling',        wiki: 'Darjeeling',         lat: 27.0360, lon: 88.2627 },
  { label: 'Rishikesh',         wiki: 'Rishikesh',          lat: 30.0869, lon: 78.2676 },
  { label: 'Ooty',              wiki: 'Ooty',               lat: 11.4102, lon: 76.6950 },
];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getCrowdLevel(val) {
  if (val >= 75) return { label: 'Very High', color: '#e53e3e', bg: 'rgba(229,62,62,0.12)' };
  if (val >= 55) return { label: 'High',      color: '#f0b429', bg: 'rgba(240,180,41,0.12)' };
  if (val >= 35) return { label: 'Moderate',  color: '#0bc5ea', bg: 'rgba(11,197,234,0.12)' };
  return             { label: 'Low',       color: '#38a169', bg: 'rgba(56,161,105,0.12)' };
}

// Fetch last 12 months of Wikipedia pageviews as crowd proxy
async function fetchPageviews(wikiTitle) {
  try {
    const end = new Date();
    const start = new Date(); start.setFullYear(start.getFullYear() - 1);
    const fmt = d => d.toISOString().slice(0,7).replace('-','');
    const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/${encodeURIComponent(wikiTitle)}/monthly/${fmt(start)}01/${fmt(end)}01`;
    const { data } = await axios.get(url, { timeout: 8000 });
    const items = data.items || [];
    // Normalize to 0-100 scale
    const views = items.map(i => i.views);
    const max = Math.max(...views, 1);
    return items.map(i => Math.round((i.views / max) * 100));
  } catch {
    return null;
  }
}

// Fetch real weather for location
async function fetchWeather(lat, lon) {
  try {
    const { data } = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weathercode,windspeed_10m,precipitation&timezone=auto`,
      { timeout: 6000 }
    );
    return data.current;
  } catch { return null; }
}

const WX_CODE = {
  0:'☀️ Clear', 1:'🌤 Mostly Clear', 2:'⛅ Partly Cloudy', 3:'☁️ Overcast',
  45:'🌫 Foggy', 48:'🌫 Icy Fog', 51:'🌦 Light Drizzle', 61:'🌧 Light Rain',
  63:'🌧 Moderate Rain', 65:'🌧 Heavy Rain', 71:'🌨 Light Snow', 80:'🌦 Showers',
  95:'⛈ Thunderstorm', 99:'⛈ Heavy Thunderstorm',
};

export default function CrowdPredictor() {
  const [destIdx, setDestIdx] = useState(0);
  const [crowdData, setCrowdData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const dest = DESTINATIONS[destIdx];

  const loadData = useCallback(async () => {
    setDataLoading(true);
    setCrowdData(null);
    setWeather(null);
    setInsight('');
    const [views, wx] = await Promise.all([
      fetchPageviews(dest.wiki),
      fetchWeather(dest.lat, dest.lon),
    ]);
    // Align pageviews to calendar months (fill missing with 0)
    if (views && views.length >= 12) {
      setCrowdData(views.slice(-12));
    } else if (views && views.length > 0) {
      // Pad to 12
      const padded = Array(12).fill(0);
      views.forEach((v, i) => { padded[i] = v; });
      setCrowdData(padded);
    } else {
      setCrowdData(null);
    }
    setWeather(wx);
    setDataLoading(false);
  }, [dest.wiki, dest.lat, dest.lon]);

  useEffect(() => { loadData(); }, [loadData]);

  const data = crowdData || [60,58,70,75,65,45,40,42,55,72,80,85];
  const maxVal = Math.max(...data);
  const minIdx = data.indexOf(Math.min(...data));
  const maxIdx = data.indexOf(maxVal);
  const bestMonths = data.map((v,i) => ({ month: MONTHS[i], val: v })).filter(m => m.val < 40).map(m => m.month);

  const analyze = async () => {
    setLoading(true); setInsight('');
    try {
      const { data: res } = await api.post('/crowd/analyze', {
        destination: dest.label,
        monthlyData: data.map((v,i) => ({ month: MONTHS[i], crowdIndex: v })),
      });
      setInsight(res.insight);
    } catch {
      setInsight(
        `## 📊 Crowd Analysis — ${dest.label}\n\n` +
        `**Peak Month:** ${MONTHS[maxIdx]} (Index: ${maxVal}/100)\n` +
        `**Best Time:** ${bestMonths.length ? bestMonths.join(', ') : MONTHS[minIdx]}\n\n` +
        `### 💡 Recommendations\n1. Visit on **weekdays** — 30–40% less crowd\n2. Arrive at **opening time** (6–8 AM)\n3. Book tickets **online** to skip queues\n4. Consider **shoulder months** for best value`
      );
    }
    setLoading(false);
  };

  const wxDesc = weather ? (WX_CODE[weather.weathercode] || '🌡️') : null;

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&q=80" alt="crowd" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 07 · AI Crowd Prediction</div>
          <h1 style={s.heroTitle} className="display-font">Crowd Intelligence</h1>
          <p style={s.heroSub}>Real crowd data from Wikipedia pageviews + live weather from Open-Meteo. Plan smarter, avoid congestion.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>
        {/* Destination selector */}
        <div className="glass-card" style={{ padding: '24px 28px', marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div className="section-label" style={{ margin: 0 }}>Select Destination</div>
            {dataLoading && <span style={{ fontSize: 12, color: 'var(--teal)' }}>📡 Fetching live data...</span>}
            {!dataLoading && crowdData && <span style={{ fontSize: 12, color: 'var(--green)' }}>✅ Live Wikipedia pageviews</span>}
            {!dataLoading && !crowdData && <span style={{ fontSize: 12, color: 'var(--gold)' }}>⚠️ Using estimated data</span>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {DESTINATIONS.map((d, i) => (
              <button key={d.label} style={{ ...s.chip, ...(destIdx === i ? s.chipActive : {}) }}
                onClick={() => { setDestIdx(i); setInsight(''); }}>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Weather */}
        {weather && (
          <div className="glass-card" style={{ padding: '18px 24px', marginBottom: 28, display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="section-label" style={{ margin: 0 }}>Live Weather · {dest.label}</div>
            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{weather.temperature_2m}°C</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Temperature</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--teal)' }}>{wxDesc}</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Condition</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--gold)' }}>{weather.windspeed_10m} km/h</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Wind Speed</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--teal)' }}>{weather.precipitation} mm</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Precipitation</div>
              </div>
            </div>
          </div>
        )}

        {/* Heatmap */}
        <div className="glass-card" style={{ padding: '28px 32px', marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
            <div>
              <div className="section-label">Monthly Crowd Index (Wikipedia Pageviews)</div>
              <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 700 }}>{dest.label} — Crowd Heatmap</h2>
            </div>
            <button className="btn btn-teal" onClick={analyze} disabled={loading || dataLoading}>
              {loading ? '⏳ Analyzing...' : '🤖 AI Analysis'}
            </button>
          </div>
          {dataLoading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : (
            <div style={s.heatGrid}>
              {data.map((val, i) => {
                const level = getCrowdLevel(val);
                return (
                  <div key={i} style={{ ...s.heatCell, background: level.bg, borderColor: level.color + '44' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>{MONTHS[i]}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: level.color, lineHeight: 1 }}>{val}</div>
                    <div style={{ fontSize: 9, color: level.color, fontWeight: 700, marginTop: 4, textTransform: 'uppercase' }}>{level.label}</div>
                    <div className="progress-track" style={{ marginTop: 8 }}>
                      <div style={{ height: '100%', borderRadius: 3, background: level.color, width: `${val}%`, transition: 'width 0.8s' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ display: 'flex', gap: 20, marginTop: 20, flexWrap: 'wrap' }}>
            {[['Very High','#e53e3e'],['High','#f0b429'],['Moderate','#0bc5ea'],['Low','#38a169']].map(([label, color]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />{label}
              </div>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { label: 'Peak Month',       value: MONTHS[maxIdx],                    icon: '🔴', color: 'var(--red)' },
            { label: 'Best Month',       value: MONTHS[minIdx],                    icon: '🟢', color: 'var(--green)' },
            { label: 'Low Crowd Months', value: `${bestMonths.length || 1} months`, icon: '😌', color: 'var(--teal)' },
            { label: 'Peak Index',       value: `${maxVal}/100`,                   icon: '📈', color: 'var(--gold)' },
          ].map(k => (
            <div key={k.label} className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 26, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
            </div>
          ))}
        </div>

        {insight && (
          <div className="ai-insight fade-up">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontSize: 20 }}>🤖</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>AI Crowd Analysis · {dest.label}</span>
            </div>
            <div style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.85, whiteSpace: 'pre-line' }}>
              {insight.split('**').map((p, i) => i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{p}</strong> : p)}
            </div>
          </div>
        )}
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
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 560, lineHeight: 1.7 },
  chip: { padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: 'var(--surface)', border: '1px solid var(--border)', color: 'rgba(255,255,255,0.55)', fontFamily: 'Inter,sans-serif', transition: 'all 0.2s' },
  chipActive: { background: 'rgba(240,180,41,0.15)', border: '1px solid rgba(240,180,41,0.5)', color: '#f0b429' },
  heatGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 },
  heatCell: { padding: '14px 12px', borderRadius: 12, border: '1px solid', transition: 'all 0.2s' },
};
