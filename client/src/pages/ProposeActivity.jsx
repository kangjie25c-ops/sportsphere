import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ProposeActivity() {
  const navigate = useNavigate();
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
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
  });

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await api.post('/api/tournaments', form);
      setMsg(res.data.message || 'Submitted for admin approval.');
      setTimeout(() => navigate('/my-activities'), 1500);
    } catch (error) {
      setErr(error.response?.data?.message || 'Submit failed');
    }
  };

  return (
    <section className="page narrow">
      <h1>Propose an activity</h1>
      <p className="lead">
        Suggest a new tournament. An admin must approve before it appears in the public list.
      </p>
      {msg && <p className="success">{msg}</p>}
      {err && <p className="error">{err}</p>}
      <form className="form" onSubmit={submit}>
        <label>
          Activity name *
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>
          Sport *
          <input name="sport" value={form.sport} onChange={onChange} required />
        </label>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={onChange} rows={3} />
        </label>
        <label>
  Location
  <input name="location" value={form.location} onChange={onChange} placeholder="e.g. Stadium A, Court 2" />
</label>
        <label>
          Start date *
          <input type="date" name="startDate" value={form.startDate} onChange={onChange} required />
        </label>
        <label>
          End date *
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
        <button className="btn primary" type="submit">
          Submit for approval
        </button>
      </form>
      <p>
        <Link to="/my-activities">View my proposed activities</Link>
      </p>
    </section>
  );
}