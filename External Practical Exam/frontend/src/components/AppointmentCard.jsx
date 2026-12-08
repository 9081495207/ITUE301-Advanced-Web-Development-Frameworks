import React from 'react';

const STATUS_STYLE_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#5eead4',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    borderColor: '#d1d5db',
  },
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

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP.booked;

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badges-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-doctor">{doctorName}</div>

      <div className="appointment-meta">
        <div>
          <span>Date: </span>
          <strong>{formatDateDDMMYYYY(date)}</strong>
        </div>
        <div>
          <span>Time Slot: </span>
          <strong>{timeSlot}</strong>
        </div>
        <div>
          <span>Visit Type: </span>
          <strong>{visitType}</strong>
        </div>
        <div>
          <span>Status: </span>
          <strong>{status}</strong>
        </div>
      </div>

      <div className="appointment-footer">
        <span className="fee-amount">Fee: ₹{fee}</span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
