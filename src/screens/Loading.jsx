import { Masthead } from '../components/Masthead.jsx';

export function Loading() {
  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav" aria-busy="true">
        <div className="page-intro">
          <h1 className="page-title">Today</h1>
          <p className="page-subtitle">Your morning letter is on its way.</p>
        </div>

        <div className="letter-card" aria-hidden="true">
          <div className="letterhead">
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
              <div className="skeleton-line" style={{ width: '48%' }} />
              <div className="skeleton-line" style={{ width: '24%' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 22 }}>
            <div className="skeleton-line" style={{ width: '28%' }} />
            <div className="skeleton-line" style={{ width: '98%' }} />
            <div className="skeleton-line" style={{ width: '78%' }} />
            <div className="skeleton-line" style={{ width: '96%' }} />
            <div className="skeleton-line" style={{ width: '68%' }} />
            <div className="skeleton-line" style={{ width: '32%' }} />
          </div>
        </div>

        <div className="loading-caption">
          <p className="loading-script">Just a moment…</p>
          <p className="page-subtitle">Fetching today’s letter.</p>
        </div>
      </main>
    </>
  );
}
