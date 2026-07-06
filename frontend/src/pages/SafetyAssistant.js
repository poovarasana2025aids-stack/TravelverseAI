import { useState, useEffect } from 'react';
import axios from 'axios';

const EMERGENCY_CONTACTS = [
  { name: 'Police',           number: '100',          icon: '👮', color: '#3b82f6' },
  { name: 'Ambulance',        number: '108',          icon: '🚑', color: '#e53e3e' },
  { name: 'Fire',             number: '101',          icon: '🚒', color: '#f97316' },
  { name: 'Tourist Helpline', number: '1800-111-363', icon: '✈️', color: '#f0b429' },
  { name: 'Women Helpline',   number: '1091',         icon: '👩', color: '#ec4899' },
  { name: 'Disaster Mgmt',    number: '1078',         icon: '⚠️', color: '#8b5cf6' },
];

const SAFETY_TIPS = [
  { icon: '📱', title: 'Share Live Location', desc: 'Always share your real-time location with a trusted contact when traveling alone.' },
  { icon: '💊', title: 'Carry Medications',   desc: 'Keep a basic first-aid kit and any personal medications in your carry bag.' },
  { icon: '📄', title: 'Document Copies',     desc: 'Keep digital copies of passport, ID, and travel insurance on cloud storage.' },
  { icon: '🌐', title: 'Offline Maps',        desc: 'Download offline maps for your destination before traveling to remote areas.' },
  { icon: '💰', title: 'Emergency Cash',      desc: 'Always carry emergency cash — ATMs may not be available in remote locations.' },
  { icon: '🔋', title: 'Power Bank',          desc: 'Carry a fully charged power bank — dead phone = no navigation or emergency calls.' },
];

// Major Indian cities to fetch real weather alerts
const WATCH_CITIES = [
  { name: 'Uttarakhand',        lat: 30.0668, lon: 79.0193 },
  { name: 'Rajasthan',          lat: 27.0238, lon: 74.2179 },
  { name: 'Coastal Karnataka',  lat: 13.0827, lon: 74.8860 },
  { name: 'Northeast India',    lat: 26.2006, lon: 92.9376 },
  { name: 'Kerala',             lat: 10.8505, lon: 76.2711 },
  { name: 'Himachal Pradesh',   lat: 31.1048, lon: 77.1734 },
];

const WX_CODE_ALERT = {
  0: null, 1: null, 2: null, 3: null,
  45: { alert: 'Dense fog advisory', level: 'Low',    icon: '🌫️' },
  48: { alert: 'Freezing fog warning', level: 'Medium', icon: '🌫️' },
  51: { alert: 'Light drizzle',        level: 'Low',    icon: '🌦️' },
  61: { alert: 'Light rain warning',   level: 'Low',    icon: '🌧️' },
  63: { alert: 'Moderate rain warning',level: 'Medium', icon: '🌧️' },
  65: { alert: 'Heavy rainfall warning',level: 'High',  icon: '🌧️' },
  71: { alert: 'Light snowfall',       level: 'Low',    icon: '🌨️' },
  73: { alert: 'Moderate snowfall',    level: 'Medium', icon: '🌨️' },
  75: { alert: 'Heavy snowfall warning',level: 'High',  icon: '❄️' },
  80: { alert: 'Rain showers',         level: 'Low',    icon: '🌦️' },
  82: { alert: 'Heavy rain showers',   level: 'Medium', icon: '🌧️' },
  95: { alert: 'Thunderstorm warning', level: 'High',   icon: '⛈️' },
  99: { alert: 'Severe thunderstorm',  level: 'High',   icon: '⛈️' },
};

const TEMP_ALERT = (t) => {
  if (t >= 42) return { alert: `Extreme heat advisory (${t}°C)`, level: 'High',   icon: '🌡️' };
  if (t >= 38) return { alert: `Heat warning (${t}°C)`,          level: 'Medium', icon: '☀️' };
  if (t <= 2)  return { alert: `Freezing temperature (${t}°C)`,  level: 'High',   icon: '🥶' };
  return null;
};

