import { useState, useEffect } from 'react';
import axios from 'axios';

const TYPES = ['All', 'Guide', 'Homestay', 'Artisan', 'Restaurant', 'Activity'];
const TYPE_ICONS = { Guide: '🧭', Homestay: '🏡', Artisan: '🎨', Restaurant: '🍽️', Activity: '🏄', All: '🌍' };
const TYPE_COLOR = { Guide: '#f0b429', Homestay: '#38a169', Artisan: '#ec4899', Restaurant: '#f97316', Activity: '0bc5ea' };

function buildOverpassQuery(lat, lng, radius = 5000) {
  const a = `(around:${radius},${lat},${lng})`;
  return `[out:json][timeout:15];(
    node["tourism"="guest_house"]${a};
    node["tourism"="hostel"]${a};
    node["tourism"="hotel"]${a};
    node["tourism"="camp_site"]${a};
    node["shop"="art"]${a};
    node["shop"="craft"]${a};
    node["shop"="gift"]${a};
    node["shop"="antiques"]${a};
    node["amenity"="restaurant"]["cuisine"~"indian|local|regional",i]${a};
    node["leisure"="adventure_park"]${a};
    node["tourism"="information"]${a};
    node["amenity"="arts_centre"]${a};
  );out 80;`;
}

function categorize(tags) {
  if (tags.tourism === 'guest_house' || tags.tourism === 'hostel') return 'Homestay';
  if (tags.shop === 'art' || tags.shop === 'craft' || tags.shop === 'gift' || tags.shop === 'antiques') return 'Artisan';
  if (tags.amenity === 'restaurant') return 'Restaurant';
  if (tags.leisure === 'adventure_park') return 'Activity';
  if (tags.tourism === 'information' || tags.amenity === 'arts_centre') return 'Guide';
  return 'Activity';
}

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [filter, setFilter]     = useState('All');
  const [search, setSearch]     = useState('');
  const [location, setLocation] = useState(null);
  const [locName, setLocName]   = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => fetchNearby(pos.coords.latitude, pos.coords.longitude),
        () => fetchNearby(28.6139, 77.2090) // fallback: New Delhi
      , { timeout: 6000 });
    } else {
      fetchNearby(28.6139, 77.2090);
    }
  }, []); // eslint-disable-line

  async function fetchNearby(lat, lng) {
    setLoading(true); setError('');
    setLocation({ lat, lng });
    try {
      const [geoRes] = await Promise.allSettled([
        axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`, { timeout: 5000 }),
      ]);
      if (geoRes.status === 'fulfilled') {
        const d = geoRes.value.data;
        setLocName([d.locality || d.city, d.principalSubdivision, d.countryName].filter(Boolean).join(', '));
      }
    } catch {}

    const query = buildOverpassQuery(lat, lng, 5000);
    let elements = [];
    try {
      const { data } = await axios.post(
        'https://overpass-api.de/api/interpreter',
        `data=${encodeURIComponent(query)}`,
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 15000 }
      );
      elements = data.elements || [];
    } catch {
      try {
        const { data } = await axios.post(
          'https://lz4.overpass-api.de/api/interpreter',
          `data=${encodeURIComponent(query)}`,
          { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 12000 }
        );
        elements = data.elements || [];
      } catch { setError('Could not load nearby businesses. Check your connection.'); }
    }

    const seen = new Set();
    const parsed = elements
      .map(el => {
        const tags = el.tags || {};
        const name = tags.name || tags['name:en'];
        if (!name) return null;
        const key = name.toLowerCase();
        if (seen.has(key)) return null;
        seen.add(key);
        const type = categorize(tags);
        return {
          id: el.id, name, type,
          lat: el.lat, lng: el.lon,
          dist: haversine(lat, lng, el.lat, el.lon),
          address: [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', '),
          phone: tags.phone || tags['contact:phone'] || '',
          website: tags.website || '',
          cuisine: tags.cuisine || '',
          opening: tags.opening_hours || '',
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 60);

    setListings(parsed);
    if (parsed.length === 0 && !error) setError('No local businesses found nearby. Try a different location.');
    setLoading(false);
  }

  const filtered = listings.filter(l =>
    (filter === 'All' || l.type === filter) &&
    (!search || l.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&q=80" alt="marketplace" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 10 · Local Economy Marketplace</div>
          <h1 style={s.heroTitle} className="display-font">Support Local Communities</h1>
          <p style={s.heroSub}>Real local businesses near you — fetched live from OpenStreetMap. Homestays, artisans, restaurants, guides & more.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>
        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { label: 'Nearby Businesses', value: listings.length, icon: '🏪', color: 'var(--gold)' },
            { label: 'Your Location', value: locName ? locName.split(',')[0] : '...', icon: '📍', color: 'var(--teal)' },
            { label: 'Radius', value: '5 km', icon: '🗺️', color: 'var(--green)' },
            { label: 'Data Source', value: 'OpenStreetMap', icon: '🌐', color: '#a78bfa' },
          ].map(k => (
            <div key={k.label} className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{k.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: k.color, wordBreak: 'break-word' }}>{k.value}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="glass-card" style={{ padding: '18px 24px', marginBottom: 28 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input className="input-dark" placeholder="Search businesses..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 240 }} />
            {TYPES.map(t => (
              <button key={t} style={{ ...s.chip, ...(filter === t ? s.chipActive : {}) }} onClick={() => setFilter(t)}>
                {TYPE_ICONS[t]} {t}
              </button>
            ))}
            <button className="btn btn-ghost" style={{ marginLeft: 'auto', fontSize: 12 }}
              onClick={() => location && fetchNearby(location.lat, location.lng)}>
              🔄 Refresh
            </button>
          </div>
        </div>

        {loading && <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /><p style={{ color: 'var(--muted)', marginTop: 16 }}>Fetching real businesses from OpenStreetMap...</p></div>}
        {error && !loading && <div style={{ textAlign: 'center', padding: 40, color: 'var(--red)' }}>{error}</div>}

        {!loading && !error && (
          <div style={s.grid}>
            {filtered.map(l => {
              const color = TYPE_COLOR[l.type] || '#f0b429';
              return (
                <div key={l.id} className="glass-card" style={{ ...s.card, ...(selected?.id === l.id ? { borderColor: color } : {}) }}
                  onClick={() => setSelected(selected?.id === l.id ? null : l)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color, background: color + '15', border: `1px solid ${color}33`, padding: '2px 8px', borderRadius: 10 }}>
                        {TYPE_ICONS[l.type]} {l.type}
                      </span>
                      <h3 style={{ color: '#fff', fontSize: 15, fontWeight: 700, margin: '6px 0 2px' }}>{l.name}</h3>
                      {l.address && <p style={{ color: 'var(--muted)', fontSize: 11 }}>📍 {l.address}</p>}
                      {l.cuisine && <p style={{ color: 'var(--muted)', fontSize: 11 }}>🍽️ {l.cuisine}</p>}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 10 }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: l.dist < 2 ? 'var(--green)' : 'var(--gold)' }}>
                        {l.dist < 1 ? `${(l.dist*1000).toFixed(0)}m` : `${l.dist.toFixed(1)}km`}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--muted)' }}>away</div>
                    </div>
                  </div>
                  {l.opening && <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>🕐 {l.opening}</p>}
                  {selected?.id === l.id && (
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4, display: 'flex', gap: 8, flexWrap: 'wrap' }} className="fade-up">
                      {l.phone && <a href={`tel:${l.phone}`} className="btn btn-teal" style={{ fontSize: 12, padding: '7px 14px' }}>📞 Call</a>}
                      {l.website && <a href={l.website} target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ fontSize: 12, padding: '7px 14px' }}>🌐 Website</a>}
                      <a href={`https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`} target="_blank" rel="noreferrer" className="btn btn-gold" style={{ fontSize: 12, padding: '7px 14px' }}>🗺️ Directions</a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {!loading && filtered.length === 0 && listings.length > 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No results for this filter.</div>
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
  chip: { padding: '7px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: 'var(--surface)', border: '1px solid var(--border)', color: 'rgba(255,255,255,0.55)', fontFamily: 'Inter,sans-serif', transition: 'all 0.2s' },
  chipActive: { background: 'rgba(240,180,41,0.15)', border: '1px solid rgba(240,180,41,0.5)', color: '#f0b429' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 },
  card: { padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid var(--border)' },
};
