import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api/v1';

const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setDoctorsLoading(true);
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.message || 'Failed to load doctors');
        }
        if (active) {
          const list = json.data || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctors list.');
        }
      } finally {
        if (active) {
          setDoctorsLoading(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render — not stored in separate state
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Could not book appointment');
      }

      setBookedAppointmentNo(json.data.appointmentNo);
    } catch (err) {
      setError(err.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '620px', margin: '0 auto' }}>
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p>Select a specialist, preferred date, slot, and consultation mode.</p>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {bookedAppointmentNo && (
          <div className="alert alert-success">
            Appointment confirmed! Your Appointment No is{' '}
            <strong>{bookedAppointmentNo}</strong>.
          </div>
        )}

        {doctorsLoading ? (
          <div className="loading-box">Loading available doctors...</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                className="form-control"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">-- Choose a Doctor --</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                className="form-control"
                value={date}
                min={getTodayDateString()}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                className="form-control"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                className="form-control"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-Person (100% fee)</option>
                <option value="video">Video Consultation (20% discount)</option>
              </select>
            </div>

            <div className="fee-preview" data-testid="payable-fee">
              <span>Payable fee: ₹{payableFee !== null ? payableFee : '__'}</span>
              {selectedDoctor && (
                <small>
                  Base fee: ₹{selectedDoctor.consultationFee} ({visitType})
                </small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking Appointment...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
