import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function MyRegistrations() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/participants/my');
      setList(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this registration?')) return;
    try {
      await api.delete(`/api/participants/${id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  return (
    <section className="page">
      <h1>My registrations</h1>
      <p className="lead">Tournaments you signed up for.</p>
      <Link className="btn primary" to="/tournaments">
        Browse more tournaments
      </Link>
      {loading && <p className="page-msg">Loading…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && list.length === 0 && (
        <p className="page-msg">You have not joined any tournament yet.</p>
      )}
      <ul className="card-list" style={{ marginTop: '1rem' }}>
        {list.map((r) => (
          <li key={r._id} className="card">
            <h2>{r.tournament?.name || 'Tournament'}</h2>
            <p className="badge">
              {r.tournament?.sport} · status: {r.status}
            </p>
            <p>
              <strong>Name:</strong> {r.participantName}
            </p>
            <p>
              <strong>Phone:</strong> {r.phone}
            </p>
            {r.teamName && (
              <p>
                <strong>Team:</strong> {r.teamName}
              </p>
            )}
            <div className="actions" style={{ marginTop: '0.75rem' }}>
  {r.tournament?._id && (
    <Link className="btn" to={`/tournaments/${r.tournament._id}`}>
      View tournament
    </Link>
  )}
  {r.status !== 'cancelled' && (
    <button type="button" className="btn" onClick={() => cancel(r._id)}>
      Cancel
    </button>
  )}
</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
