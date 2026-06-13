import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function TournamentDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [participants, setParticipants] = useState([]);
  const [summary, setSummary] = useState(null);
  const [myReg, setMyReg] = useState(null);
  const [form, setForm] = useState({
    participantName: user?.name || '',
    phone: '',
    email: user?.email || '',
    teamName: '',
    emergencyContact: '',
    notes: '',
  });

  const loadTournament = async () => {
    const res = await api.get(`/api/tournaments/${id}`);
    setItem(res.data.data);
  };

  const loadParticipants = async () => {
    try {
      const res = await api.get(`/api/participants/tournament/${id}`);
      setParticipants(res.data.data || []);
      setSummary(res.data.summary);
      const mine = (res.data.data || []).find((r) => {
        const uid = r.user?._id || r.user;
        return uid && user?.id && uid.toString() === user.id.toString();
      });
      setMyReg(mine && mine.status !== 'cancelled' ? mine : null);
    } catch {
      setParticipants([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        await loadTournament();
        await loadParticipants();
      } catch (err) {
        setError(err.response?.data?.message || 'Not found');
      }
    };
    load();
  }, [id, user?.id]);

  useEffect(() => {
    setForm((f) => ({
      ...f,
      participantName: user?.name || f.participantName,
      email: user?.email || f.email,
    }));
  }, [user]);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const joinTournament = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await api.post('/api/participants', { ...form, tournament: id });
      setMsg('Registration submitted! Status: pending until admin confirms.');
      await loadParticipants();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const cancelMine = async () => {
    if (!myReg || !window.confirm('Cancel your registration?')) return;
    try {
      await api.delete(`/api/participants/${myReg._id}`);
      setMsg('Registration cancelled.');
      setMyReg(null);
      await loadParticipants();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  const setStatus = async (regId, status) => {
    try {
      await api.patch(`/api/participants/${regId}/status`, { status });
      await loadParticipants();
      setMsg(`Updated to ${status}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  if (error && !item) {
    return (
      <section className="page">
        <p className="error">{error}</p>
        <Link to="/tournaments">Back</Link>
      </section>
    );
  }

  if (!item) {
    return <p className="page-msg">Loading…</p>;
  }

const deadlinePassed = item.registrationDeadline && new Date() > new Date(item.registrationDeadline);
const canJoin = ['upcoming', 'active'].includes(item.status) && !myReg && !deadlinePassed;
  const isPending = item.status === 'pending_approval';

  return (
    <section className="page">
      <Link to="/tournaments">← Back to list</Link>
      <h1>{item.name}</h1>
      <p className="badge">
        {item.sport} · {item.status}
      </p>
      <p>{item.description || 'No description.'}</p>
<p className="muted">
  📅 {new Date(item.startDate).toLocaleDateString()}
  {item.startTime && ` · ${item.startTime}`} –{' '}
  {new Date(item.endDate).toLocaleDateString()}
  {item.endTime && ` · ${item.endTime}`}
</p>
{item.location && <p className="muted">📍 {item.location}</p>}
{item.registrationDeadline && (
  <p className="muted">
    ⏰ Registration deadline:{' '}
    {new Date(item.registrationDeadline).toLocaleString()}
    {new Date() > new Date(item.registrationDeadline) ? (
      <span style={{ color: '#e74c3c', marginLeft: 8 }}>(Closed)</span>
    ) : (
      <span style={{ color: '#e67e22', marginLeft: 8 }}>
        (Open)
      </span>
    )}
  </p>
)}
      {summary && (
        <p className="muted">
          Participants: {summary.total} (confirmed {summary.confirmed}, pending{' '}
          {summary.pending})
        </p>
      )}

      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}

      {myReg && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2>You are registered</h2>
          <p>
            <strong>Name:</strong> {myReg.participantName} · <strong>Phone:</strong>{' '}
            {myReg.phone}
          </p>
          <p>
            Status: <span className="badge">{myReg.status}</span>
          </p>
          {myReg.status !== 'cancelled' && (
            <button type="button" className="btn" onClick={cancelMine}>
              Cancel registration
            </button>
          )}
        </div>
      )}

      {canJoin && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2>Join this tournament</h2>
          <p className="muted">Fill in your details to register.</p>
          <form className="form" onSubmit={joinTournament}>
            <label>
              Full name *
              <input
                name="participantName"
                value={form.participantName}
                onChange={onChange}
                required
              />
            </label>
            <label>
              Phone number *
              <input
                name="phone"
                value={form.phone}
                onChange={onChange}
                placeholder="e.g. 012-3456789"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={onChange}
              />
            </label>
            <label>
              Team / group name (optional)
              <input name="teamName" value={form.teamName} onChange={onChange} />
            </label>
            <label>
              Emergency contact (optional)
              <input
                name="emergencyContact"
                value={form.emergencyContact}
                onChange={onChange}
              />
            </label>
            <label>
              Notes (optional)
              <textarea name="notes" value={form.notes} onChange={onChange} rows={2} />
            </label>
            <button className="btn primary" type="submit">
              Submit registration
            </button>
          </form>
        </div>
      )}

      {isPending && (
        <p className="page-msg">
          This activity is waiting for admin approval. Registration opens after approval.
        </p>
      )}

      {item.status === 'cancelled' && (
        <p className="error">This activity has been cancelled.</p>
      )}

      {item.status === 'rejected' && (
        <p className="error">This activity was rejected by admin.</p>
      )}

      {item.status === 'completed' && !myReg && (
        <p className="page-msg">This tournament has ended. Registration is closed.</p>
      )}

      <div style={{ marginTop: '1.5rem' }}>
        <h2>Participant list</h2>
        {participants.length === 0 ? (
          <p className="page-msg">No participants yet. Be the first to join!</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Team</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {participants
                .filter((p) => p.status !== 'cancelled')
                .map((p) => (
                  <tr key={p._id}>
                    <td>{p.participantName}</td>
                    <td>{p.phone}</td>
                    <td>{p.teamName || '—'}</td>
                    <td>{p.status}</td>
                    {isAdmin && (
                      <td>
                        {p.status === 'pending' && (
                          <button
                            type="button"
                            className="btn"
                            onClick={() => setStatus(p._id, 'confirmed')}
                          >
                            Confirm
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
