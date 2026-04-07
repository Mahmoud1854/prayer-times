export const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

/* ── Calculation Methods (Aladhan API IDs) ── */
export const CALC_METHODS = [
  { id: 5,  label: 'Egyptian General Authority'         },
  { id: 3,  label: 'Muslim World League'                },
  { id: 4,  label: 'Umm Al-Qura (Makkah)'              },
  { id: 1,  label: 'Univ. of Islamic Sciences, Karachi' },
  { id: 2,  label: 'ISNA (North America)'              },
  { id: 9,  label: 'Kuwait'                             },
  { id: 10, label: 'Qatar'                              },
  { id: 13, label: 'Diyanet (Turkey)'                   },
  { id: 11, label: 'Singapore (MUIS)'                   },
  { id: 12, label: 'Union of Islamic Orgs, France'      },
  { id: 14, label: 'Spiritual Admin. of Muslims, Russia'},
  { id: 15, label: 'Moonsighting Committee Worldwide'   },
];

/**
 * Country name or ISO code → Aladhan calculation method ID.
 * Accepts full country names or 2-letter ISO codes (case-insensitive).
 * Falls back to 3 (Muslim World League) for unknown countries.
 */
export function getCalculationMethod(country) {
  if (!country) return 3;
  const key = country.toLowerCase().trim();

  const MAP = {
    // Egypt
    egypt: 5, eg: 5,
    // Saudi Arabia
    'saudi arabia': 4, sa: 4, ksa: 4,
    // UAE
    'united arab emirates': 4, uae: 4, ae: 4,
    // Kuwait
    kuwait: 9, kw: 9,
    // Qatar
    qatar: 10, qa: 10,
    // Bahrain / Oman (Gulf)
    bahrain: 9, bh: 9, oman: 4, om: 4,
    // Jordan / Palestine (Egyptian method)
    jordan: 5, jo: 5, palestine: 5, ps: 5,
    // Syria / Iraq / Lebanon / Libya (Muslim World League)
    syria: 3, sy: 3, iraq: 3, iq: 3, lebanon: 3, lb: 3, libya: 3, ly: 3,
    // Morocco / Algeria / Tunisia
    morocco: 3, ma: 3, algeria: 3, dz: 3, tunisia: 3, tn: 3,
    // Sudan
    sudan: 5, sd: 5,
    // Pakistan / India / Bangladesh (Karachi)
    pakistan: 1, pk: 1, india: 1, in: 1, bangladesh: 1, bd: 1,
    // Indonesia / Malaysia
    indonesia: 3, id: 3, malaysia: 3, my: 3,
    // Singapore
    singapore: 11, sg: 11,
    // USA / Canada (ISNA)
    'united states': 2, usa: 2, us: 2, canada: 2, ca: 2,
    // UK
    'united kingdom': 3, uk: 3, gb: 3,
    // Germany / France
    germany: 3, de: 3, france: 12, fr: 12,
    // Turkey
    turkey: 13, 'türkiye': 13, tr: 13,
    // Russia
    russia: 14, ru: 14,
    // Iran
    iran: 7, ir: 7,
  };

  return MAP[key] ?? 3; // Default: Muslim World League
}

export const PRAYER_META = {
  Fajr:    { arabic: 'الفجر',  description: 'Pre-dawn prayer' },
  Dhuhr:   { arabic: 'الظهر',  description: 'Midday prayer' },
  Asr:     { arabic: 'العصر',  description: 'Afternoon prayer' },
  Maghrib: { arabic: 'المغرب', description: 'Sunset prayer' },
  Isha:    { arabic: 'العشاء', description: 'Night prayer' },
};

/** Parse "HH:MM" → total minutes from midnight */
function toMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Get the current { h, m, s } in a given IANA timezone.
 * Falls back to device local time when timezone is missing/invalid.
 */
export function getTimeInZone(timezone) {
  try {
    const now   = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      hour:   '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const get = (type) => parseInt(parts.find((p) => p.type === type)?.value ?? '0', 10);
    let h = get('hour');
    if (h === 24) h = 0; // midnight edge case in some engines
    return { h, m: get('minute'), s: get('second') };
  } catch {
    const d = new Date();
    return { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() };
  }
}

/**
 * Get next + previous prayer using the city's IANA timezone.
 * @param {object} timings  - { Fajr: "HH:MM", ... }
 * @param {string} timezone - IANA timezone, e.g. "America/New_York"
 */
export function getNextPrayer(timings, timezone) {
  if (!timings) return null;

  const { h, m, s } = getTimeInZone(timezone);
  const currentMins  = h * 60 + m + s / 60;

  const prayers = PRAYER_ORDER.filter((p) => timings[p]).map((name) => ({
    name,
    time: timings[name],
    minutes: toMinutes(timings[name]),
  }));

  let nextIdx = prayers.findIndex((p) => p.minutes > currentMins);
  let prevIdx;

  if (nextIdx === -1) {
    // After Isha — wrap to Fajr next day
    nextIdx = 0;
    prevIdx = prayers.length - 1;
  } else {
    prevIdx = nextIdx === 0 ? prayers.length - 1 : nextIdx - 1;
  }

  return {
    name:     prayers[nextIdx].name,
    time:     prayers[nextIdx].time,
    prevName: prayers[prevIdx].name,
    prevTime: prayers[prevIdx].time,
  };
}

/**
 * Get countdown until a prayer time string, calculated in the target timezone.
 * @param {string} timeStr  - "HH:MM"
 * @param {string} timezone - IANA timezone
 */
export function getCountdown(timeStr, timezone) {
  const { h: ch, m: cm, s: cs } = getTimeInZone(timezone);
  const [ph, pm]   = timeStr.split(':').map(Number);

  const currentSec = ch * 3600 + cm * 60 + cs;
  const prayerSec  = ph * 3600 + pm * 60;

  let diffSec = prayerSec - currentSec;
  if (diffSec <= 0) diffSec += 86400; // next day

  return {
    hours:   Math.floor(diffSec / 3600),
    minutes: Math.floor((diffSec % 3600) / 60),
    seconds: diffSec % 60,
    totalMs: diffSec * 1000,
  };
}

/**
 * Progress percentage (0–100) from prevTime toward nextTime in the target timezone.
 * @param {string} prevTimeStr - "HH:MM"
 * @param {string} nextTimeStr - "HH:MM"
 * @param {string} timezone    - IANA timezone
 */
export function getProgress(prevTimeStr, nextTimeStr, timezone) {
  const { h, m, s } = getTimeInZone(timezone);
  const curr = h * 60 + m + s / 60;
  const prev = toMinutes(prevTimeStr);
  const next = toMinutes(nextTimeStr);

  let elapsed, total;
  if (next > prev) {
    elapsed = curr - prev;
    total   = next - prev;
  } else {
    // Crosses midnight (e.g. Isha → Fajr)
    elapsed = curr >= prev ? curr - prev : 1440 - prev + curr;
    total   = 1440 - prev + next;
  }

  return Math.min(Math.max((elapsed / total) * 100, 0), 100);
}

/** Format "HH:MM" → "H:MM AM/PM" */
export function formatTime12(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

/** Zero-pad a number to 2 digits */
export function pad2(n) {
  return String(n).padStart(2, '0');
}
