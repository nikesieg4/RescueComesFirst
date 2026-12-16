// Maßeinheitensysteme und Formatierung von Messwerten.
export const UNIT_SYSTEMS = [
  { id: 'de', name: 'Deutsch metrisch', desc: 'Blutzucker in mg/dl, Temperatur in °C, kg und cm, 24-Stunden-Uhr' },
  { id: 'si', name: 'International (SI)', desc: 'Blutzucker in mmol/l, etCO2 in kPa, °C, kg und cm, 24-Stunden-Uhr' },
  { id: 'us', name: 'Amerikanisch imperial', desc: 'Blutzucker in mg/dl, Temperatur in °F, lb, ft und in, 12-Stunden-Uhr' },
];

const fmt = (n, d = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });

export function formatVital(key, v, sys = 'de') {
  if (v === null || v === undefined) return { value: '---', unit: unitFor(key, sys), text: 'nicht messbar' };
  let value;
  switch (key) {
    case 'bz':
      value = sys === 'si' ? fmt(v / 18.016, 1) : fmt(v);
      break;
    case 'temp':
      value = sys === 'us' ? fmt(v * 9 / 5 + 32, 1) : fmt(v, 1);
      break;
    case 'etco2':
      value = sys === 'si' ? fmt(v * 0.13332, 1) : fmt(v);
      break;
    case 'bp':
      value = `${v[0]}/${v[1]}`;
      break;
    default:
      value = fmt(v);
  }
  const unit = unitFor(key, sys);
  return { value, unit, text: `${value} ${unit}`.trim() };
}

export function unitFor(key, sys = 'de') {
  return {
    hr: '/min', rr: '/min', spo2: '%', bp: 'mmHg', gcs: 'Punkte',
    bz: sys === 'si' ? 'mmol/l' : 'mg/dl',
    temp: sys === 'us' ? '°F' : '°C',
    etco2: sys === 'si' ? 'kPa' : 'mmHg',
  }[key] ?? '';
}

export const VITAL_NAMES = {
  hr: 'Herzfrequenz', rr: 'Atemfrequenz', spo2: 'Sauerstoffsättigung', bp: 'Blutdruck',
  bz: 'Blutzucker', temp: 'Temperatur', etco2: 'etCO2', gcs: 'GCS',
};

export function formatWeight(kg, sys = 'de') {
  return sys === 'us' ? `${Math.round(kg * 2.20462)} lb` : `${kg} kg`;
}

export function formatHeight(cm, sys = 'de') {
  if (sys !== 'us') return `${cm} cm`;
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)} ft ${inches % 12} in`;
}

// Spielzeit (Sekunden) als mm:ss
export function formatClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Uhrzeit des Einsatzes (z.B. für die Einsatzmeldung)
export function formatTimeOfDay(hhmm, sys = 'de') {
  if (sys !== 'us') return `${hhmm} Uhr`;
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`;
}
