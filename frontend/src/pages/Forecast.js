import { useState } from 'react';
import { forecastAPI } from '../api';

const DESTINATIONS = ['Goa','Paris','Tokyo','Dubai','New York','Bangkok','Rome','Barcelona','Phuket','Sydney'];
const fmt = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(0)}K` : Math.round(n).toLocaleString();

export default function Forecast() {
  const [destination, setDestination] = useState('Goa');
  const [periods,     setPeriods]     = useState(12);
  const [forecast,    setForecast]    = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');

  const run = async () => {
    setLoading(true); setError(''); setForecast(null);
    try {
      const { data } = await forecastAPI.predict(destination, periods);
      setForecast(data);
    } catch {
      setError('ML service unavailable. Start the Python service: cd ml-service && python app.py');
    } finally {
      setLoading(false);
    }
  };

  const rows = forecast?.forecast?.map((f) => ({
    date: f.ds.slice(0, 7), predicted: f.yhat, lower: f.yhat_lower, upper: f.yhat_upper,
  })) || [];

  const peak = rows.reduce((max, d) => d.predicted > (max?.predicted || 0) ? d : max, null);
  const avg  = rows.length ? Math.round(rows.reduce((s, r) => s + r.predicted, 0) / rows.length) : 0;

  return (
    <div style={s.page}>
      <section style={{ background: 'linear-gradient(135deg,rgba(10,15,30,1) 0%,rgba(26,34,53,1) 100%)', padding: '80px 0 40px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-label">Module ML · Prophet Model</div>
          <h1 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }} className="display-font">Demand Forecasting</h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', maxWidth: 560 }}>AI-powered tourist inflow predictions using Facebook Prophet time-series model</p>
        </div>
      </section>

      <div style={s.container}>
        {/* Controls */}
        <div className="glass-card" style={s.controlCard}>
          <div style={s.row}>
            <div style={s.group}>
              <label style={s.label}>Select Destination</label>
              <select className="input-dark" value={destination} onChange={(e) => setDestination(e.target.value)} style={{ minWidth: 180 }}>
                {DESTINATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div style={s.group}>
              <label style={s.label}>Forecast Period</label>
              <select className="input-dark" value={periods} onChange={(e) => setPeriods(parseInt(e.target.value))}>
                {[6, 12, 18, 24].map((p) => <option key={p} value={p}>{p} months ahead</option>)}
              </select>
            </div>
            <button className="btn btn-gold" onClick={run} disabled={loading} style={{ alignSelf: 'flex-end', padding: '10px 28px' }}>
              {loading ? 'Running Model...' : 'Generate Forecast'}
            </button>
          </div>
          <div style={s.modelTags}>
            <span className="badge">Prophet Model</span>
            <span className="badge">Yearly Seasonality</span>
            <span className="badge">Trend Detection</span>
            <span className="badge">80% Confidence Interval</span>
          </div>
        </div>

        {error && <div style={{ padding: '12px 16px', background: 'rgba(229,62,62,0.12)', border: '1px solid rgba(229,62,62,0.3)', borderRadius: 10, color: '#fc8181', fontSize: 13, marginBottom: 16 }}>⚠ {error}</div>}

        {forecast && (
          <>
            {/* Summary KPIs */}
            <div className="kpi-grid" style={{ marginBottom: 20 }}>
              {[
                { label: 'Destination',    value: forecast.destination,      color: 'var(--teal)' },
                { label: 'Peak Month',     value: peak?.date || '—',          color: 'var(--gold)' },
                { label: 'Peak Forecast',  value: fmt(peak?.predicted || 0),  color: 'var(--green)' },
                { label: 'Avg Monthly',    value: fmt(avg),                   color: '#a78bfa' },
                { label: 'Periods Ahead',  value: `${periods} months`,        color: '#ec4899' },
              ].map((k) => (
                <div key={k.label} className="glass-card" style={{ ...s.kpi }}>
                  <div style={s.kpiLabel}>{k.label}</div>
                  <div style={{ ...s.kpiValue, color: k.color }}>{k.value}</div>
                </div>
              ))}
            </div>

            {/* Forecast Table */}
            <div className="glass-card">
              <div className="section-header">
                <span className="section-title">📋 Forecast Results — {forecast.destination}</span>
                <span style={{ fontSize: 12, color: '#5a6a7a' }}>Confidence interval: 80%</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Month</th>
                      <th>Predicted Tourists</th>
                      <th>Lower Bound</th>
                      <th>Upper Bound</th>
                      <th>Confidence Range</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => {
                      const range = row.upper - row.lower;
                      const isPeak = row.date === peak?.date;
                      const isAboveAvg = row.predicted > avg;
                      return (
                        <tr key={i} style={{ background: isPeak ? '#fffde7' : 'transparent' }}>
                          <td style={{ color: '#9aabb8' }}>{i + 1}</td>
                          <td><strong>{row.date}</strong></td>
                          <td><strong style={{ color: '#1a3a5c' }}>{fmt(row.predicted)}</strong></td>
                          <td style={{ color: '#5a6a7a' }}>{fmt(row.lower)}</td>
                          <td style={{ color: '#5a6a7a' }}>{fmt(row.upper)}</td>
                          <td style={{ color: '#5a6a7a' }}>±{fmt(Math.round(range / 2))}</td>
                          <td>
                            {isPeak
                              ? <span className="badge badge-gold">🏆 Peak Month</span>
                              : isAboveAvg
                              ? <span className="badge badge-green">Above Avg</span>
                              : <span className="badge" style={{ background: '#eceff1', color: '#546e7a' }}>Below Avg</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Decision Support Note */}
            <div className="alert-info" style={{ marginTop: 20 }}>
              <strong>Decision Support Insight:</strong> Peak tourist inflow predicted in <strong>{peak?.date}</strong> with approximately <strong>{fmt(peak?.predicted || 0)}</strong> arrivals.
              Authorities should plan infrastructure, accommodation capacity, and crowd management measures accordingly.
              Average monthly inflow: <strong>{fmt(avg)}</strong> tourists.
            </div>
          </>
        )}

        {!forecast && !loading && (
          <div className="glass-card" style={s.empty}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📊</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 6 }}>Ready to Generate Forecast</p>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>
              Select a destination and forecast period, then click <strong>Generate Forecast</strong>.<br />
              Requires the ML service running on port 8000.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page:        { paddingTop: 68, minHeight: '100vh', background: 'var(--ink)' },
  container:   { maxWidth: 1100, margin: '0 auto', padding: '32px 28px 80px' },
  controlCard: { padding: '20px 24px', marginBottom: 20 },
  row:         { display: 'flex', gap: 20, alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 16 },
  group:       { display: 'flex', flexDirection: 'column', gap: 5 },
  label:       { fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' },
  modelTags:   { display: 'flex', gap: 8, flexWrap: 'wrap' },
  kpi:         { padding: '14px 18px' },
  kpiLabel:    { fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 },
  kpiValue:    { fontSize: 20, fontWeight: 700 },
  empty:       { padding: '60px 24px', textAlign: 'center' },
};
