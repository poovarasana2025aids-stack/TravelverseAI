import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import TravelLogo from './TravelLogo';
import { useAuth } from '../context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'For Tourists', icon: '✈',
    items: [
      { path: '/planner',         label: 'AI Trip Planner',    icon: '🗺️', tag: 'M1' },
      { path: '/hidden-gems',     label: 'Hidden Gems',        icon: '💎', tag: 'M4' },
      { path: '/crowd',           label: 'Crowd Predictor',    icon: '📊', tag: 'M7' },
      { path: '/safety',          label: 'Safety Assistant',   icon: '🆘', tag: 'M8' },
      { path: '/directions',      label: 'Nearby Spots',       icon: '📍', tag: 'M9' },
      { path: '/map',             label: 'Tourism Map',        icon: '🗾', tag: 'Map' },
    ],
  },
  {
    label: 'Analytics', icon: '📈',
    items: [
      { path: '/tourist-flow',    label: 'Tourist Flow',       icon: '✈', tag: 'M3' },
      { path: '/analytics',       label: 'Analytics',          icon: '📈', tag: 'Data' },
      { path: '/destinations',    label: 'Destinations',       icon: '🌍', tag: 'DB' },
      { path: '/demand-predictor',label: 'Demand Predictor',   icon: '◈',  tag: 'M6' },
      { path: '/forecast',        label: 'ML Forecast',        icon: '🔮', tag: 'ML' },
    ],
  },
  {
    label: 'For Business', icon: '🏨',
    items: [
      { path: '/hotel-intel',     label: 'Hotel Intelligence', icon: '🏨', tag: 'M2' },
      { path: '/marketplace',     label: 'Local Marketplace',  icon: '🛍️', tag: 'M10' },
    ],
  },
  {
    label: 'For Government', icon: '🏛️',
    items: [
      { path: '/gov-dashboard',   label: 'Gov Analytics',      icon: '🏛️', tag: 'M12' },
      { path: '/sustainability',  label: 'Sustainability',      icon: '🌿', tag: 'M11' },
    ],
  },
];

