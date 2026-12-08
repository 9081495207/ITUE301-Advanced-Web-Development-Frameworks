import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Stethoscope, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="navbar-brand">
        <Stethoscope size={22} />
        <span>MediSlot Clinic</span>
      </Link>

      <div className="navbar-links">
        {!token && (
          <Link to="/" className={isActive('/')}>
            Login
          </Link>
        )}

        {token && role === 'patient' && (
          <>
            <Link to="/book" className={isActive('/book')}>
              Book Appointment
            </Link>
            <Link to="/my-appointments" className={isActive('/my-appointments')}>
              My Appointments
            </Link>
          </>
        )}

        {token && role === 'doctor' && (
          <Link to="/doctor" className={isActive('/doctor')}>
            Doctor Panel
          </Link>
        )}

        {token && (
          <div className="nav-user">
            <span>{user?.name}</span>
            <span className="role-chip">{role}</span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
