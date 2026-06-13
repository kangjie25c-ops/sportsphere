import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

// 倒计时helper
function getCountdown(dateStr) {
  const diff = new Date(dateStr) - new Date();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${mins}m left`;
}

export default function Tournaments() {
  const [list, setList] = useState([]);
  const [sport, setSport] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [, setTick] = useState(0);

  // 每分钟更新倒计时
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (sport) params.sport = sport;
      if (status) params.status = status;
      if (q) params.q = q;
      const res = await api.get('/api/tournaments', { params });
      const tournaments = res.data.data || [];

      const withCounts = await Promise.all(
        tournaments.map(async (t) => {
          try {
            const r = await api.get(`/api/participants/tournament/${t._id}/count`);
            return { ...t, registrationCount: r.data.count };
          } catch {
            return { ...t, registrationCount: 0 };
          }
        })
      );

      setList(withCounts);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tournaments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="page">
      <h1>Tournaments</h1>
      <div className="filters">
        <input
          placeholder="Search name…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <input
          placeholder="Sport (e.g. football)"
          value={sport}
          onChange={(e) => setSport(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All status</option>
          <option value="upcoming">upcoming</option>
          <option value="active">active</option>
        </select>
        <button type="button" className="btn primary" onClick={load}>
          Search
        </button>
      </div>
      {loading && <p className="page-msg">Loading…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && list.length === 0 && (
        <p className="page-msg">No tournaments found.</p>
      )}
      <ul className="card-list">
        {list.map((t) => (
          <li key={t._id} className="card">
            <h2>{t.name}</h2>
            <p>{t.sport} · {t.status}</p>
            <p className="muted">
              📅 {new Date(t.startDate).toLocaleDateString()}
              {t.startTime && ` · ${t.startTime}`} –{' '}
              {new Date(t.endDate).toLocaleDateString()}
              {t.endTime && ` · ${t.endTime}`}
            </p>
            {t.registrationDeadline && (
              <p className="muted">
                ⏰ Deadline: {new Date(t.registrationDeadline).toLocaleString()}
                {getCountdown(t.registrationDeadline) && (
                  <span style={{ color: '#e67e22', marginLeft: 8 }}>
                    ({getCountdown(t.registrationDeadline)})
                  </span>
                )}
              </p>
            )}
            {t.location && <p className="muted">📍 {t.location}</p>}
            <p className="muted">👥 {t.registrationCount ?? 0} registered</p>
            <Link className="btn primary" to={`/tournaments/${t._id}`}>
              View &amp; join
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}