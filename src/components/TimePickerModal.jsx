import { useState } from 'react';
import { CloseIcon } from './Icons.jsx';

const PRESETS = [
  '06:00',
  '06:30',
  '07:00',
  '07:30',
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '12:00',
];

function formatPreset(time24) {
  const [h, m] = time24.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function TimePickerModal({ value, onSave, onClose }) {
  const [draft, setDraft] = useState(value || '08:00');

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="time-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div className="sheet-header">
          <h2 id="time-picker-title" className="sheet-title">
            Choose your time
          </h2>
          <button
            type="button"
            className="sheet-close"
            onClick={onClose}
            aria-label="Close"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <p className="page-subtitle">
          Pick any time that suits your morning (in your local time).
        </p>

        <input
          type="time"
          className="time-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Custom reminder time"
        />

        <p className="eyebrow" style={{ marginBottom: 10 }}>
          Quick options
        </p>
        <div className="preset-grid">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`preset-chip ${draft === preset ? 'preset-chip--active' : ''}`}
              onClick={() => setDraft(preset)}
            >
              {formatPreset(preset)}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            onSave(draft || '08:00');
            onClose();
          }}
        >
          Save time
        </button>
      </div>
    </div>
  );
}
