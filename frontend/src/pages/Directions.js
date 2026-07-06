import { useState, useCallback, useEffect, useTransition, useMemo } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const PLACE_TYPES = [
  { label: '🌍 All',          value: 'all' },
  { label: '🏛️ Attractions', value: 'attraction' },
  { label: '🌳 Parks',        value: 'park' },
  { label: '⛰️ Nature',       value: 'nature' },
  { label: '🛕 Temples',      value: 'temple' },
  { label: '✝️ Churches',     value: 'church' },
  { label: '🕌 Mosques',      value: 'mosque' },
  { label: '🏖️ Beaches',      value: 'beach' },
  { label: '🏔️ Mountains',    value: 'mountain' },
  { label: '🌊 Rivers/Lakes', value: 'water' },
  { label: '🎢 Amusement',    value: 'amusement' },
  { label: '💧 Water Parks',  value: 'waterpark' },
  { label: '🏕️ Camping',      value: 'camping' },
  { label: '🏟️ Stadiums',     value: 'stadium' },
  { label: '🏛️ Museums',      value: 'museum' },
  { label: '🌿 Gardens',      value: 'garden' },
  { label: '🦁 Zoo',          value: 'zoo' },
];

const CATEGORY_COLORS = {
  attraction: '#f0b429', park: '#38a169', nature: '#48bb78', temple: '#f97316',
  church: '#a78bfa', mosque: '#10b981', beach: '#0bc5ea', mountain: '#6366f1',
  water: '#3b82f6', amusement: '#f56565', waterpark: '#06b6d4', camping: '#84cc16',
  stadium: '#8b5cf6', museum: '#ec4899', garden: '#22c55e', zoo: '#ed8936',
};

function buildQuery(lat, lng, radius, type) {
  const a = `(around:${radius},${lat},${lng})`;
  const single = {
    attraction: `[out:json][timeout:15];(node["tourism"="attraction"]${a};node["historic"]${a};node["tourism"="viewpoint"]${a};);out 200;`,
    park:       `[out:json][timeout:15];(node["leisure"="park"]${a};node["leisure"="nature_reserve"]${a};);out 200;`,
    nature:     `[out:json][timeout:15];(node["natural"="peak"]${a};node["natural"="hill"]${a};node["natural"="cliff"]${a};node["natural"="waterfall"]${a};node["natural"="cave_entrance"]${a};);out 200;`,
    temple:     `[out:json][timeout:15];(node["amenity"="place_of_worship"]["religion"!="christian"]["religion"!="muslim"]${a};node["building"="temple"]${a};node["building"="shrine"]${a};);out 150;`,
    church:     `[out:json][timeout:15];(node["amenity"="place_of_worship"]["religion"="christian"]${a};node["building"="church"]${a};);out 150;`,
    mosque:     `[out:json][timeout:15];(node["amenity"="place_of_worship"]["religion"="muslim"]${a};node["building"="mosque"]${a};);out 150;`,
    beach:      `[out:json][timeout:15];(node["natural"="beach"]${a};node["leisure"="beach_resort"]${a};);out 200;`,
    mountain:   `[out:json][timeout:15];(node["natural"="peak"]${a};node["natural"="hill"]${a};node["natural"="cliff"]${a};node["natural"="volcano"]${a};);out 200;`,
    water:      `[out:json][timeout:15];(node["natural"="water"]${a};node["natural"="waterfall"]${a};);out 200;`,
    amusement:  `[out:json][timeout:15];(node["leisure"="amusement_park"]${a};node["tourism"="theme_park"]${a};);out 100;`,
    waterpark:  `[out:json][timeout:15];(node["leisure"="water_park"]${a};);out 100;`,
    camping:    `[out:json][timeout:15];(node["tourism"="camp_site"]${a};node["tourism"="picnic_site"]${a};);out 100;`,
    stadium:    `[out:json][timeout:15];(node["leisure"="stadium"]${a};node["leisure"="sports_centre"]${a};);out 100;`,
    museum:     `[out:json][timeout:15];(node["tourism"="museum"]${a};node["tourism"="gallery"]${a};node["tourism"="aquarium"]${a};);out 100;`,
    garden:     `[out:json][timeout:15];(node["leisure"="garden"]${a};);out 100;`,
    zoo:        `[out:json][timeout:15];(node["tourism"="zoo"]${a};node["tourism"="aquarium"]${a};);out 100;`,
  };
  if (type === 'all') return null;
  return single[type] || single.attraction;
}

