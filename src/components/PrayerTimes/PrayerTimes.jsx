import PrayerCard from '../PrayerCard/PrayerCard';
import { PRAYER_ORDER, getTimeInZone } from '../../utils/prayerUtils';
import './PrayerTimes.css';

/**
 * currentTime — only used as a re-render trigger every second.
 * All "is this prayer passed?" logic uses getTimeInZone(timezone).
 */
function PrayerTimes({ timings, nextPrayer, currentTime, timezone }) {
  // Suppress unused-var lint; we only need this prop to re-render each second
  void currentTime;

  const { h, m } = getTimeInZone(timezone);
  const currMins  = h * 60 + m;

  return (
    <section className="prayer-times" aria-label="Daily prayer times">
      <h2 className="prayer-times__heading">Today's Prayers</h2>

      <div className="prayer-times__list" role="list">
        {PRAYER_ORDER.filter((name) => timings[name]).map((name, idx) => {
          const [ph, pm]   = timings[name].split(':').map(Number);
          const prayerMins = ph * 60 + pm;
          const isPassed   = prayerMins < currMins;
          const isNext     = nextPrayer?.name === name;

          return (
            <PrayerCard
              key={name}
              name={name}
              time={timings[name]}
              isNext={isNext}
              isPassed={isPassed}
              index={idx}
            />
          );
        })}
      </div>
    </section>
  );
}

export default PrayerTimes;
