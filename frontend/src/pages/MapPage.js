import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { tourismAPI } from '../api';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Coordinates for known destinations
const COORDS = {
  'Goa':              [15.2993,  74.124  ],
  'Rajasthan':        [26.9124,  75.7873 ],
  'Kerala':           [10.8505,  76.2711 ],
  'Agra':             [27.1767,  78.0081 ],
  'Varanasi':         [25.3176,  82.9739 ],
  'Manali':           [32.2396,  77.1887 ],
  'Andaman':          [11.7401,  92.6586 ],
  'Paris':            [48.8566,  2.3522  ],
  'Nice':             [43.7102,  7.2620  ],
  'Lyon':             [45.7640,  4.8357  ],
  'Tokyo':            [35.6762,  139.6503],
  'Kyoto':            [35.0116,  135.7681],
  'Osaka':            [34.6937,  135.5023],
  'New York':         [40.7128,  -74.006 ],
  'Las Vegas':        [36.1699,  -115.1398],
  'Miami':            [25.7617,  -80.1918],
  'Orlando':          [28.5383,  -81.3792],
  'Bangkok':          [13.7563,  100.5018],
  'Phuket':           [7.8804,   98.3923 ],
  'Chiang Mai':       [18.7883,  98.9853 ],
  'Rome':             [41.9028,  12.4964 ],
  'Venice':           [45.4408,  12.3155 ],
  'Florence':         [43.7696,  11.2558 ],
  'Amalfi':           [40.6340,  14.6027 ],
  'Barcelona':        [41.3851,  2.1734  ],
  'Madrid':           [40.4168,  -3.7038 ],
  'Ibiza':            [38.9067,  1.4206  ],
  'Dubai':            [25.2048,  55.2708 ],
  'Abu Dhabi':        [24.4539,  54.3773 ],
  'Male':             [4.1755,   73.5093 ],
  'Sydney':           [-33.8688, 151.2093],
  'Melbourne':        [-37.8136, 144.9631],
  'Great Barrier Reef':[-18.2871, 147.6992],
  'Singapore':        [1.3521,   103.8198],
  'Zurich':           [47.3769,  8.5417  ],
  'Interlaken':       [46.6863,  7.8632  ],
  'Istanbul':         [41.0082,  28.9784 ],
  'Antalya':          [36.8969,  30.7133 ],
  'Santorini':        [36.3932,  25.4615 ],
  'Athens':           [37.9838,  23.7275 ],
  'Rio de Janeiro':   [-22.9068, -43.1729],
  'Amazon':           [-3.4653,  -62.2159],
  'Cape Town':        [-33.9249, 18.4241 ],
  'Kruger Park':      [-24.0167, 31.4833 ],
};

