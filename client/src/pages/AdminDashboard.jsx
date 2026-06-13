import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDashboard() {
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [pending, setPending] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [form, setForm] = useState({
    name: '',
    sport: 'football',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    registrationDeadline: '',
    location: '',
    status: 'upcoming',
  });

  const loadPending = async () => {
    const res = await api.get('/api/tournaments', { params: { pending: true } });
    setPending(res.data.data || []);
  };

  const loadAll = async () => {
    const res = await api.get('/api/tournaments', { params: { all: true } });
    setAllEvents(res.data.data || []);
  };

  const refresh = async () => {
    try {
      await Promise.all([loadPending(), loadAll()]);
    } catch (e) {
      setErr('Failed to load lists');
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createTournament = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      console.log('form data:', form); 
      const res = await api.post('/api/tournaments', form);
      setMsg(res.data.message || 'Created!');
      setForm({
        name: '',
        sport: 'football',
        description: '',
        startDate: '',
        endDate: '',
        startTime: '',
        endTime: '',
        registrationDeadline: '',
        location: '',
        status: 'upcoming',
      });
      refresh();
    } catch (error) {
      setErr(error.response?.data?.message || 'Create failed');
    }
  };

  const approve = async (id) => {
    try {
      await api.patch(`/api/tournaments/${id}/approve`);
      setMsg('Approved — users can see and join now.');
      refresh();
    } catch (error) {
      setErr(error.response?.data?.message || 'Approve failed');
    }
  };

  const reject = async (id) => {
    if (!window.confirm('Reject this proposal?')) return;
    try {
      await api.patch(`/api/tournaments/${id}/reject`, {
        adminNote: 'Does not meet requirements',
      });
      setMsg('Rejected.');
      refresh();
    } catch (error) {
      setErr(error.response?.data?.message || 'Reject failed');
    }
  };

  const cancel = async (id) => {
    if (!window.confirm('Cancel this activity?')) return;
    try {
      await api.patch(`/api/tournaments/${id}/cancel`, { adminNote: 'Cancelled by admin' });
      setMsg('Activity cancelled.');
      refresh();
    } catch (error) {
      setErr(error.response?.data?.message || 'Cancel failed');
    }
  };

  return (
    <section className="page">
      <h1>Admin Dashboard</h1>
      <p className="lead">Create activities, approve user proposals, or cancel events.</p>
      {msg && <p className="success">{msg}</p>}
      {err && <p className="error">{err}</p>}

      <h2>Create activity (published immediately)</h2>
      <form className="form" onSubmit={createTournament}>
        <label>
          Name
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>
          Sport
          <input name="sport" value={form.sport} onChange={onChange} required />
        </label>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={onChange} rows={2} />
        </label>
        <label>
  Location
  <input name="location" value={form.location} onChange={onChange} placeholder="e.g. Stadium A, Court 2" />
</label>
        <label>
          Start date
          <input type="date" name="startDate" value={form.startDate} onChange={onChange} required />
        </label>
        <label>
          End date
          <input type="date" name="endDate" value={form.endDate} onChange={onChange} required />
        </label>
        <label>
          Start time
          <input type="time" name="startTime" value={form.startTime} onChange={onChange} />
        </label>
        <label>
          End time
          <input type="time" name="endTime" value={form.endTime} onChange={onChange} />
        </label>
        <label>
          Registration deadline
          <input type="datetime-local" name="registrationDeadline" value={form.registrationDeadline} onChange={onChange} />
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={onChange}>
            <option value="upcoming">upcoming</option>
            <option value="active">active</option>
          </select>
        </label>
        <button className="btn primary" type="submit">
          Create &amp; publish
        </button>
      </form>

      <h2>Pending approval ({pending.length})</h2>
      {pending.length === 0 && <p className="page-msg">No user proposals waiting.</p>}
      <ul className="card-list">
        {pending.map((t) => (
          <li key={t._id} className="card">
            <h3>{t.name}</h3>
            <p>
              {t.sport} · by {t.createdBy?.name || t.createdBy?.email}
            </p>
            <p className="muted">{t.description}</p>
            <div className="actions">
              <button type="button" className="btn primary" onClick={() => approve(t._id)}>
                Approve
              </button>
              <button type="button" className="btn" onClick={() => reject(t._id)}>
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>

      <h2>All activities</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>Created by</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {allEvents.map((t) => (
            <tr key={t._id}>
              <td>{t.name}</td>
              <td>{t.status}</td>
              <td>{t.createdBy?.name || '—'}</td>
              <td>
                {t.status === 'pending_approval' && (
                  <>
                    <button type="button" className="btn" onClick={() => approve(t._id)}>
                      Approve
                    </button>{' '}
                    <button type="button" className="btn" onClick={() => reject(t._id)}>
                      Reject
                    </button>{' '}
                  </>
                )}
                {!['cancelled', 'completed', 'rejected'].includes(t.status) && (
                  <button type="button" className="btn" onClick={() => cancel(t._id)}>
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}