import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Home() {
  const { user, isAdmin } = useAuth();
  const [upcoming, setUpcoming] = useState([]);

  useEffect(() => {
    if (!user) return;
    api
      .get('/api/tournaments', { params: { status: 'upcoming' } })
      .then((res) => setUpcoming((res.data.data || []).slice(0, 3)))
      .catch(() => {});
  }, [user]);

  return (
    <section className="page">
      <h1>SportSphere</h1>
      <p className="lead">
        Browse tournaments, register with your name and phone, and track your sign-ups.
      </p>
      {!user && (
        <div className="actions">
          <Link className="btn primary" to="/register">
            Create account
          </Link>
          <Link className="btn" to="/login">
            Login
          </Link>
        </div>
      )}
      {user && (
        <>
          <div className="actions">
            <Link className="btn primary" to="/tournaments">
              Browse tournaments
            </Link>
            {!isAdmin && (
              <Link className="btn" to="/propose">
                Propose activity
              </Link>
            )}
            <Link className="btn" to="/my-activities">
              My activities
            </Link>
            <Link className="btn" to="/my-registrations">
              My registrations
            </Link>
            {isAdmin && (
              <Link className="btn" to="/admin">
                Admin dashboard
              </Link>
            )}
          </div>
          {upcoming.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h2>Upcoming tournaments</h2>
              <ul className="card-list">
                {upcoming.map((t) => (
                  <li key={t._id} className="card">
                    <h3>{t.name}</h3>
                    <p>
                      {t.sport} · {t.status}
                    </p>
                    <Link className="btn primary" to={`/tournaments/${t._id}`}>
                      View &amp; join
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
