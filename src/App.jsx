import { useState, useEffect } from 'react';
import './App.css';

import Navbar           from './components/Navbar/Navbar';
import LocationSelector from './components/LocationSelector/LocationSelector';
import NextPrayer       from './components/NextPrayer/NextPrayer';
import PrayerTimes      from './components/PrayerTimes/PrayerTimes';
import LoadingScreen    from './components/LoadingScreen/LoadingScreen';

import { usePrayerTimes } from './hooks/usePrayerTimes';
import { getNextPrayer }  from './utils/prayerUtils';

function App() {
  const [location,    setLocation]    = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  /* ── Live clock: tick every second ── */
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { timings, loading, error, dateStr, timezone } = usePrayerTimes(location);

  /* getNextPrayer now uses IANA timezone, not device Date */
  const nextPrayer = timings ? getNextPrayer(timings, timezone) : null;

  const showContent  = timings && !loading && !error;
  const showWelcome  = !location && !loading;
  const showError    = !!error && !loading;

  return (
    <div className="app">
      <Navbar
        currentTime={currentTime}
        locationDisplayName={location?.displayName}
        dateStr={dateStr}
      />

      <main className="app__main">
        <div className="app__container">

          {/* Location input — compact when a location is already chosen */}
          <section className="app__section" aria-label="Location">
            <LocationSelector
              onLocationChange={setLocation}
              currentLocation={location}
            />
          </section>

          {/* Loading */}
          {loading && <LoadingScreen />}

          {/* Error */}
          {showError && (
            <div className="app__error" role="alert">
              <span className="app__error-icon" aria-hidden="true">⚠</span>
              <p className="app__error-msg">{error}</p>
              <button
                id="retry-btn"
                className="app__error-retry"
                onClick={() => setLocation({ ...location })}
              >Try again</button>
            </div>
          )}

          {/* Prayer content */}
          {showContent && (
            <div className="app__content" key={location?.displayName}>
              {dateStr && (
                <p className="app__date-label">
                  <CalendarSvg />
                  {dateStr}
                </p>
              )}
              <div className="app__grid">
                <div className="app__col-left">
                  {nextPrayer && (
                    <NextPrayer
                      prayer={nextPrayer}
                      currentTime={currentTime}
                      timezone={timezone}
                      timings={timings}
                    />
                  )}
                </div>
                <div className="app__col-right">
                  <PrayerTimes
                    timings={timings}
                    nextPrayer={nextPrayer}
                    currentTime={currentTime}
                    timezone={timezone}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Welcome (no location yet) */}
          {showWelcome && (
            <div className="app__welcome" aria-hidden="true">
              <div className="app__welcome-dots">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="app__dot"
                    style={{ animationDelay: `${i * 0.3}s` }}
                  />
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

function CalendarSvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

export default App;
