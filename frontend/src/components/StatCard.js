export default function StatCard({ icon, label, value, sub, color = '#1a3a5c', trend }) {
  return (
    <div className="card" style={{ ...s.card, borderLeft: `4px solid ${color}` }}>
      <div style={{ ...s.icon, color }}>{icon}</div>
      <div style={s.body}>
        <div style={s.label}>{label}</div>
        <div style={{ ...s.value, color }}>{value}</div>
        {sub && <div style={s.sub}>{sub}</div>}
        {trend !== undefined && (
          <div style={{ ...s.trend, color: trend >= 0 ? '#2e7d32' : '#c62828' }}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% YoY
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  card: { display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px' },
  icon: { fontSize: 26, minWidth: 32, textAlign: 'center' },
  body: { flex: 1 },
  label: { fontSize: 11, color: '#5a6a7a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
  value: { fontSize: 22, fontWeight: 700, lineHeight: 1.2, marginTop: 2 },
  sub: { fontSize: 11, color: '#5a6a7a', marginTop: 2 },
  trend: { fontSize: 11, fontWeight: 700, marginTop: 4 },
};
