import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, RefreshCw, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api/v1';

const NEXT_STATUS_LABEL = {
  booked: 'Check In Patient',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Mark Completed',
};

function formatDateDDMMYYYY(rawDate) {
  if (!rawDate) return 'N/A';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPanelData = async () => {
    setLoading(true);
    setError('');
    try {
      const [docRes, apptRes] = await Promise.all([
        fetch(`${API_URL}/doctors`),
        fetch(`${API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (apptRes.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const docJson = await docRes.json();
      const apptJson = await apptRes.json();

      if (!docRes.ok || !apptRes.ok) {
        throw new Error(apptJson.message || docJson.message || 'Failed to load doctor panel');
      }

      setDoctors(docJson.data || []);
      setAppointments(apptJson.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load doctor tools.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPanelData();
  }, [token]);

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to update availability');
      setDoctors((prev) => prev.map((d) => (d._id === doctorId ? json.data : d)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdvanceStatus = async (appointmentId) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to advance status');
      setAppointments((prev) =>
        prev.map((a) => (a._id === appointmentId ? json.data : a))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={24} />
            Doctor Panel
          </h1>
          <p>Manage clinic availability and move patients forward through consultation stages.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={loadPanelData}>
          <RefreshCw size={15} />
          Refresh Queue
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card loading-box">Loading doctor workspace...</div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <UserCheck size={18} />
              Appointment Status Updates
            </h2>
            {appointments.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>
                No patient appointments queued yet. Status transition controls will appear here as bookings arrive.
              </p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Appointment No</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date &amp; Slot</th>
                      <th>Visit</th>
                      <th>Current Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => {
                      const nextLabel = NEXT_STATUS_LABEL[appt.status];
                      return (
                        <tr key={appt._id}>
                          <td>
                            <span className="appointment-no">{appt.appointmentNo}</span>
                          </td>
                          <td>{appt.patientId?.name || 'Patient'}</td>
                          <td>{appt.doctorId?.name || 'Doctor'}</td>
                          <td>
                            {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot}
                          </td>
                          <td>{appt.visitType}</td>
                          <td>
                            <strong>{appt.status}</strong>
                          </td>
                          <td>
                            {nextLabel ? (
                              <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => handleAdvanceStatus(appt._id)}
                              >
                                {nextLabel}
                              </button>
                            ) : (
                              <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                                No further steps
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
              Doctor Availability &amp; Cache Invalidation
            </h2>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Fee</th>
                    <th>Availability</th>
                    <th>Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc._id}>
                      <td>{doc.name}</td>
                      <td>{doc.specialization}</td>
                      <td>₹{doc.consultationFee}</td>
                      <td>{doc.isAvailable ? 'Available' : 'Unavailable'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => handleToggleAvailability(doc._id)}
                        >
                          {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
