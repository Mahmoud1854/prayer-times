import './LoadingScreen.css';

function LoadingScreen() {
  return (
    <div className="loading" role="status" aria-label="Loading prayer times">
      <div className="loading__ring">
        <svg className="loading__svg" viewBox="0 0 50 50" width="56" height="56">
          <circle
            cx="25" cy="25" r="20"
            fill="none"
            stroke="var(--primary-container)"
            strokeWidth="3"
            strokeDasharray="100 28"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="loading__text">Fetching prayer times…</p>
      <span className="loading__sub">Connecting to Aladhan API</span>
    </div>
  );
}

export default LoadingScreen;