function buildAllQuery(lat, lng, radius) {
  const a = `(around:${radius},${lat},${lng})`;
  return `[out:json][timeout:15];(node["tourism"]${a};node["historic"]${a};node["leisure"~"park|garden|nature_reserve|viewpoint|stadium|playground|amusement_park|water_park|sports_centre"]${a};node["amenity"~"place_of_worship|park|museum|gallery|theatre|arts_centre"]${a};node["natural"~"beach|peak|hill|cliff|waterfall|water|wood|scrub|volcano"]${a};);out 600;`;
}

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Tags that are NOT tourist spots
const EXCLUDE_TOURISM = new Set(['hotel','hostel','motel','guest_house','apartment','chalet','dormitory','lodge']);
const EXCLUDE_AMENITY = new Set(['restaurant','cafe','fast_food','bar','pub','bank','atm','pharmacy','hospital','school','college','university','fuel','parking','toilets','post_office','police','fire_station','bus_station']);
const EXCLUDE_NAME    = ['boys hostel','girls hostel','hostel','lodge','hotel','motel','dormitory'];

function getCategory(tags) {
  if (tags.tourism === 'zoo' || tags.tourism === 'aquarium') return 'zoo';
  if (tags.tourism === 'museum' || tags.tourism === 'gallery') return 'museum';
  if (tags.tourism === 'camp_site') return 'camping';
  if (tags.tourism === 'theme_park' || tags.leisure === 'amusement_park') return 'amusement';
  if (tags.historic) return 'attraction';
  if (tags.leisure === 'water_park') return 'waterpark';
  if (tags.leisure === 'stadium' || tags.leisure === 'sports_centre') return 'stadium';
  if (tags.leisure === 'garden') return 'garden';
  if (tags.leisure === 'park' || tags.leisure === 'nature_reserve') return 'park';
  if (tags.tourism === 'zoo' || tags.tourism === 'aquarium') return 'zoo';
  if (tags.tourism === 'museum' || tags.tourism === 'gallery') return 'museum';
  if (tags.tourism === 'camp_site') return 'camping';
  if (tags.natural === 'beach' || tags.leisure === 'beach_resort') return 'beach';
  if (tags.natural === 'peak' || tags.natural === 'hill' || tags.natural === 'cliff') return 'mountain';
  if (tags.natural === 'water' || tags.waterway || tags.natural === 'waterfall') return 'water';
  if (tags.natural) return 'nature';
  if (tags.amenity === 'place_of_worship' || tags.building === 'temple' || tags.building === 'shrine') {
    if (tags.religion === 'muslim') return 'mosque';
    if (tags.religion === 'christian') return 'church';
    return 'temple';
  }
  if (tags.building === 'mosque') return 'mosque';
  if (tags.building === 'church' || tags.building === 'cathedral') return 'church';
  return 'attraction';
}

function getIcon(cat) {
  const icons = {
    attraction: '🏛️', park: '🌳', nature: '⛰️', temple: '🛕', church: '✝️',
    mosque: '🕌', beach: '🏖️', mountain: '🏔️', water: '🌊', amusement: '🎢',
    waterpark: '💧', camping: '🏕️', stadium: '🏟️', museum: '🏛️', garden: '🌿', zoo: '🦁',
  };
  return icons[cat] || '📍';
}

// Static known places that always show (fallback when Overpass is slow)
const STATIC_PLACES = [
  { id: 's1', name: 'Sakthi Vinayagar Temple', lat: 11.3441721, lng: 77.7173236, category: 'temple', icon: '🛕', address: 'Near SECE, Salem', website: '', phone: '' },
  { id: 's2', name: 'Siddhi Vinayagar Temple', lat: 11.3272206, lng: 77.7282942, category: 'temple', icon: '🛕', address: 'Salem', website: '', phone: '' },
];

