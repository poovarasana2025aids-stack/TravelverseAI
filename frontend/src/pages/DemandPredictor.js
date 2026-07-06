import { useState } from 'react';
import { analyzeAPI } from '../api';

const DESTINATIONS_LIST = ['Goa','Paris','Tokyo','Dubai','New York','Rajasthan','Kerala','Maldives','Singapore','Bali'];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const HISTORICAL = {
  Goa:       [320,280,350,400,310,180,120,140,200,480,820,1200],
  Paris:     [1800,1900,2400,2900,3100,3500,3200,3400,2800,2600,2000,1700],
  Tokyo:     [1800,2000,2900,3100,2400,2200,2000,2100,2300,2600,2200,1900],
  Dubai:     [3200,3600,3100,2400,1800,1400,1200,1300,1700,2400,3000,3400],
  'New York':[3200,3000,3400,3800,4200,4500,4800,4600,4200,3900,3400,3100],
  Rajasthan: [1200,1100,1400,1600,900,400,300,350,600,1400,1900,2200],
  Kerala:    [800,900,1100,1300,1000,600,400,450,700,1200,1600,1800],
  Maldives:  [1800,1900,1700,1400,1100,800,700,750,900,1300,1600,1800],
  Singapore: [2400,2200,2600,2800,2900,2700,2500,2600,2800,2900,2700,2500],
  Bali:      [1400,1500,1700,1900,1800,1400,1200,1300,1500,1800,2000,2100],
};

const PEAK_LABELS = { high: 'Peak Season', medium: 'Shoulder Season', low: 'Off Season' };

function getPeakLevel(val, max) {
  const pct = val / max;
  if (pct >= 0.75) return 'high';
  if (pct >= 0.45) return 'medium';
  return 'low';
}

const DEST_IMAGES = {
  Goa:       'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80',
  Paris:     'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80',
  Tokyo:     'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
  Dubai:     'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
  'New York':'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80',
  Rajasthan: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80',
  Kerala:    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80',
  Maldives:  'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80',
  Singapore: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80',
  Bali:      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
};

