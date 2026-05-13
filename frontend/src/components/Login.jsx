import { useState } from 'react';
import { authAPI } from '../api';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await authAPI.login(form.username, form.password);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      onLogin();
    } catch {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>MediaVault</h1>
        <p style={styles.subtitle}>Media Asset Management System</p>
        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' },
  card: { background: '#1e293b', padding: '2.5rem', borderRadius: '12px', width: '360px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' },
  title: { color: '#f1f5f9', margin: 0, fontSize: '1.8rem', fontWeight: 700 },
  subtitle: { color: '#94a3b8', marginBottom: '2rem', fontSize: '0.9rem' },
  input: { width: '100%', padding: '0.75rem 1rem', margin: '0.5rem 0', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', fontSize: '0.95rem', boxSizing: 'border-box' },
  button: { width: '100%', padding: '0.85rem', marginTop: '1rem', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#fff', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' },
  error: { color: '#ef4444', fontSize: '0.85rem', margin: '0.5rem 0' },
};
