import { useState } from 'react';
import { ArrowRightIcon, LockIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { PostageStamp } from '../components/PostageStamp.jsx';

export function PrivateLinkGate({ onUnlock }) {
  const [tokenInput, setTokenInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const raw = tokenInput.trim();
    if (!raw) return;
    // Allow pasting either a raw token or a full `/#k=TOKEN` link
    const match = raw.match(/#k=([^&]+)/);
    onUnlock(match ? decodeURIComponent(match[1]) : raw);
  };

  return (
    <>
      <Masthead title="Mornings With You" />

      <main className="screen-body screen-body--centered">
        <div className="delivery-banner">
          <PostageStamp
            variant="large"
            label="365"
            icon={<LockIcon size={28} />}
          />
          <p className="delivery-script">private delivery</p>
        </div>

        <div className="page-intro">
          <p className="eyebrow">For your eyes only</p>
          <h1 className="page-title page-title--compact">
            Open with your
            <br />
            private link
          </h1>
          <p className="page-subtitle">
            This keepsake is tied to your personal link (<code>/#k=TOKEN</code>).
            Once opened, it stays saved on this device.
          </p>
        </div>

        <form className="gate-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="gate-input"
            placeholder="Paste token or /#k=TOKEN"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            aria-label="Private link token"
          />
          <button type="submit" className="btn btn-primary" disabled={!tokenInput.trim()}>
            <span>Open my letters</span>
            <ArrowRightIcon size={17} />
          </button>
        </form>
      </main>
    </>
  );
}
