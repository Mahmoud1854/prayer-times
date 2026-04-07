import { useState, useEffect } from 'react';
import { PRAYER_ORDER } from '../utils/prayerUtils';

export function usePrayerTimes(location) {
  const [timings,  setTimings]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [dateStr,  setDateStr]  = useState(null);
  const [timezone, setTimezone] = useState(null); // IANA timezone from API

  useEffect(() => {
    if (!location) {
      setTimings(null);
      setError(null);
      setDateStr(null);
      setTimezone(null);
      return;
    }

    const controller = new AbortController();

    const fetchTimes = async () => {
      setLoading(true);
      setError(null);

      const method = location.method ?? 5;

      try {
        let url;
        if (location.type === 'coords') {
          const ts = Math.floor(Date.now() / 1000);
          url = `https://api.aladhan.com/v1/timings/${ts}?latitude=${location.lat}&longitude=${location.lng}&method=${method}`;
        } else {
          url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(location.city)}&country=${encodeURIComponent(location.country || '')}&method=${method}`;
        }

        const res  = await fetch(url, { signal: controller.signal });
        const data = await res.json();

        if (data.code === 200 && data.data) {
          /* ── Prayer timings ── */
          const filtered = {};
          PRAYER_ORDER.forEach((key) => {
            if (data.data.timings[key]) filtered[key] = data.data.timings[key];
          });
          setTimings(filtered);

          /* ── Date string ── */
          setDateStr(data.data.date?.readable ?? null);

          /* ── Timezone (IANA string from API meta) ── */
          const tz = data.data.meta?.timezone ?? null;
          setTimezone(tz);
        } else {
          setError('City not found. Please check the spelling and try again.');
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to fetch prayer times. Please check your connection.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTimes();
    return () => controller.abort();
  }, [location]);

  return { timings, loading, error, dateStr, timezone };
}
