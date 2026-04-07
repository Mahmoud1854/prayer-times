import { formatTime12, PRAYER_META } from '../../utils/prayerUtils';
import './PrayerCard.css';

function PrayerCard({ name, time, isNext, isPassed, index }) {
  const meta = PRAYER_META[name];

  return (
    <article
      className={`pcard${isNext ? ' pcard--next' : ''}${isPassed ? ' pcard--passed' : ''}`}
      role="listitem"
      aria-label={`${name} prayer at ${formatTime12(time)}`}
      style={{ animationDelay: `${index * 0.06 + 0.2}s` }}
    >
      <div className="pcard__icon" aria-hidden="true">
        <PrayerIcon name={name} active={isNext} />
      </div>

      <div className="pcard__body">
        <span className="pcard__name">{name}</span>
        <span className="pcard__arabic">{meta?.arabic}</span>
      </div>

      <div className="pcard__right">
        <span className="pcard__time">{formatTime12(time)}</span>
        {isNext && <span className="pcard__tag">Next</span>}
        {isPassed && !isNext && <CheckSvg />}
      </div>
    </article>
  );
}

function CheckSvg() {
  return (
    <svg className="pcard__check" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function PrayerIcon({ name, active }) {
  const color = active ? 'var(--on-primary)' : 'var(--primary)';
  const icons = {
    Fajr: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 3v4M22 5h-4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Dhuhr: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.5"/>
        <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Asr: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.5"/>
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 17h18" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeDasharray="2 2.5" opacity="0.6"/>
      </svg>
    ),
    Maghrib: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M17 18a5 5 0 0 0-10 0" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M12 9V2M4.22 10.22l1.42 1.42M1 18h2M21 18h2M18.36 11.64l1.42-1.42" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 18h18" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Isha: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="17.5" cy="4.5" r="1" fill={color}/>
        <circle cx="20"   cy="8"   r="0.7" fill={color}/>
      </svg>
    ),
  };
  return icons[name] ?? icons.Dhuhr;
}

export default PrayerCard;