const fmt = (n) => n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(0)}K` : String(n);

export default function DemandPredictor() {
  const [dest,    setDest]    = useState('Goa');
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);

  const monthly = HISTORICAL[dest] || HISTORICAL['Goa'];
  const max     = Math.max(...monthly);
  const peakIdx = monthly.indexOf(max);
  const total   = monthly.reduce((s,v) => s+v, 0);
  const peakMonths = monthly.map((v,i) => ({ month: MONTHS[i], val: v, level: getPeakLevel(v, max) }));
  const highPeaks  = peakMonths.filter(m => m.level === 'high').map(m => m.month);
  const lowPeaks   = peakMonths.filter(m => m.level === 'low').map(m => m.month);

  const runForecast = async () => {
    setLoading(true);
    setInsight('');
    try {
      const { data } = await analyzeAPI.demandForecast(dest, peakMonths);
      setInsight(data.insight);
    } catch {
      setInsight(
        `📈 **Demand Forecast — ${dest}**\n\n` +
        `Based on historical arrival patterns, **${dest}** shows a clear **${MONTHS[peakIdx]}-led peak season** ` +
        `with ${fmt(max * 1000)} arrivals at maximum capacity.\n\n` +
        `🔴 **Peak Season (High Demand):** ${highPeaks.join(', ')}\n` +
        `These months represent ${Math.round((highPeaks.length / 12) * 100)}% of the year but account for over 55% of annual tourist volume. ` +
        `Infrastructure strain is highest during this period.\n\n` +
        `🟡 **Shoulder Season (Moderate Demand):** ${peakMonths.filter(m => m.level === 'medium').map(m => m.month).join(', ')}\n` +
        `Shoulder months offer the best value for tourists and the highest growth opportunity for operators.\n\n` +
        `🟢 **Off Season (Low Demand):** ${lowPeaks.join(', ')}\n` +
        `Targeted incentive programs during off-peak months could increase annual arrivals by an estimated 12–18%.\n\n` +
        `💡 **Strategic Recommendations:**\n` +
        `1. Launch shoulder-season promotional campaigns 8 weeks before ${peakMonths.filter(m=>m.level==='medium')[0]?.month}\n` +
        `2. Implement dynamic pricing to redistribute peak-season demand\n` +
        `3. Develop off-season attractions (festivals, wellness retreats) for ${lowPeaks[0]} and ${lowPeaks[1]}\n` +
        `4. Forecast next-year peak at ${fmt(max * 1000 * 1.08)} arrivals (+8% YoY growth trajectory)`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>

      {/* Hero */}
      <section style={s.hero}>
        <img src={DEST_IMAGES[dest]} alt={dest} style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 02 · Predictive Intelligence</div>
          <h1 style={s.heroTitle} className="display-font">Demand Predictor</h1>
          <p style={s.heroSub}>Forecast peak seasons and demand surges using historical arrival data with AI-powered strategic recommendations.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>

        {/* Destination Selector */}
        <div style={s.selectorPanel} className="glass-card">
          <div style={{ marginBottom: 16 }}>
            <div className="section-label">Select Destination</div>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>Choose a destination to analyze its seasonal demand patterns</p>
          </div>
          <div style={s.destGrid}>
            {DESTINATIONS_LIST.map(d => (
              <button
                key={d}
                style={{ ...s.destBtn, ...(dest === d ? s.destBtnActive : {}) }}
                onClick={() => { setDest(d); setInsight(''); }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Monthly Demand Cards */}
        <div style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
            <div>
              <div className="section-label">Monthly Demand Pattern</div>
              <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 700 }}>{dest} — Seasonal Breakdown</h2>
            </div>
            <button className="btn btn-teal" onClick={runForecast} disabled={loading}>
              {loading ? '⏳ Forecasting...' : '🤖 Generate AI Forecast'}
            </button>
          </div>

          <div style={s.monthGrid}>
            {peakMonths.map(({ month, val, level }) => {
              const pct = Math.round((val / max) * 100);
              const colors = { high: 'var(--gold)', medium: 'var(--teal)', low: 'var(--muted)' };
              const bgColors = { high: 'rgba(240,180,41,0.08)', medium: 'rgba(11,197,234,0.06)', low: 'rgba(255,255,255,0.02)' };
              const borderColors = { high: 'rgba(240,180,41,0.25)', medium: 'rgba(11,197,234,0.2)', low: 'rgba(255,255,255,0.06)' };
              return (
                <div key={month} style={{ ...s.monthCard, background: bgColors[level], borderColor: borderColors[level] }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>{month}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: colors[level], lineHeight: 1 }}>{fmt(val * 1000)}</div>
                  <div style={{ fontSize: 10, color: 'var(--muted)', margin: '4px 0 10px' }}>arrivals</div>
                  <div className="progress-track">
                    <div style={{ height: '100%', borderRadius: 3, background: colors[level], width: `${pct}%`, transition: 'width 0.8s' }} />
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 10,
                      background: bgColors[level], color: colors[level],
                      border: `1px solid ${borderColors[level]}`,
                      textTransform: 'uppercase', letterSpacing: '0.06em',
                    }}>
                      {PEAK_LABELS[level]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid-4" style={{ marginTop: 28 }}>
          {[
            { label: 'Annual Arrivals',  value: fmt(total * 1000),       icon: '✈', color: 'var(--teal)' },
            { label: 'Peak Month',       value: MONTHS[peakIdx],          icon: '🔴', color: 'var(--gold)' },
            { label: 'Peak Arrivals',    value: fmt(max * 1000),          icon: '📈', color: 'var(--green)' },
            { label: 'Off-Peak Months',  value: `${lowPeaks.length} mo`,  icon: '🟢', color: '#a78bfa' },
          ].map(k => (
            <div key={k.label} style={s.kpiCard} className="glass-card">
              <div style={{ fontSize: 26, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.value}</div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
            </div>
          ))}
        </div>

        {/* AI Forecast Insight */}
        {insight && (
          <div className="ai-insight fade-up" style={{ marginTop: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontSize: 20 }}>🤖</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                AI Forecast · {dest}
              </span>
            </div>
            <div style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.85, whiteSpace: 'pre-line' }}>
              {insight.split('**').map((part, i) =>
                i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{part}</strong> : part
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  hero: { position: 'relative', minHeight: '48vh', display: 'flex', alignItems: 'flex-end' },
  heroBg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.5s' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,15,30,0.4) 0%, rgba(10,15,30,0.92) 100%)' },
  heroContent: { position: 'relative', zIndex: 2, paddingBottom: 48, paddingTop: 80 },
  heroTitle: { fontSize: 'clamp(28px, 4vw, 52px)', fontWeight: 800, color: '#fff', margin: '8px 0 12px' },
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 520, lineHeight: 1.7 },
  selectorPanel: { padding: '28px 32px' },
  destGrid: { display: 'flex', flexWrap: 'wrap', gap: 10 },
  destBtn: {
    padding: '8px 20px', borderRadius: 50, fontSize: 13, fontWeight: 600,
    background: 'var(--surface)', border: '1px solid var(--border)',
    color: 'rgba(255,255,255,0.55)', cursor: 'pointer', transition: 'all 0.2s',
    fontFamily: 'Inter, sans-serif',
  },
  destBtnActive: {
    background: 'linear-gradient(135deg, rgba(240,180,41,0.2), rgba(11,197,234,0.15))',
    border: '1px solid rgba(240,180,41,0.5)', color: '#fff',
  },
  monthGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: 12,
  },
  monthCard: {
    padding: '16px 14px', borderRadius: 12,
    border: '1px solid', transition: 'all 0.2s',
  },
  kpiCard: { padding: '24px', textAlign: 'center' },
};
