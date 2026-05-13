const FORMAT_COLORS = {
  mp4: '#3b82f6', mov: '#8b5cf6', mxf: '#06b6d4',
  mp3: '#10b981', wav: '#f59e0b', jpg: '#ef4444',
  png: '#ec4899', other: '#6b7280',
};

export default function MediaCard({ asset, onClick }) {
  const color = FORMAT_COLORS[asset.format] || '#6b7280';
  const sizeMB = asset.file_size ? (asset.file_size / 1024 / 1024).toFixed(1) + ' MB' : '—';

  return (
    <div style={styles.card} onClick={() => onClick(asset)}>
      <div style={{ ...styles.badge, background: color }}>{asset.format.toUpperCase()}</div>
      <h3 style={styles.title}>{asset.title}</h3>
      <p style={styles.desc}>{asset.description || 'No description provided.'}</p>
      <div style={styles.meta}>
        {asset.duration_formatted && <span>⏱ {asset.duration_formatted}</span>}
        <span>📦 {sizeMB}</span>
        <span>🗓 {new Date(asset.created_at).toLocaleDateString()}</span>
      </div>
      {asset.tags?.length > 0 && (
        <div style={styles.tags}>
          {asset.tags.map((t) => (
            <span key={t} style={styles.tag}>{t}</span>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: { background: '#1e293b', borderRadius: '10px', padding: '1.25rem', cursor: 'pointer', border: '1px solid #334155', transition: 'border-color 0.2s', ':hover': { borderColor: '#3b82f6' } },
  badge: { display: 'inline-block', padding: '2px 10px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem' },
  title: { color: '#f1f5f9', margin: '0 0 0.4rem', fontSize: '1rem', fontWeight: 600 },
  desc: { color: '#94a3b8', fontSize: '0.85rem', margin: '0 0 0.75rem', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  meta: { display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#64748b', flexWrap: 'wrap' },
  tags: { marginTop: '0.75rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' },
  tag: { background: '#0f172a', color: '#94a3b8', padding: '2px 8px', borderRadius: '99px', fontSize: '0.75rem', border: '1px solid #334155' },
};
