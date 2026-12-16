// Einsatzmittel, die nachalarmiert werden können (angelehnt an Berlin).
// eta: Anfahrtszeit in Spielsekunden (Fälle können das überschreiben).
// level: Versorgungsstufe; eine Übergabe ist an Einheiten mit höherer Stufe als die eigene Rolle möglich.
export const UNITS = [
  { id: 'rtw', name: 'RTW', long: 'Rettungswagen', eta: 480, level: 4, caps: ['aed', 'defi', 'ekg', 'ekg12', 'etco2', 'o2', 'bvm', 'absaugung', 'pulsoxy', 'rr'] },
  { id: 'nef', name: 'NEF', long: 'Notarzteinsatzfahrzeug', eta: 600, level: 6, caps: ['medikamente', 'iv', 'io'] },
  { id: 'stemo', name: 'STEMO', long: 'Stroke-Einsatz-Mobil', eta: 900, level: 6, caps: [] },
  { id: 'rth', name: 'RTH', long: 'Rettungshubschrauber (Christoph 31)', eta: 840, level: 6, caps: [] },
  { id: 'ktw', name: 'KTW', long: 'Krankentransportwagen', eta: 1200, level: 3, caps: ['o2'] },
  { id: 'lhf', name: 'LHF', long: 'Löschhilfeleistungsfahrzeug (Feuerwehr)', eta: 420, level: 0, caps: [] },
  { id: 'polizei', name: 'Polizei', long: 'Funkwagen der Polizei Berlin', eta: 360, level: 0, caps: [] },
];

export const unitById = (id) => UNITS.find((u) => u.id === id);