const ALERT_COLOR = { High: '#e53e3e', Medium: '#f0b429', Low: '#0bc5ea' };

export default function SafetyAssistant() {
  const [location, setLocation]     = useState(null);
  const [locName, setLocName]       = useState('');
  const [sosActive, setSosActive]   = useState(false);
  const [alerts, setAlerts]         = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [userWeather, setUserWeather] = useState(null);

  // Fetch real weather alerts for all watch cities
  useEffect(() => {
    async function fetchAlerts() {
      setAlertsLoading(true);
      const results = await Promise.all(
        WATCH_CITIES.map(async city => {
          try {
            const { data } = await axios.get(
              `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weathercode,windspeed_10m&timezone=auto`,
              { timeout: 8000 }
            );
            const c = data.current;
            const wxAlert = WX_CODE_ALERT[c.weathercode];
            const tempAlert = TEMP_ALERT(c.temperature_2m);
            const windAlert = c.windspeed_10m >= 60
              ? { alert: `Strong wind warning (${c.windspeed_10m} km/h)`, level: 'High', icon: '💨' }
              : c.windspeed_10m >= 40
              ? { alert: `Moderate wind advisory (${c.windspeed_10m} km/h)`, level: 'Medium', icon: '💨' }
              : null;
            const active = wxAlert || tempAlert || windAlert;
            if (!active) return null;
            return { region: city.name, ...active, temp: c.temperature_2m, wind: c.windspeed_10m };
          } catch { return null; }
        })
      );
      setAlerts(results.filter(Boolean));
      setAlertsLoading(false);
    }
    fetchAlerts();
  }, []);

  // Get user location + weather
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async pos => {
      const { latitude: lat, longitude: lng } = pos.coords;
      setLocation({ lat, lng });
      try {
        const [geoRes, wxRes] = await Promise.all([
          axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`, { timeout: 5000 }),
          axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weathercode,windspeed_10m&timezone=auto`, { timeout: 5000 }),
        ]);
        const city = geoRes.data.locality || geoRes.data.city || '';
        const country = geoRes.data.countryName || '';
        setLocName([city, country].filter(Boolean).join(', '));
        setUserWeather(wxRes.data.current);
      } catch {
        setLocName(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      }
    }, () => {});
  }, []);

  const triggerSOS = () => {
    setSosActive(true);
    setTimeout(() => setSosActive(false), 5000);
    if (location) {
      const msg = `🆘 SOS ALERT! I need help. My location: https://maps.google.com/?q=${location.lat},${location.lng}`;
      window.open(`sms:100?body=${encodeURIComponent(msg)}`);
    }
  };

  const wxDesc = userWeather ? (WX_CODE_ALERT[userWeather.weathercode]?.alert || 'Clear / Good conditions') : null;

  return (
    <div className="page-wrap" style={{ background: 'var(--ink)' }}>
      <section style={s.hero}>
        <img src="https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=1600&q=80" alt="safety" style={s.heroBg} />
        <div style={s.heroOverlay} />
        <div className="container" style={s.heroContent}>
          <div className="section-label">Module 08 · Smart Safety Assistant</div>
          <h1 style={s.heroTitle} className="display-font">Travel Safety Hub</h1>
          <p style={s.heroSub}>Live weather alerts from Open-Meteo, real GPS location, emergency contacts, and safety tips.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 28px 80px' }}>

        {/* SOS */}
        <div style={s.sosPanel} className="glass-card">
          <div style={{ flex: 1 }}>
            <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 800, marginBottom: 8 }}>🆘 Emergency SOS</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
              Press SOS to instantly alert emergency services with your GPS location.
            </p>
            {location && (
              <div style={{ marginTop: 10 }}>
                <p style={{ color: 'var(--green)', fontSize: 13 }}>📍 {locName || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}</p>
                {userWeather && (
                  <p style={{ color: 'var(--teal)', fontSize: 13, marginTop: 4 }}>
                    🌡️ {userWeather.temperature_2m}°C · {wxDesc} · 💨 {userWeather.windspeed_10m} km/h
                  </p>
                )}
              </div>
            )}
            {!location && <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>📍 Enable location for GPS-based SOS</p>}
          </div>
          <button style={{ ...s.sosBtn, ...(sosActive ? s.sosBtnActive : {}) }} onClick={triggerSOS}>
            {sosActive ? '📡 SOS SENT!' : '🆘 SOS'}
          </button>
        </div>

        {/* Emergency Contacts */}
        <div style={{ marginBottom: 32 }}>
          <div className="section-label" style={{ marginBottom: 16 }}>Emergency Contacts — India</div>
          <div className="grid-3">
            {EMERGENCY_CONTACTS.map(c => (
              <a key={c.name} href={`tel:${c.number}`} style={{ ...s.contactCard, borderColor: c.color + '33', textDecoration: 'none' }} className="glass-card">
                <div style={{ fontSize: 32, marginBottom: 10 }}>{c.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{c.name}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.number}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>Tap to call</div>
              </a>
            ))}
          </div>
        </div>

        {/* Live Weather Alerts */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div className="section-label" style={{ margin: 0 }}>Live Weather Alerts</div>
            {alertsLoading
              ? <span style={{ fontSize: 12, color: 'var(--teal)' }}>📡 Fetching from Open-Meteo...</span>
              : <span style={{ fontSize: 12, color: 'var(--green)' }}>✅ Live · {new Date().toLocaleTimeString()}</span>
            }
          </div>
          {alertsLoading ? (
            <div style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : alerts.length === 0 ? (
            <div className="glass-card" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 14, borderLeft: '3px solid var(--green)' }}>
              <span style={{ fontSize: 28 }}>✅</span>
              <div>
                <div style={{ fontWeight: 700, color: '#fff' }}>All Clear</div>
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>No active weather alerts across monitored regions</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {alerts.map((a, i) => (
                <div key={i} className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, borderLeft: `3px solid ${ALERT_COLOR[a.level]}` }}>
                  <span style={{ fontSize: 28 }}>{a.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>{a.region}</div>
                    <div style={{ color: 'var(--muted)', fontSize: 13 }}>{a.alert} · 🌡️ {a.temp}°C · 💨 {a.wind} km/h</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, background: ALERT_COLOR[a.level] + '20', color: ALERT_COLOR[a.level], border: `1px solid ${ALERT_COLOR[a.level]}44` }}>
                    {a.level} Risk
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Safety Tips */}
        <div>
          <div className="section-label" style={{ marginBottom: 16 }}>Travel Safety Tips</div>
          <div className="grid-3">
            {SAFETY_TIPS.map(t => (
              <div key={t.title} className="glass-card" style={{ padding: '22px 24px' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{t.icon}</div>
                <h3 style={{ color: '#fff', fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{t.title}</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.6 }}>{t.desc}</p>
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
  heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 560, lineHeight: 1.7 },
  sosPanel: { display: 'flex', alignItems: 'center', gap: 32, padding: '32px 36px', marginBottom: 32, borderColor: 'rgba(229,62,62,0.3)' },
  sosBtn: { width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg, #e53e3e, #c53030)', border: '4px solid rgba(229,62,62,0.4)', color: '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 0 30px rgba(229,62,62,0.4)', flexShrink: 0 },
  sosBtnActive: { background: 'linear-gradient(135deg, #38a169, #276749)', boxShadow: '0 0 40px rgba(56,161,105,0.6)', transform: 'scale(1.05)' },
  contactCard: { padding: '24px 20px', textAlign: 'center', display: 'block', transition: 'all 0.2s' },
};
