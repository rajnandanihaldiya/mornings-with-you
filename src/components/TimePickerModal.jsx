import { useState } from 'react';
import { CloseIcon } from './Icons.jsx';

const PRESETS = ['07:00', '08:00', '09:00', '10:00'];

export function TimePickerModal({ value, onSave, onClose }) {
  const [draft, setDraft] = useState(value || '08:00');

  const formatPreset = (t) => {
    const [h] = t.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:00 ${period}`;
  };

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
            Reminder time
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
          Choose when you’d like a gentle nudge each morning (in your local time).
        </p>

        <input
          type="time"
          className="time-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Reminder time"
        />

        <div className="preset-row">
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