const fmt = (n) => n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(0)}K` : String(n);

const STATIC = [
  { name:'Goa',              lat:15.2993,  lng:74.124,    country:'India',     tourists:'1.4M', rating:4.6, category:'Beach'    },
  { name:'Rajasthan',        lat:26.9124,  lng:75.7873,   country:'India',     tourists:'1.15M',rating:4.7, category:'Heritage' },
  { name:'Kerala',           lat:10.8505,  lng:76.2711,   country:'India',     tourists:'980K', rating:4.8, category:'Nature'   },
  { name:'Agra',             lat:27.1767,  lng:78.0081,   country:'India',     tourists:'1.3M', rating:4.8, category:'Heritage' },
  { name:'Paris',            lat:48.8566,  lng:2.3522,    country:'France',    tourists:'3.5M', rating:4.9, category:'City'     },
  { name:'Tokyo',            lat:35.6762,  lng:139.6503,  country:'Japan',     tourists:'3.1M', rating:4.9, category:'City'     },
  { name:'Dubai',            lat:25.2048,  lng:55.2708,   country:'UAE',       tourists:'3.6M', rating:4.8, category:'City'     },
  { name:'New York',         lat:40.7128,  lng:-74.006,   country:'USA',       tourists:'4.8M', rating:4.8, category:'City'     },
  { name:'Bangkok',          lat:13.7563,  lng:100.5018,  country:'Thailand',  tourists:'4.2M', rating:4.7, category:'City'     },
  { name:'Rome',             lat:41.9028,  lng:12.4964,   country:'Italy',     tourists:'2.9M', rating:4.8, category:'Heritage' },
  { name:'Sydney',           lat:-33.8688, lng:151.2093,  country:'Australia', tourists:'2.4M', rating:4.7, category:'City'     },
  { name:'Barcelona',        lat:41.3851,  lng:2.1734,    country:'Spain',     tourists:'2.7M', rating:4.7, category:'City'     },
  { name:'Male',             lat:4.1755,   lng:73.5093,   country:'Maldives',  tourists:'900K', rating:4.9, category:'Beach'    },
  { name:'Istanbul',         lat:41.0082,  lng:28.9784,   country:'Turkey',    tourists:'2.8M', rating:4.7, category:'Heritage' },
  { name:'Santorini',        lat:36.3932,  lng:25.4615,   country:'Greece',    tourists:'1.1M', rating:4.9, category:'Beach'    },
  { name:'Singapore',        lat:1.3521,   lng:103.8198,  country:'Singapore', tourists:'3.4M', rating:4.8, category:'City'     },
  { name:'Phuket',           lat:7.8804,   lng:98.3923,   country:'Thailand',  tourists:'2.8M', rating:4.7, category:'Beach'    },
  { name:'Kyoto',            lat:35.0116,  lng:135.7681,  country:'Japan',     tourists:'2.2M', rating:4.9, category:'Heritage' },
  { name:'Cape Town',        lat:-33.9249, lng:18.4241,   country:'South Africa',tourists:'1.4M',rating:4.8,category:'City'    },
  { name:'Rio de Janeiro',   lat:-22.9068, lng:-43.1729,  country:'Brazil',    tourists:'2.1M', rating:4.6, category:'Beach'    },
];

function FlyTo({ target }) {
  const map = useMap();
  const prev = useRef(null);
  useEffect(() => {
    if (target && target.name !== prev.current) {
      prev.current = target.name;
      map.flyTo([target.lat, target.lng], 8, { duration: 1.2 });
    }
  }, [target, map]);
  return null;
}

export default function MapPage() {
  const [spots,    setSpots]    = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter,   setFilter]   = useState('');
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    tourismAPI.getDestinations({ limit: 200 })
      .then((r) => {
        const data = Array.isArray(r.data) ? r.data : [];
        if (data.length === 0) throw new Error('empty');
        const seen = new Set();
        const pins = [];
        data.forEach((d) => {
          if (seen.has(d.destination)) return;
          const coords = COORDS[d.destination];
          if (!coords) return;
          seen.add(d.destination);
          pins.push({
            name:     d.destination,
            lat:      coords[0],
            lng:      coords[1],
            country:  d.country,
            tourists: fmt(d.tourists),
            rating:   d.rating,
            category: d.category,
          });
        });
        setSpots(pins.length > 0 ? pins : STATIC);
      })
      .catch(() => { setError('Backend offline — showing static data'); setSpots(STATIC); })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  const PINNED = spots.length > 0 ? spots : STATIC;
  const filtered   = PINNED.filter((p) => !filter || p.country === filter || p.category === filter);
  const countries  = [...new Set(PINNED.map((p) => p.country))].sort();
  const categories = [...new Set(PINNED.map((p) => p.category))].sort();

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sideHeader}>
          <div style={s.sideTitle}>Tourism Map</div>
          <div style={s.sideSub}>OpenStreetMap · Global destinations</div>
        </div>

        <div style={s.sideBody}>
          {error && <div style={{ fontSize: 11, color: '#c8a84b', marginBottom: 8, padding: '4px 8px', background: '#fff8e1', borderRadius: 4 }}>{error}</div>}
          {loading && <div style={{ fontSize: 12, color: '#5a6a7a', marginBottom: 8 }}>Loading destinations...</div>}
          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: '100%', marginBottom: 12 }}>
            <option value="">All Destinations ({PINNED.length})</option>
            <optgroup label="By Country">
              {countries.map((c) => <option key={c} value={c}>{c}</option>)}
            </optgroup>
            <optgroup label="By Category">
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </optgroup>
          </select>

          <div style={s.listLabel}>Destinations ({filtered.length})</div>
          {filtered.map((p) => (
            <div
              key={p.name}
              style={{ ...s.item, background: selected?.name === p.name ? '#e4eaf5' : '#fff', borderColor: selected?.name === p.name ? '#1a3a5c' : '#cdd5e0' }}
              onClick={() => setSelected(p)}
            >
              <div>
                <div style={s.itemName}>{p.name}</div>
                <div style={s.itemMeta}>{p.country} · <span className="badge" style={{ fontSize: 10 }}>{p.category}</span></div>
              </div>
              <div style={s.itemRight}>
                <div style={s.itemTourists}>{p.tourists}</div>
                <div style={s.itemRating}>⭐ {p.rating}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Map */}
      <div style={s.mapWrap}>
        <MapContainer center={[20, 20]} zoom={2} style={{ width: '100%', height: '100%' }} scrollWheelZoom>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <FlyTo target={selected} />
          {filtered.map((p) => (
            <Marker key={p.name} position={[p.lat, p.lng]} eventHandlers={{ click: () => setSelected(p) }}>
              <Popup>
                <strong style={{ fontSize: 14, color: '#1a3a5c' }}>{p.name}</strong>
                <div style={{ color: '#5a6a7a', marginTop: 4 }}>{p.country}</div>
                <div style={{ marginTop: 6 }}><span className="badge">{p.category}</span></div>
                <div style={{ marginTop: 8, fontSize: 13 }}>
                  <div>👥 Tourists: <strong>{p.tourists}</strong></div>
                  <div>⭐ Rating: <strong>{p.rating}</strong></div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

const s = {
  page:         { paddingTop: 62, display: 'flex', height: '100vh', background: '#f0f4f8' },
  sidebar:      { width: 300, height: '100%', display: 'flex', flexDirection: 'column', background: '#fff', borderRight: '1px solid #cdd5e0', flexShrink: 0 },
  sideHeader:   { padding: '14px 18px', background: '#0f2540', borderBottom: '3px solid #c8a84b' },
  sideTitle:    { color: '#fff', fontWeight: 700, fontSize: 15 },
  sideSub:      { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2 },
  sideBody:     { flex: 1, overflowY: 'auto', padding: 12 },
  listLabel:    { fontSize: 11, fontWeight: 700, color: '#5a6a7a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 },
  item:         { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 12px', borderRadius: 4, cursor: 'pointer', marginBottom: 4, border: '1px solid #cdd5e0', transition: 'all 0.15s' },
  itemName:     { fontWeight: 600, fontSize: 13, color: '#1a3a5c' },
  itemMeta:     { fontSize: 11, color: '#5a6a7a', marginTop: 2 },
  itemRight:    { textAlign: 'right', flexShrink: 0 },
  itemTourists: { fontSize: 12, fontWeight: 600, color: '#2a5298' },
  itemRating:   { fontSize: 11, color: '#5a6a7a' },
  mapWrap:      { flex: 1, height: '100%' },
};
