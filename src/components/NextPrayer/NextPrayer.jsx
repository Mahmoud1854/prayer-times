import { useState, useEffect } from 'react';
import { getCountdown, getProgress, formatTime12, pad2, PRAYER_META } from '../../utils/prayerUtils';
import './NextPrayer.css';

/* Self-contained countdown — owns its own 1-second interval */
function NextPrayer({ prayer, timezone }) {
  const [tick, setTick] = useState(() => ({
    ...getCountdown(prayer.time, timezone),
    progress: getProgress(prayer.prevTime, prayer.time, timezone),
  }));

  useEffect(() => {
    /* Re-compute immediately whenever the prayer or timezone changes */
    setTick({
      ...getCountdown(prayer.time, timezone),
      progress: getProgress(prayer.prevTime, prayer.time, timezone),
    });

    /* Then tick every second — seconds: 59 → 58 → … → 0, minute drops */
    const id = setInterval(() => {
      setTick({
        ...getCountdown(prayer.time, timezone),
        progress: getProgress(prayer.prevTime, prayer.time, timezone),
      });
    }, 1000);

    return () => clearInterval(id);
  }, [prayer.time, prayer.prevTime, timezone]);

  const { hours, minutes, seconds, progress } = tick;
  const meta     = PRAYER_META[prayer.name];
  const nextTime = formatTime12(prayer.time);

  return (
    <article className="next-prayer" aria-label={`Next prayer: ${prayer.name}`}>
      {/* Pulsating glow layer */}
      <div className="next-prayer__glow" aria-hidden="true" />

      {/* Badge */}
      <div className="next-prayer__badge">
        <PulseRing />
        <span>Next Prayer</span>
      </div>

      {/* Prayer identity */}
      <div className="next-prayer__identity">
        <div className="next-prayer__icon" aria-hidden="true">
          <PrayerSvg name={prayer.name} />
        </div>
        <div>
          <h2 className="next-prayer__name">{prayer.name}</h2>
          <span className="next-prayer__arabic">{meta?.arabic}</span>
        </div>
      </div>

      {/* Iqama time */}
      <p className="next-prayer__iqama">{nextTime}</p>

      {/* Countdown */}
      <div className="next-prayer__countdown" aria-live="polite" aria-label="Countdown">
        <CountUnit value={pad2(hours)}   label="hrs"  />
        <span className="next-prayer__sep">:</span>
        <CountUnit value={pad2(minutes)} label="min"  />
        <span className="next-prayer__sep">:</span>
        <CountUnit value={pad2(seconds)} label="sec"  />
      </div>

      {/* Progress bar */}
      <div className="next-prayer__track" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin="0" aria-valuemax="100">
        <div
          className="next-prayer__fill"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="next-prayer__track-labels">
        <span>{formatTime12(prayer.prevTime)}</span>
        <span>{formatTime12(prayer.time)}</span>
      </div>
    </article>
  );
}

function CountUnit({ value, label }) {
  return (
    <div className="next-prayer__unit">
      <span className="next-prayer__digits" key={value}>{value}</span>
      <span className="next-prayer__unit-label">{label}</span>
    </div>
  );
}

function PulseRing() {
  return (
    <span className="next-prayer__pulse-ring" aria-hidden="true" />
  );
}

function PrayerSvg({ name }) {
  const icons = {
    Fajr: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 3v4M22 5h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Dhuhr: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Asr: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 17h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2"/>
      </svg>
    ),
    Maghrib: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M17 18a5 5 0 0 0-10 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M12 9V2M4.22 10.22l1.42 1.42M1 18h2M21 18h2M18.36 11.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Isha: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="17.5" cy="4.5" r="1" fill="currentColor"/>
        <circle cx="20" cy="8"   r="0.75" fill="currentColor"/>
      </svg>
    ),
  };
  return icons[name] ?? icons.Dhuhr;
}

export default NextPrayer;