function parsePlaces(elements, userLat, userLng) {
  const seen = new Set();
  return elements
    .map(el => {
      const tags = el.tags || {};
      const name = tags.name || tags['name:en'] || tags.official_name;
      if (!name) return null;
      // Exclude hotels, hostels, lodges etc.
      if (EXCLUDE_TOURISM.has(tags.tourism)) return null;
      if (EXCLUDE_AMENITY.has(tags.amenity)) return null;
      if (EXCLUDE_NAME.some(n => name.toLowerCase().includes(n))) return null;
      const lat = el.lat ?? el.center?.lat;
      const lng = el.lon ?? el.center?.lon;
      if (!lat || !lng) return null;
      const key = `${name}_${lat.toFixed(3)}_${lng.toFixed(3)}`;
      if (seen.has(key)) return null;
      seen.add(key);
      const cat = getCategory(tags);
      return {
        id: el.id, name, lat, lng, category: cat, icon: getIcon(cat),
        address: (() => { 
          const parts = [
            tags['addr:housename'] || tags['addr:full'],
            tags['addr:housenumber'],
            tags['addr:street'] || tags['addr:place'],
            tags['addr:suburb'] || tags['addr:neighbourhood'],
            tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || tags['addr:county'],
            tags['addr:state']
          ].filter(Boolean); 
          return parts.join(', '); 
        })(),
        website: tags.website || tags.url || '',
        phone: tags.phone || tags['contact:phone'] || '',
        dist: haversine(userLat, userLng, lat, lng),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.dist - b.dist);
}

export default function Directions() {
  const [location, setLocation]         = useState(null);
  const [locName, setLocName]           = useState('');
  const [allPlaces, setAllPlaces]       = useState([]);
  const [places, setPlaces]             = useState([]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [filter, setFilter]             = useState('all');
  const [radius, setRadius]             = useState(3000);
  const [radiusDisplay, setRadiusDisplay] = useState(3000);
  const [selected, setSelected]         = useState(null);
  const [manualLat, setManualLat]       = useState('10.8273');
  const [isPending, startTransition]    = useTransition();
  const [manualLng, setManualLng]       = useState('77.0604');
  const [showManual, setShowManual]     = useState(false);
  const [locDenied, setLocDenied]       = useState(false);
  const [addrLoading, setAddrLoading]   = useState(false);
  const [addressSearch, setAddressSearch] = useState('');
  const [searching, setSearching]       = useState(false);

  const displayPlaces = useMemo(() => {
    return allPlaces.filter(p => {
      const isType = filter === 'all' || p.category === filter;
      const isDist = p.dist * 1000 <= radiusDisplay;
      return isType && isDist;
    });
  }, [allPlaces, filter, radiusDisplay]);

  async function reverseGeocode(lat, lng) {
    try {
      const { data } = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
      const city = data.locality || data.city || '';
      const country = data.countryName || '';
      setLocName([city, country].filter(Boolean).join(', '));
    } catch {
      setLocName(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    }
  }

  const fetchPlaces = useCallback(async (lat, lng, rad, type = 'all') => {
    setLoading(true);
    setError('');

    const body = type === 'all'
      ? { query: buildAllQuery(lat, lng, rad) }
      : { query: buildQuery(lat, lng, rad, type) };

    async function tryBackend() {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      try {
        const { data } = await axios.post(`${API}/places/overpass`, body, {
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
        });
        clearTimeout(timer);
        return data.elements || [];
      } catch {
        clearTimeout(timer);
        throw new Error('backend_unavailable');
      }
    }

    async function tryOverpassDirect(q) {
      const mirrors = [
        'https://overpass-api.de/api/interpreter',
        'https://lz4.overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter',
      ];
      for (const mirror of mirrors) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 15000);
          const { data } = await axios.post(mirror, `data=${encodeURIComponent(q)}`, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            signal: controller.signal,
          });
          clearTimeout(timer);
          return data.elements || [];
        } catch { continue; }
      }
      return [];
    }

    try {
      let elements = [];
      try {
        elements = await tryBackend();
      } catch {
        elements = await tryOverpassDirect(body.query);
      }

      const catFilter = p =>
        type === 'temple' ? p.category === 'temple' :
        type === 'church'  ? p.category === 'church'  :
        type === 'mosque'  ? p.category === 'mosque'  : true;

      const parsed = parsePlaces(elements, lat, lng).filter(catFilter);
      const staticWithDist = STATIC_PLACES
        .filter(p => haversine(lat, lng, p.lat, p.lng) <= rad / 1000)
        .filter(catFilter)
        .map(p => ({ ...p, dist: haversine(lat, lng, p.lat, p.lng) }));
      
      const names = new Set(parsed.map(p => p.name.toLowerCase()));
      const merged = [...parsed, ...staticWithDist.filter(p => !names.has(p.name.toLowerCase()))]
        .sort((a, b) => a.dist - b.dist);
      
      startTransition(() => {
        setAllPlaces(merged);
        setPlaces(merged);
      });
      if (merged.length === 0) setError('No places found nearby. Try increasing the radius.');

      // Background address resolution has been removed to prevent Nominatim Rate Limiting.
      // Addresses will be fetched dynamically on-demand inside handleSelect.
    } catch (err) {
      setError('Could not load places. Check your internet connection and try again.');
    }
    setLoading(false);
  }, []);

  const fetchAddress = async (place) => {
    if (place.address) return;
    try {
      const { data } = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${place.lat}&longitude=${place.lng}&localityLanguage=en`);
      const addr = [
        data.locality || data.city,
        data.principalSubdivision,
        data.countryName
      ].filter(Boolean).join(', ');
      
      if (addr) {
        setAllPlaces(prev => prev.map(p => (p.name === place.name && Math.abs(p.lat - place.lat) < 0.001) ? { ...p, address: addr } : p));
        setPlaces(prev => prev.map(p => (p.name === place.name && Math.abs(p.lat - place.lat) < 0.001) ? { ...p, address: addr } : p));
        setSelected(prev => (prev?.name === place.name) ? { ...prev, address: addr } : prev);
      }
    } catch (err) {
      setAllPlaces(prev => prev.map(p => (p.name === place.name) ? { ...p, address: 'Address unavailable' } : p));
      setPlaces(prev => prev.map(p => (p.name === place.name) ? { ...p, address: 'Address unavailable' } : p));
    }
  };

  const handleSelect = (place) => {
    setSelected(prev => prev?.id === place.id ? null : place);
    if (place.id !== selected?.id) {
      if (!place.address) {
        setAddrLoading(true);
        fetchAddress(place).finally(() => setAddrLoading(false));
      }
    }
  };

  async function searchByAddress() {
    if (!addressSearch.trim()) return;
    setSearching(true);
    setError('');
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(addressSearch)}&format=json&limit=1`);
      const data = await res.json();
      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const newLat = parseFloat(lat);
        const newLng = parseFloat(lon);
        setLocation({ lat: newLat, lng: newLng });
        setLocName(display_name.split(',')[0] + (display_name.split(',')[1] ? ', ' + display_name.split(',')[1] : ''));
        setShowManual(false);
        await fetchPlaces(newLat, newLng, radius, filter);
      } else {
        setError('Location not found. Try a different name.');
      }
    } catch {
      setError('Error searching for location.');
    }
    setSearching(false);
  }

  useEffect(() => {
    // Attempt auto-locate on mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          setLocation({ lat, lng });
          reverseGeocode(lat, lng);
          fetchPlaces(lat, lng, 3000, 'all');
        },
        () => {
          // Fallback to Kondampatti if blocked
          const lat = 10.8273; const lng = 77.0604;
          setLocation({ lat, lng });
          reverseGeocode(lat, lng);
          fetchPlaces(lat, lng, 3000, 'all');
        },
        { timeout: 5000 }
      );
    }
  }, []); // eslint-disable-line

  function locate() {
    if (!navigator.geolocation) { setLocDenied(true); setShowManual(true); return; }
    setLoading(true);
    setError('');
    setShowManual(false);
    setLocDenied(false);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLocation({ lat, lng });
        reverseGeocode(lat, lng);
        await fetchPlaces(lat, lng, radius, filter);
      },
      (err) => {
        setLoading(false);
        // Fallback to Kondampatti gracefully
        const lat = 10.8273; const lng = 77.0604;
        setLocation({ lat, lng });
        reverseGeocode(lat, lng);
        fetchPlaces(lat, lng, radius, filter);
      },
      { timeout: 10000 }
    );
  }

  async function locateManual() {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng)) return setError('Enter valid latitude and longitude.');
    setError('');
    setShowManual(false);
    setLocDenied(false);
    setLocation({ lat, lng });
    reverseGeocode(lat, lng);
    await fetchPlaces(lat, lng, radius, filter);
  }

  async function changeFilter(type) {
    setFilter(type);
    setSelected(null);
    setError('');
  }

  function onRadiusDrag(rad) {
    setRadiusDisplay(rad);
  }

  async function onRadiusRelease(rad) {
    setRadius(rad);
    setRadiusDisplay(rad);
    if (rad > radius) {
      if (location) await fetchPlaces(location.lat, location.lng, rad, 'all');
    }
  }

  function openDirections(place) {
    window.open(`https://www.google.com/maps/dir/?api=1&origin=${location.lat},${location.lng}&destination=${place.lat},${place.lng}&travelmode=driving`, '_blank');
  }

  return (
    <div style={s.page}>
      <div style={s.hero}>
        <div style={s.heroOverlay} />
        <img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1800&q=80" alt="directions" style={s.heroBg} />
        <div style={s.heroContent}>
          <div style={s.heroLabel}>📍 Live Data</div>
          <h1 style={s.heroTitle}>Nearby Tourist Spots</h1>
          <p style={s.heroSub}>Discover real parks, temples, beaches, mountains, rivers, amusement parks, water parks & more near you — completely free.</p>
          <div style={s.searchRow}>
            <button style={s.locBtn} onClick={locate} disabled={loading || searching}>
              {loading ? '📡 Fetching...' : location ? '🔄 Refresh My Location' : '📍 Use My Location'}
            </button>
          </div>

          {locDenied && showManual && (
            <div style={s.manualBox}>
              <div style={{ color: '#fc8181', fontSize: 13, marginBottom: 10 }}>
                🔒 Location blocked by browser. To fix: click the lock icon in the address bar → <strong>Allow Location</strong>. Or enter coordinates below:
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input style={s.coordInput} placeholder="Latitude (e.g. 11.3410)" value={manualLat}
                  onChange={e => setManualLat(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && locateManual()} />
                <input style={s.coordInput} placeholder="Longitude (e.g. 77.7172)" value={manualLng}
                  onChange={e => setManualLng(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && locateManual()} />
                <button style={s.coordBtn} onClick={locateManual}>🔍 Go</button>
              </div>
            </div>
          )}
          {error && (
            <div style={s.errorBox}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span>{error}</span>
              </div>
              <button style={s.errCloseBtn} onClick={() => setError('')}>✕</button>
            </div>
          )}
          {location && (
            <div style={s.locInfo}>
              ✅ {locName || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
              &nbsp;·&nbsp;<span style={{ color: displayPlaces.length > 0 ? '#0bc5ea' : '#fc8181' }}>{displayPlaces.length} places found</span>
            </div>
          )}
        </div>
      </div>

      <div style={s.container}>
        {location && (
          <div style={s.filterBar}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              {PLACE_TYPES.map(f => (
                <button key={f.value}
                  style={{ ...s.catBtn, ...(filter === f.value ? { background: '#f0b429', color: '#0a0f1e', borderColor: '#f0b429' } : {}) }}
                  onClick={() => changeFilter(f.value)}>
                  {f.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={s.filterLabel}>Radius: <strong style={{ color: '#f0b429' }}>{(radiusDisplay / 1000).toFixed(0)} km</strong></span>
              <input type="range" min="500" max="50000" step="500" value={radiusDisplay}
                onChange={e => onRadiusDrag(Number(e.target.value))}
                onMouseUp={e => onRadiusRelease(Number(e.target.value))}
                onTouchEnd={e => onRadiusRelease(Number(e.target.value))}
                style={{ width: 220, accentColor: '#f0b429', cursor: 'grab' }} />
              <span style={{ fontSize: 12, color: '#38a169', fontWeight: 600 }}>✅ {displayPlaces.length} spots</span>
            </div>
          </div>
        )}

        {!location && !loading && (
          <div style={s.emptyState}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📍</div>
            <h2 style={{ color: '#fff', marginBottom: 8 }}>Discover What's Near You</h2>
            <p style={{ color: 'var(--muted)', maxWidth: 460, lineHeight: 1.7 }}>
              Click <strong style={{ color: '#f0b429' }}>Use My Location</strong> to find real nearby parks, temples, beaches, hills, rivers, mountains, amusement parks, water parks and more.
            </p>
          </div>
        )}

        {selected && (
          <div style={s.detailCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <span style={{ ...s.catTag, background: (CATEGORY_COLORS[selected.category] || '#f0b429') + '22', color: CATEGORY_COLORS[selected.category] || '#f0b429', border: `1px solid ${(CATEGORY_COLORS[selected.category] || '#f0b429')}44` }}>
                  {selected.icon} {PLACE_TYPES.find(t => t.value === selected.category)?.label.slice(3) || selected.category}
                </span>
                <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 800, margin: '8px 0 4px' }}>{selected.name}</h2>
                {addrLoading && !selected.address && <p style={{ color: '#0bc5ea', fontSize: 13, animate: 'pulse 1.5s infinite' }}>📡 Fetching exact address...</p>}
                {selected.address && <p style={{ color: 'var(--muted)', fontSize: 13 }}>{selected.address}</p>}
                {selected.phone && <p style={{ color: 'var(--muted)', fontSize: 13 }}>📞 {selected.phone}</p>}
                {selected.website && <a href={selected.website} target="_blank" rel="noreferrer" style={{ color: '#0bc5ea', fontSize: 13 }}>🌐 Website</a>}
                <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6 }}>📏 {selected.dist.toFixed(2)} km away</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <button style={s.dirBtn} onClick={() => openDirections(selected)}>🗺️ Get Directions</button>
                <button style={s.clearBtn} onClick={() => setSelected(null)}>✕ Close</button>
              </div>
            </div>
          </div>
        )}

        {displayPlaces.length > 0 && (
          <div style={s.grid}>
            {displayPlaces.map(place => (
              <div key={place.id}
                style={{ ...s.card, ...(selected?.id === place.id ? { border: `1px solid ${CATEGORY_COLORS[place.category] || '#f0b429'}` } : {}) }}
                onClick={() => handleSelect(place)}>
                <div style={s.cardTop}>
                  <div style={{ flex: 1 }}>
                    <span style={{ ...s.catTag, background: (CATEGORY_COLORS[place.category] || '#f0b429') + '22', color: CATEGORY_COLORS[place.category] || '#f0b429', border: `1px solid ${(CATEGORY_COLORS[place.category] || '#f0b429')}44` }}>
                      {place.icon} {PLACE_TYPES.find(t => t.value === place.category)?.label.slice(3) || place.category}
                    </span>
                    <div style={s.spotName}>{place.name}</div>
                    <div style={s.spotAddr}>
                      {place.address ? place.address : <span style={{ color: '#0bc5ea', fontSize: 10, fontStyle: 'italic' }}>👆 Click to load address</span>}
                    </div>
                  </div>
                  <div style={s.distBadge}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: place.dist < 2 ? '#38a169' : '#f0b429' }}>
                      {place.dist < 1 ? `${(place.dist * 1000).toFixed(0)}m` : `${place.dist.toFixed(1)}km`}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--muted)' }}>away</div>
                  </div>
                </div>
                <div style={s.cardFooter}>
                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>📍 {place.address || `${place.lat.toFixed(4)}, ${place.lng.toFixed(4)}`}</span>
                  <button style={s.dirBtnSm} onClick={e => { e.stopPropagation(); openDirections(place); }}>🗺️ Directions</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { paddingTop: 68, minHeight: '100vh', background: '#0a0f1e' },
  hero: { position: 'relative', minHeight: 320, display: 'flex', alignItems: 'center' },
  heroBg: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10,15,30,0.92) 0%, rgba(10,15,30,0.7) 100%)', zIndex: 1 },
  heroContent: { position: 'relative', zIndex: 2, padding: '48px 40px' },
  heroLabel: { fontSize: 11, fontWeight: 700, color: '#f0b429', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 },
  heroTitle: { fontSize: 'clamp(28px,4vw,52px)', fontWeight: 800, color: '#fff', margin: '0 0 12px' },
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 540, lineHeight: 1.7, marginBottom: 24 },
  locBtn: { padding: '12px 28px', fontSize: 14, fontWeight: 700, borderRadius: 10, cursor: 'pointer', background: 'linear-gradient(135deg, #f0b429, #d69e2e)', border: 'none', color: '#0a0f1e', boxShadow: '0 4px 20px rgba(240,180,41,0.4)' },
  errorBox: { marginTop: 12, padding: '10px 16px', background: 'rgba(245,101,101,0.15)', border: '1px solid rgba(245,101,101,0.4)', borderRadius: 8, color: '#fc8181', fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  errCloseBtn: { background: 'none', border: 'none', color: '#fc8181', fontSize: 16, cursor: 'pointer', padding: '0 4px', fontWeight: 'bold' },
  locInfo: { marginTop: 12, fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  container: { maxWidth: 1300, margin: '0 auto', padding: '32px 24px 80px' },
  filterBar: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px', marginBottom: 28 },
  filterLabel: { fontSize: 12, color: 'var(--muted)', fontWeight: 600 },
  catBtn: { padding: '5px 12px', fontSize: 11, fontWeight: 600, borderRadius: 20, cursor: 'pointer', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', transition: 'all 0.2s', whiteSpace: 'nowrap' },
  emptyState: { textAlign: 'center', padding: '80px 20px' },
  detailCard: { background: 'linear-gradient(135deg, rgba(15,37,64,0.9), rgba(10,15,30,0.95))', border: '1px solid rgba(240,180,41,0.3)', borderRadius: 16, padding: '24px 28px', marginBottom: 28 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px', cursor: 'pointer', transition: 'all 0.2s' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  catTag: { fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10, letterSpacing: '0.05em' },
  spotName: { fontSize: 15, fontWeight: 700, color: '#fff', marginTop: 6 },
  spotAddr: { fontSize: 11, color: 'var(--muted)', marginTop: 2, lineHeight: 1.4 },
  distBadge: { textAlign: 'right', flexShrink: 0, marginLeft: 8 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  dirBtn: { padding: '10px 20px', fontSize: 13, fontWeight: 700, borderRadius: 8, cursor: 'pointer', background: 'linear-gradient(135deg, #f0b429, #d69e2e)', border: 'none', color: '#0a0f1e' },
  mapBtn: { padding: '10px 20px', fontSize: 13, fontWeight: 700, borderRadius: 8, cursor: 'pointer', background: 'rgba(11,197,234,0.15)', border: '1px solid rgba(11,197,234,0.4)', color: '#0bc5ea' },
  clearBtn: { padding: '10px 16px', fontSize: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer' },
  dirBtnSm: { padding: '5px 12px', fontSize: 11, fontWeight: 700, borderRadius: 6, cursor: 'pointer', background: 'linear-gradient(135deg, #f0b429, #d69e2e)', border: 'none', color: '#0a0f1e' },
  manualBox: { marginTop: 14, padding: '14px 16px', background: 'rgba(245,101,101,0.1)', border: '1px solid rgba(245,101,101,0.35)', borderRadius: 10 },
  coordInput: { padding: '8px 12px', fontSize: 13, borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#fff', outline: 'none', width: 180 },
  coordBtn: { padding: '8px 18px', fontSize: 13, fontWeight: 700, borderRadius: 8, cursor: 'pointer', background: 'linear-gradient(135deg, #f0b429, #d69e2e)', border: 'none', color: '#0a0f1e' },
  searchRow: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  addressInput: { flex: 1, minWidth: 280, padding: '12px 16px', fontSize: 14, borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#fff', outline: 'none' },
  searchBtn: { padding: '12px 24px', fontSize: 14, fontWeight: 700, borderRadius: 10, cursor: 'pointer', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' },
  widerBtn: { padding: '4px 10px', fontSize: 11, fontWeight: 700, borderRadius: 5, background: '#f0b429', border: 'none', color: '#0a0f1e', cursor: 'pointer', marginLeft: 10 },
  resetBtn: { padding: '12px 24px', fontSize: 14, fontWeight: 700, borderRadius: 10, cursor: 'pointer', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' },
};
