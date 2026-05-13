import { useState } from 'react';

const FORMATS = ['', 'mp4', 'mov', 'mxf', 'mp3', 'wav', 'jpg', 'png', 'other'];

export default function SearchBar({ onSearch }) {
  const [q, setQ] = useState('');
  const [format, setFormat] = useState('');
  const [tags, setTags] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ q, format, tags });
  };

  const handleReset = () => {
    setQ(''); setFormat(''); setTags('');
    onSearch({});
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <input
        style={styles.input}
        type="text"
        placeholder="Search assets…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <select style={styles.select} value={format} onChange={(e) => setFormat(e.target.value)}>
        {FORMATS.map((f) => (
          <option key={f} value={f}>{f || 'All Formats'}</option>
        ))}
      </select>
      <input
        style={styles.input}
        type="text"
        placeholder="Tags (comma separated)"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
      />
      <button style={styles.btn} type="submit">Search</button>
      <button style={{ ...styles.btn, background: '#475569' }} type="button" onClick={handleReset}>Reset</button>
    </form>
  );
}

const styles = {
  form: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' },
  input: { flex: 1, minWidth: '160px', padding: '0.65rem 1rem', borderRadius: '8px', border: '1px solid #334155', background: '#1e293b', color: '#f1f5f9', fontSize: '0.9rem' },
  select: { padding: '0.65rem 1rem', borderRadius: '8px', border: '1px solid #334155', background: '#1e293b', color: '#f1f5f9', fontSize: '0.9rem' },
  btn: { padding: '0.65rem 1.4rem', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' },
};
