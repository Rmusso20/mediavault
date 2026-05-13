import { useState, useEffect, useCallback } from 'react';
import Login from './components/Login';
import SearchBar from './components/SearchBar';
import MediaCard from './components/MediaCard';
import { assetsAPI } from './api';

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('access_token'));
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);

  const fetchAssets = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const hasQuery = params.q || params.format || params.tags;
      const { data } = hasQuery
        ? await assetsAPI.search(params)
        : await assetsAPI.list();
      const results = hasQuery ? data.results : data.results || data;
      const count = hasQuery ? data.count : data.count || results.length;
      setAssets(results);
      setTotal(count);
    } catch (e) {
      setError('Failed to load assets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) fetchAssets();
  }, [authed, fetchAssets]);

  const handleLogout = () => {
    localStorage.clear();
    setAuthed(false);
    setAssets([]);
  };

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  return (
    <div style={styles.app}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.logo}>MediaVault</h1>
          <span style={styles.logoSub}>Media Asset Management</span>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </header>

      {/* Main */}
      <main style={styles.main}>
        <SearchBar onSearch={fetchAssets} />

        <p style={styles.count}>{total} asset{total !== 1 ? 's' : ''}</p>

        {loading && <p style={styles.msg}>Loading…</p>}
        {error && <p style={{ ...styles.msg, color: '#ef4444' }}>{error}</p>}

        <div style={styles.grid}>
          {assets.map((asset) => (
            <MediaCard key={asset.id} asset={asset} onClick={setSelected} />
          ))}
        </div>

        {!loading && assets.length === 0 && !error && (
          <p style={styles.msg}>No assets found.</p>
        )}
      </main>

      {/* Detail Modal */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button style={styles.close} onClick={() => setSelected(null)}>✕</button>
            <h2 style={styles.modalTitle}>{selected.title}</h2>
            <p style={{ color: '#94a3b8', marginBottom: '1rem' }}>{selected.description}</p>
            <table style={styles.table}>
              <tbody>
                {[
                  ['Format', selected.format?.toUpperCase()],
                  ['Duration', selected.duration_formatted || '—'],
                  ['File Size', selected.file_size ? (selected.file_size / 1024 / 1024).toFixed(2) + ' MB' : '—'],
                  ['Path', selected.file_path || '—'],
                  ['Created', new Date(selected.created_at).toLocaleString()],
                  ['Tags', selected.tags?.join(', ') || '—'],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td style={styles.tdKey}>{k}</td>
                    <td style={styles.tdVal}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {selected.metadata && Object.keys(selected.metadata).length > 0 && (
              <>
                <h4 style={{ color: '#94a3b8', marginTop: '1rem' }}>Extra Metadata</h4>
                <pre style={styles.pre}>{JSON.stringify(selected.metadata, null, 2)}</pre>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  app: { minHeight: '100vh', background: '#0f172a', color: '#f1f5f9', fontFamily: 'system-ui, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', borderBottom: '1px solid #1e293b', background: '#0f172a', position: 'sticky', top: 0, zIndex: 10 },
  logo: { margin: 0, fontSize: '1.4rem', fontWeight: 700, color: '#f1f5f9' },
  logoSub: { fontSize: '0.75rem', color: '#64748b' },
  logoutBtn: { padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #334155', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem' },
  main: { maxWidth: '1200px', margin: '0 auto', padding: '2rem' },
  count: { color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  msg: { textAlign: 'center', color: '#64748b', padding: '3rem' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#1e293b', borderRadius: '12px', padding: '2rem', maxWidth: '600px', width: '90%', maxHeight: '80vh', overflowY: 'auto', position: 'relative' },
  close: { position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' },
  modalTitle: { color: '#f1f5f9', margin: '0 0 0.5rem' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tdKey: { color: '#64748b', padding: '0.4rem 0', fontSize: '0.85rem', width: '120px', verticalAlign: 'top' },
  tdVal: { color: '#f1f5f9', padding: '0.4rem 0', fontSize: '0.85rem' },
  pre: { background: '#0f172a', padding: '1rem', borderRadius: '8px', fontSize: '0.8rem', color: '#94a3b8', overflow: 'auto' },
};
