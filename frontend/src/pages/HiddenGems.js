import { useState, useEffect } from 'react';
import axios from 'axios';

const GEMS_QUERY = [
  { name: 'Ziro Valley', state: 'Arunachal Pradesh', type: 'Eco-Tourism', tag: '🌿 Tribal', crowd: 'Low', best: 'Mar–Oct' },
  { name: 'Majuli', state: 'Assam', type: 'Heritage', tag: '🏝️ Island', crowd: 'Low', best: 'Oct–Mar' },
  { name: 'Spiti Valley', state: 'Himachal Pradesh', type: 'Adventure', tag: '⛰️ Mountain', crowd: 'Medium', best: 'Jun–Sep' },
  { name: 'Mawlynnong', state: 'Meghalaya', type: 'Eco-Tourism', tag: '🌳 Village', crowd: 'Low', best: 'Oct–May' },
  { name: 'Dholavira', state: 'Gujarat', type: 'Heritage', tag: '🏛️ Ancient', crowd: 'Low', best: 'Nov–Feb' },
  { name: 'Chopta, Uttarakhand', state: 'Uttarakhand', type: 'Adventure', tag: '🏔️ Trek', crowd: 'Low', best: 'Apr–Jun' },
  { name: 'Hampi', state: 'Karnataka', type: 'Heritage', tag: '🏯 Ruins', crowd: 'Medium', best: 'Oct–Feb' },
  { name: 'Dzukou Valley', state: 'Nagaland', type: 'Eco-Tourism', tag: '🌸 Flowers', crowd: 'Low', best: 'Jun–Sep' },
  { name: 'Chettinad', state: 'Tamil Nadu', type: 'Cultural', tag: '🍛 Culinary', crowd: 'Low', best: 'Nov–Feb' },
];

const TYPES = ['All', 'Eco-Tourism', 'Heritage', 'Adventure', 'Cultural'];
const CROWD_COLOR = { Low: 'var(--green)', Medium: 'var(--gold)', High: 'var(--red)' };

async function fetchWikiData(name) {
  try {
    const search = await axios.get(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`,
      { timeout: 6000 }
    );
    return {
      desc: search.data.extract?.split('.').slice(0, 2).join('.') + '.' || '',
      img: search.data.thumbnail?.source || null,
    };
  } catch {
    return { desc: '', img: null };
  }
}

const FALLBACK_IMGS = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
  'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=600&q=80',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&q=80',
  'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&q=80',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80',
  'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80',
  'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80',
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80',
];

export default function HiddenGems() {
  const [gems, setGems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Load base list immediately, then enrich with Wikipedia data
    setGems(GEMS_QUERY.map((g, i) => ({ ...g, desc: 'Loading...', img: FALLBACK_IMGS[i % FALLBACK_IMGS.length] })));
    setLoading(false);

    // Enrich each gem with real Wikipedia data in background
    GEMS_QUERY.forEach(async (g, i) => {
      const wiki = await fetchWikiData(g.name);
      setGems(prev => prev.map((item, idx) =>
        idx === i ? {
          ...item,
          desc: wiki.desc || item.desc,
          img: wiki.img || item.img,
        } : item
      ));
    });
  }, []);

  const filtered = gems.filter(g =>
    (filter === 'All' || g.type === filter) &&
    (!search || g.name.toLowerCase().includes(search.toLowerCase()) || g.state.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1600&q=80" alt="hidden gems" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 04 · Hidden Gems Discovery</div>
          <h1 style={s.heroTitle} className="display-font">Discover India's Hidden Gems</h1>
          <p style={s.heroSub}>Beyond the tourist trail — real descriptions from Wikipedia. Rural, eco, tribal & heritage destinations that deserve your attention.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Hidden Destinations', value: gems.length, icon: '💎', color: 'var(--gold)' },
            { label: 'Low Crowd Spots', value: gems.filter(g => g.crowd === 'Low').length, icon: '🌿', color: 'var(--green)' },
            { label: 'States Covered', value: [...new Set(gems.map(g => g.state))].length, icon: '🗺️', color: 'var(--teal)' },
            { label: 'Tourism Types', value: TYPES.length - 1, icon: '🏷️', color: '#a78bfa' },
          ].map(k => (
            <div key={k.label} className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: k.color }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
            </div>
          ))}
        </div>

        <div style={s.filterBar} className="glass-card">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input className="input-dark" placeholder="Search destinations or states..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 260 }} />
            {TYPES.map(t => (
              <button key={t} style={{ ...s.chip, ...(filter === t ? s.chipActive : {}) }} onClick={() => setFilter(t)}>{t}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <div style={s.grid}>
            {filtered.map((gem, i) => (
              <div key={gem.name} className="glass-card" style={s.card}>
                <div style={s.imgWrap}>
                  <img src={gem.img} alt={gem.name} style={s.img} loading="lazy"
                    onError={e => { e.target.src = FALLBACK_IMGS[i % FALLBACK_IMGS.length]; }} />
                  <div style={s.imgOverlay} />
                  <span style={s.tagBadge}>{gem.tag}</span>
                </div>
                <div style={s.body}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <h3 style={s.name}>{gem.name}</h3>
                      <p style={s.state}>📍 {gem.state}</p>
                    </div>
                    <span style={{ ...s.crowdBadge, color: CROWD_COLOR[gem.crowd], borderColor: CROWD_COLOR[gem.crowd] + '44', background: CROWD_COLOR[gem.crowd] + '15' }}>
                      {gem.crowd} Crowd
                    </span>
                  </div>
                  <p style={s.desc}>{gem.desc === 'Loading...' ? <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}>Fetching from Wikipedia...</span> : gem.desc}</p>
                  <div style={s.footer}>
                    <span className="badge badge-teal">{gem.type}</span>
                    <span style={{ fontSize: 11, color: 'var(--muted)' }}>🗓 Best: {gem.best}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>No destinations match your filter.</div>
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
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 600, lineHeight: 1.7 },
  filterBar: { padding: '18px 24px', marginBottom: 28 },
  chip: { padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: 'var(--surface)', border: '1px solid var(--border)', color: 'rgba(255,255,255,0.55)', fontFamily: 'Inter,sans-serif', transition: 'all 0.2s' },
  chipActive: { background: 'rgba(240,180,41,0.15)', border: '1px solid rgba(240,180,41,0.5)', color: '#f0b429' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  card: { overflow: 'hidden', transition: 'all 0.3s' },
  imgWrap: { position: 'relative', height: 180, overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' },
  imgOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(10,15,30,0.7) 100%)' },
  tagBadge: { position: 'absolute', top: 12, left: 12, fontSize: 11, fontWeight: 700, background: 'rgba(10,15,30,0.8)', color: '#f0b429', padding: '3px 10px', borderRadius: 20, backdropFilter: 'blur(8px)' },
  body: { padding: '18px 20px 20px' },
  name: { fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 2 },
  state: { fontSize: 12, color: 'var(--muted)' },
  crowdBadge: { fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 10, border: '1px solid', whiteSpace: 'nowrap' },
  desc: { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, margin: '10px 0 14px' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
};
