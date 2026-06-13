import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const statusLabel = {
  pending_approval: 'Waiting for admin',
  upcoming: 'Approved',
  active: 'Active',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
};

export default function MyActivities() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const res = await api.get('/api/tournaments', { params: { mine: true } });
      setList(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this activity?')) return;
    try {
      await api.patch(`/api/tournaments/${id}/cancel`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  return (
    <section className="page">
      <h1>My activities</h1>
      <p className="lead">Activities you proposed or created.</p>
      <div className="actions">
        <Link className="btn primary" to="/propose">
          Propose new activity
        </Link>
      </div>
      {error && <p className="error">{error}</p>}
      {list.length === 0 && <p className="page-msg">No activities yet.</p>}
      <ul className="card-list" style={{ marginTop: '1rem' }}>
        {list.map((t) => (
<li key={t._id} className="card">
  <h2>{t.name}</h2>
  <p className="badge">
    {t.sport} · {statusLabel[t.status] || t.status}
  </p>
  {t.adminNote && <p className="muted">Admin: {t.adminNote}</p>}
  <div className="actions" style={{ marginTop: '0.75rem' }}>
    {['upcoming', 'active'].includes(t.status) && (
      <Link className="btn" to={`/tournaments/${t._id}`}>
        Open
      </Link>
    )}
    {['pending_approval', 'upcoming'].includes(t.status) && (
      <button type="button" className="btn" onClick={() => cancel(t._id)}>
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
