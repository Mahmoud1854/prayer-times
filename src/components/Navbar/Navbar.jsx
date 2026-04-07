import './Navbar.css';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function Navbar({ currentTime, locationDisplayName }) {
  const h = currentTime.getHours();
  const m = String(currentTime.getMinutes()).padStart(2, '0');
  const s = String(currentTime.getSeconds()).padStart(2, '0');
  const per = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;

  const day = DAYS[currentTime.getDay()];
  const date = currentTime.getDate();
  const month = MONTHS[currentTime.getMonth()];
  const year = currentTime.getFullYear();

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar__container">

        <div className="navbar__brand">
          <div className="navbar__logo" aria-hidden="true">
            <MoonSvg />
          </div>
          <span className="navbar__title">Prayer Times</span>
        </div>

        {locationDisplayName && (
          <div className="navbar__location" aria-label="Current location">
            <PinSvg />
            <span>{locationDisplayName}</span>
          </div>
        )}

        <div className="navbar__datetime">
          <span className="navbar__clock">{`${h12}:${m}:${s} ${per}`}</span>
          <span className="navbar__date">{day}, {month} {date}, {year}</span>
        </div>

      </div>
    </nav>
  );
}

function MoonSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

function PinSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}

export default Navbar;
