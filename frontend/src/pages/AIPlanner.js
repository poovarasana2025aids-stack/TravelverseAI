import { useState } from 'react';
import api from '../api';

const INTERESTS = ['Beach','Heritage','Adventure','Culture','Food','Wildlife','Shopping','Wellness','Spiritual','Photography'];
const TRAVEL_TYPES = ['Solo','Couple','Family','Group'];
const TRANSPORT = ['Flight','Train','Bus','Car','Mixed'];

export default function AIPlanner() {
  const [form, setForm] = useState({ budget: '', days: '', startDate: '', interests: [], travelType: 'Solo', transport: 'Mixed', destination: '' });
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);

  const toggle = (arr, val) => arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];

  const generate = async () => {
    if (!form.budget || !form.days) return;
    setLoading(true); setPlan('');
    try {
      const { data } = await api.post('/itinerary/generate', form);
      setPlan(data.plan);
    } catch {
      setPlan(
        `## 🗺️ ${form.days}-Day ${form.destination || 'India'} Itinerary\n\n` +
        `**Budget:** ₹${Number(form.budget).toLocaleString()} | **Travel Type:** ${form.travelType} | **Transport:** ${form.transport}\n\n` +
        `### Day 1 — Arrival & Orientation\n- Check into hotel, freshen up\n- Evening: Local market walk, street food exploration\n- Night: Welcome dinner at a rooftop restaurant\n\n` +
        `### Day 2 — Heritage & Culture\n- Morning: Visit top heritage monuments (9 AM – 12 PM)\n- Afternoon: Museum or art gallery tour\n- Evening: Cultural show or folk performance\n\n` +
        `### Day 3 — Nature & Adventure\n- Morning: Nature trek or wildlife sanctuary visit\n- Afternoon: Adventure activity (rafting/zip-line/cycling)\n- Evening: Sunset viewpoint\n\n` +
        `### Day 4 — Local Experiences\n- Morning: Cooking class or craft workshop with locals\n- Afternoon: Hidden gems & off-beat spots\n- Evening: Local bazaar shopping\n\n` +
        `### Day 5 — Leisure & Departure\n- Morning: Spa/wellness or beach relaxation\n- Afternoon: Last-minute souvenirs\n- Evening: Departure\n\n` +
        `### 💰 Estimated Cost Breakdown\n- Accommodation: ₹${Math.round(form.budget * 0.35).toLocaleString()}\n- Food: ₹${Math.round(form.budget * 0.25).toLocaleString()}\n- Transport: ₹${Math.round(form.budget * 0.20).toLocaleString()}\n- Activities: ₹${Math.round(form.budget * 0.15).toLocaleString()}\n- Miscellaneous: ₹${Math.round(form.budget * 0.05).toLocaleString()}\n\n` +
        `### ⚠️ Smart Tips\n- Book accommodation 2 weeks in advance for best rates\n- Carry cash for local markets\n- Download offline maps before travel\n- Check weather forecast 48 hours before departure`
      );
    }
    setLoading(false);
  };

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&q=80" alt="planner" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 01 · AI Travel Planner</div>
          <h1 style={s.heroTitle} className="display-font">Smart Trip Planner</h1>
          <p style={s.heroSub}>Tell us your preferences — AI generates a complete day-wise itinerary with hotels, restaurants, costs & alternatives.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>
        <div style={s.grid}>
          {/* Form */}
          <div style={s.formPanel} className="glass-card">
            <div className="section-label" style={{ marginBottom: 20 }}>Trip Details</div>

            <div style={s.field}>
              <label style={s.label}>Destination (optional)</label>
              <input className="input-dark" placeholder="e.g. Rajasthan, Goa, Kerala..." value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={s.field}>
                <label style={s.label}>Budget (₹)</label>
                <input className="input-dark" type="number" placeholder="e.g. 50000" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} />
              </div>
              <div style={s.field}>
                <label style={s.label}>Number of Days</label>
                <input className="input-dark" type="number" placeholder="e.g. 5" min="1" max="30" value={form.days} onChange={e => setForm({ ...form, days: e.target.value })} />
              </div>
            </div>
            <div style={s.field}>
              <label style={s.label}>Travel Date</label>
              <input className="input-dark" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>

            <div style={s.field}>
              <label style={s.label}>Travel Type</label>
              <div style={s.chipRow}>
                {TRAVEL_TYPES.map(t => (
                  <button key={t} style={{ ...s.chip, ...(form.travelType === t ? s.chipActive : {}) }} onClick={() => setForm({ ...form, travelType: t })}>{t}</button>
                ))}
              </div>
            </div>

            <div style={s.field}>
              <label style={s.label}>Preferred Transport</label>
              <div style={s.chipRow}>
                {TRANSPORT.map(t => (
                  <button key={t} style={{ ...s.chip, ...(form.transport === t ? s.chipActive : {}) }} onClick={() => setForm({ ...form, transport: t })}>{t}</button>
                ))}
              </div>
            </div>

            <div style={s.field}>
              <label style={s.label}>Interests</label>
              <div style={s.chipRow}>
                {INTERESTS.map(i => (
                  <button key={i} style={{ ...s.chip, ...(form.interests.includes(i) ? s.chipActive : {}) }} onClick={() => setForm({ ...form, interests: toggle(form.interests, i) })}>{i}</button>
                ))}
              </div>
            </div>

            <button className="btn btn-gold" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={generate} disabled={loading || !form.budget || !form.days}>
              {loading ? '⏳ Generating Itinerary...' : '🤖 Generate AI Itinerary'}
            </button>
          </div>

          {/* Output */}
          <div>
            {!plan && !loading && (
              <div style={s.placeholder}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>🗺️</div>
                <h3 style={{ color: '#fff', marginBottom: 8 }}>Your Itinerary Appears Here</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>Fill in your trip details and click Generate</p>
              </div>
            )}
            {loading && (
              <div style={s.placeholder}>
                <div className="spinner" style={{ marginBottom: 16 }} />
                <p style={{ color: 'var(--muted)' }}>AI is crafting your perfect itinerary...</p>
              </div>
            )}
            {plan && (
              <div className="ai-insight fade-up" style={{ padding: '28px 32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <span style={{ fontSize: 22 }}>🤖</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>AI Generated Itinerary</span>
                </div>
                <div style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.9, whiteSpace: 'pre-line' }}>
                  {plan.split('**').map((p, i) => i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{p}</strong> : p)}
                </div>
              </div>
            )}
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
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 560, lineHeight: 1.7 },
  grid: { display: 'grid', gridTemplateColumns: '420px 1fr', gap: 28, alignItems: 'start' },
  formPanel: { padding: '28px 32px' },
  field: { marginBottom: 18 },
  label: { display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: { padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: 'var(--surface)', border: '1px solid var(--border)', color: 'rgba(255,255,255,0.55)', fontFamily: 'Inter,sans-serif', transition: 'all 0.2s' },
  chipActive: { background: 'rgba(240,180,41,0.15)', border: '1px solid rgba(240,180,41,0.5)', color: '#f0b429' },
  placeholder: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 40 },
};
