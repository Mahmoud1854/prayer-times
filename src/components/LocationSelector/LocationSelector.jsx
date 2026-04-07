import { useState, useEffect } from 'react';
import { CALC_METHODS, getCalculationMethod } from '../../utils/prayerUtils';
import './LocationSelector.css';

/** Reverse-geocode lat/lng → country name via Nominatim */
async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    return data.address?.country ?? '';
  } catch {
    return '';
  }
}

function LocationSelector({ onLocationChange, currentLocation }) {
  const [city,      setCity]      = useState('');
  const [country,   setCountry]   = useState('');
  const [method,    setMethod]    = useState(3);         // Muslim World League default
  const [autoLabel, setAutoLabel] = useState('');        // Shows which method was auto-detected
  const [detecting, setDetecting] = useState(false);
  const [geoError,  setGeoError]  = useState(null);

  /** Update method whenever the country field changes */
  useEffect(() => {
    if (!country.trim()) {
      setAutoLabel('');
      return;
    }
    const detected = getCalculationMethod(country.trim());
    setMethod(detected);
    const found = CALC_METHODS.find((m) => m.id === detected);
    setAutoLabel(found ? `Auto-detected: ${found.label}` : '');
  }, [country]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const c = city.trim();
    if (!c) return;
    onLocationChange({
      type:        'city',
      city:        c,
      country:     country.trim(),
      method,
      displayName: country.trim() ? `${c}, ${country.trim()}` : c,
    });
  };

  const handleDetect = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setDetecting(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;

        /* Reverse-geocode to get country → auto-select method */
        const detectedCountry = await reverseGeocode(lat, lng);
        const detectedMethod  = getCalculationMethod(detectedCountry);

        const found = CALC_METHODS.find((m) => m.id === detectedMethod);
        setMethod(detectedMethod);
        setAutoLabel(
          detectedCountry
            ? `Auto-detected (${detectedCountry}): ${found?.label ?? ''}`
            : ''
        );

        const displayName = detectedCountry
          ? `${lat.toFixed(2)}°, ${lng.toFixed(2)}° — ${detectedCountry}`
          : `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`;

        onLocationChange({
          type: 'coords',
          lat,
          lng,
          method: detectedMethod,
          displayName,
        });

        setDetecting(false);
      },
      () => {
        setGeoError('Location access denied. Please enter your city manually.');
        setDetecting(false);
      },
      { timeout: 10000 }
    );
  };

  const handleMethodChange = (e) => {
    const val = Number(e.target.value);
    setMethod(val);
    setAutoLabel(''); // user overrode auto
  };

  const isCompact = !!currentLocation;

  return (
    <div className={`loc${isCompact ? ' loc--compact' : ''}`}>
      {!isCompact && (
        <div className="loc__header">
          <WelcomeMoonSvg />
          <h1 className="loc__heading">Align with the Divine</h1>
          <p className="loc__subheading">
            Enter your city or allow location access to receive precise prayer
            times, beautifully presented.
          </p>
        </div>
      )}

      <form className="loc__form" onSubmit={handleSubmit} noValidate>
        {/* Row 1: city + country */}
        <div className="loc__inputs">
          <div className="loc__field">
            <label htmlFor="city-input" className="loc__label">City</label>
            <input
              id="city-input"
              className="loc__input"
              type="text"
              placeholder="e.g. Cairo, London, Istanbul…"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="loc__field loc__field--sm">
            <label htmlFor="country-input" className="loc__label">
              Country <span className="loc__optional">(optional)</span>
            </label>
            <input
              id="country-input"
              className="loc__input"
              type="text"
              placeholder="e.g. Egypt"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Row 2: method selector */}
        <div className="loc__method-row">
          <label htmlFor="method-select" className="loc__label">
            <MethodSvg /> Calculation Method
          </label>
          {autoLabel && (
            <span className="loc__auto-badge">
              <AutoSvg /> {autoLabel}
            </span>
          )}
          <select
            id="method-select"
            className="loc__select"
            value={method}
            onChange={handleMethodChange}
          >
            {CALC_METHODS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>

        {/* Row 3: action buttons */}
        <div className="loc__actions">
          <button
            id="get-prayer-times-btn"
            type="submit"
            className="loc__btn loc__btn--primary"
            disabled={!city.trim()}
          >
            <SearchSvg />
            Get Prayer Times
          </button>
          <button
            id="detect-location-btn"
            type="button"
            className="loc__btn loc__btn--secondary"
            onClick={handleDetect}
            disabled={detecting}
          >
            {detecting ? <SpinnerSvg /> : <GpsSvg />}
            {detecting ? 'Detecting…' : 'My Location'}
          </button>
        </div>
      </form>

      {geoError && (
        <p className="loc__geo-error" role="alert">{geoError}</p>
      )}
    </div>
  );
}

/* ── SVG Icons ── */
function WelcomeMoonSvg() {
  return (
    <svg className="loc__hero-icon" width="64" height="64" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="30" stroke="var(--primary)" strokeWidth="1" opacity="0.15"/>
      <path
        d="M32 10C20.95 10 12 18.95 12 30s8.95 20 20 20c5.6 0 10.66-2.3 14.32-6.02a13.98 13.98 0 0 1-5.32 1.02c-7.73 0-14-6.27-14-14 0-5.24 2.88-9.82 7.14-12.25A19.94 19.94 0 0 0 32 10z"
        stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" fill="none"
      />
      <circle cx="46" cy="16" r="2.5" fill="var(--primary-container)" opacity="0.8"/>
      <circle cx="54" cy="26" r="1.5" fill="var(--primary-container)" opacity="0.6"/>
      <circle cx="42" cy="10" r="1"   fill="var(--primary-container)" opacity="0.5"/>
    </svg>
  );
}

function SearchSvg() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.8"/>
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

function GpsSvg() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

function SpinnerSvg() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      style={{ animation: 'spin 0.8s linear infinite' }}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"
        strokeDasharray="28 56" strokeLinecap="round"/>
    </svg>
  );
}

function MethodSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
      style={{ display:'inline', verticalAlign:'middle', marginRight:'0.2rem' }}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

function AutoSvg() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
      style={{ display:'inline', verticalAlign:'middle', marginRight:'0.15rem' }}>
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/>
    </svg>
  );
}

export default LocationSelector;