const ALL_LINKS = [
  { path: '/', label: 'Home', icon: '⌂' },
  ...NAV_GROUPS.flatMap(g => g.items),
  { path: '/login',  label: 'Login',  icon: '🔑' },
  { path: '/signup', label: 'Sign Up', icon: '👤' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen]   = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const handler = e => { if (navRef.current && !navRef.current.contains(e.target)) setOpenGroup(null); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close dropdown on route change
  useEffect(() => { setOpenGroup(null); setMenuOpen(false); }, [pathname]);

  return (
    <nav style={s.nav} ref={navRef}>
      <div style={s.inner}>
        {/* Brand */}
        <Link to="/" style={s.brand}>
          <div style={s.logoWrap}><TravelLogo size={54} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={s.brandName}>
              <span style={s.brandTour}>TOUR</span>
              <span style={s.brandIQ}>SPHERE</span>
              <span style={s.brandAI}> AI</span>
            </div>
            <div style={s.brandSub}>Smart Tourism Ecosystem · SIH 1591</div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div style={s.links} className="hide-mobile">
          <Link to="/" style={{ ...s.link, ...(pathname === '/' ? s.linkActive : {}) }}>
            ⌂ Home {pathname === '/' && <span style={s.activeLine} />}
          </Link>

          {NAV_GROUPS.map(group => (
            <div key={group.label} style={{ position: 'relative' }}>
              <button
                style={{ ...s.link, ...s.groupBtn, ...(openGroup === group.label ? s.linkActive : {}) }}
                onClick={() => setOpenGroup(openGroup === group.label ? null : group.label)}
              >
                {group.icon} {group.label} <span style={{ fontSize: 9, opacity: 0.6 }}>▼</span>
              </button>
              {openGroup === group.label && (
                <div style={s.dropdown}>
                  {group.items.map(item => (
                    <Link
                      key={item.path}
                      to={item.path}
                      style={{ ...s.dropItem, ...(pathname === item.path ? s.dropItemActive : {}) }}
                    >
                      <span style={s.dropIcon}>{item.icon}</span>
                      <span style={{ fontWeight: 600, fontSize: 13, color: pathname === item.path ? '#f0b429' : '#fff' }}>{item.label}</span>
                      <span style={s.tagBadge}>{item.tag}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right — Auth */}
        <div style={s.right} className="hide-mobile">
          <span style={s.sihBadge}>🏆 SIH 1591</span>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>👤 {user.name?.split(' ')[0]}</span>
              <button style={s.authBtn} onClick={() => { logout(); navigate('/'); }}>Logout</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login"  style={s.authBtn}>Login</Link>
              <Link to="/signup" style={{ ...s.authBtn, background: 'linear-gradient(135deg,#f0b429,#d69e2e)', color: '#0a0f1e', border: 'none' }}>Sign Up</Link>
            </div>
          )}
        </div>

        <button style={s.menuBtn} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={s.mobileMenu}>
          {ALL_LINKS.map(({ path, label, icon }) => (
            <Link key={path} to={path} style={{ ...s.mobileLink, ...(pathname === path ? { color: '#f0b429' } : {}) }}>
              {icon} {label}
            </Link>
          ))}
          {user && (
            <button style={{ ...s.mobileLink, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: '#e53e3e' }}
              onClick={() => { logout(); navigate('/'); setMenuOpen(false); }}>
              🚪 Logout ({user.name})
            </button>
          )}
        </div>
      )}
    </nav>
  );
}

const s = {
  nav: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: 'rgba(10,15,30,0.96)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 30px rgba(0,0,0,0.45)' },
  inner: { maxWidth: 1400, margin: '0 auto', padding: '0 24px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', flexShrink: 0 },
  logoWrap: { width: 48, height: 48, flexShrink: 0, borderRadius: 10, overflow: 'hidden', background: '#FDF8F2', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' },
  brandName: { display: 'flex', alignItems: 'baseline', lineHeight: 1 },
  brandTour: { fontSize: 18, fontWeight: 900, letterSpacing: '0.08em', color: '#fff' },
  brandIQ: { fontSize: 18, fontWeight: 900, letterSpacing: '0.04em', fontStyle: 'italic', background: 'linear-gradient(135deg,#ffe066,#f0b429,#f093fb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' },
  brandAI: { fontSize: 12, fontWeight: 800, color: '#0bc5ea', letterSpacing: '0.06em' },
  brandSub: { color: 'rgba(255,255,255,0.28)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase' },
  links: { display: 'flex', gap: 2, alignItems: 'center', flex: 1, justifyContent: 'center' },
  link: { textDecoration: 'none', padding: '6px 12px', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.55)', borderRadius: 8, transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 5, position: 'relative', whiteSpace: 'nowrap' },
  linkActive: { color: '#fff', background: 'rgba(255,255,255,0.07)', fontWeight: 600 },
  groupBtn: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter,sans-serif' },
  activeLine: { position: 'absolute', bottom: -1, left: '20%', right: '20%', height: 2, background: 'linear-gradient(90deg,#f0b429,#0bc5ea)', borderRadius: 2 },
  dropdown: { position: 'absolute', top: '100%', left: 0, marginTop: 8, background: 'rgba(10,15,30,0.98)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: 8, minWidth: 230, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', backdropFilter: 'blur(20px)', zIndex: 100 },
  dropItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10, textDecoration: 'none', transition: 'all 0.15s', color: 'rgba(255,255,255,0.7)' },
  dropItemActive: { background: 'rgba(240,180,41,0.1)' },
  dropIcon: { fontSize: 16, width: 24, textAlign: 'center', flexShrink: 0 },
  tagBadge: { marginLeft: 'auto', fontSize: 9, fontWeight: 700, color: '#0bc5ea', background: 'rgba(11,197,234,0.12)', border: '1px solid rgba(11,197,234,0.25)', padding: '2px 6px', borderRadius: 6 },
  right: { display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 },
  sihBadge: { fontSize: 10, fontWeight: 700, color: '#f0b429', border: '1px solid rgba(240,180,41,0.35)', padding: '4px 10px', borderRadius: 6 },
  authBtn: { fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', cursor: 'pointer', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', transition: 'all 0.2s' },
  menuBtn: { background: 'none', border: 'none', color: '#fff', fontSize: 20, cursor: 'pointer', flexShrink: 0 },
  mobileMenu: { background: 'rgba(10,15,30,0.98)', padding: '12px 20px 20px', display: 'flex', flexDirection: 'column', gap: 4, borderTop: '1px solid rgba(255,255,255,0.06)', maxHeight: '80vh', overflowY: 'auto' },
  mobileLink: { textDecoration: 'none', color: 'rgba(255,255,255,0.75)', padding: '10px 12px', borderRadius: 8, fontSize: 14, fontWeight: 500 },
};
