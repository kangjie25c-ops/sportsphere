import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Tournaments from './pages/Tournaments';
import TournamentDetail from './pages/TournamentDetail';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import MyRegistrations from './pages/MyRegistrations';
import MyActivities from './pages/MyActivities';
import ProposeActivity from './pages/ProposeActivity';
import NotFound from './pages/NotFound';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/tournaments"
              element={
                <PrivateRoute>
                  <Tournaments />
                </PrivateRoute>
              }
            />
            <Route
              path="/tournaments/:id"
              element={
                <PrivateRoute>
                  <TournamentDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-registrations"
              element={
                <PrivateRoute>
                  <MyRegistrations />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-activities"
              element={
                <PrivateRoute>
                  <MyActivities />
                </PrivateRoute>
              }
            />
            <Route
              path="/propose"
              element={
                <PrivateRoute>
                  <ProposeActivity />
                </PrivateRoute>
              }
            />
        
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
