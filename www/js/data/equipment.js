// Ausrüstung. Jedes Teil stellt "caps" (Fähigkeiten) bereit, die Maßnahmen voraussetzen.
export const KITS = {
  handy: {
    name: 'Mobiltelefon',
    items: [{ name: 'Handy (Notruf 112)', caps: ['telefon'] }],
  },
  verbandkasten: {
    name: 'Verbandkasten (DIN 13157)',
    items: [
      { name: 'Einmalhandschuhe', caps: ['handschuhe'] },
      { name: 'Rettungsdecke', caps: ['rettungsdecke'] },
      { name: 'Verbandpäckchen und Kompressen', caps: ['verband'] },
      { name: 'Dreiecktücher', caps: ['dreiecktuch'] },
      { name: 'Verbandschere', caps: ['schere'] },
    ],
  },
  ifak: {
    name: 'IFAK (Individual First Aid Kit)',
    items: [
      { name: 'Tourniquet', caps: ['tourniquet'] },
      { name: 'Druckverband (Notfallverband)', caps: ['druckverband'] },
      { name: 'Beatmungsmaske (Taschenmaske)', caps: ['beatmungsmaske'] },
    ],
  },
  sanrucksack: {
    name: 'Sanitätsrucksack',
    items: [
      { name: 'Blutdruckmessgerät', caps: ['rr'] },
      { name: 'Pulsoxymeter', caps: ['pulsoxy'] },
      { name: 'Blutzuckermessgerät', caps: ['bz'] },
      { name: 'Thermometer', caps: ['thermo'] },
      { name: 'Pupillenleuchte', caps: ['leuchte'] },
      { name: 'Stethoskop', caps: ['stethoskop'] },
      { name: 'Sofortkältekompressen', caps: ['kaelte'] },
    ],
  },
  aed: {
    name: 'AED',
    items: [{ name: 'Automatisierter externer Defibrillator', caps: ['aed'] }],
  },
  notfallrucksack: {
    name: 'Notfallrucksack',
    items: [
      { name: 'Sauerstoff mit Maske', caps: ['o2'] },
      { name: 'Absaugpumpe', caps: ['absaugung'] },
      { name: 'Beatmungsbeutel mit Maske', caps: ['bvm'] },
      { name: 'Guedeltuben', caps: ['guedel'] },
      { name: 'Wendltuben', caps: ['wendl'] },
      { name: 'HWS-Orthese', caps: ['hws'] },
      { name: 'Beckenschlinge', caps: ['beckenschlinge'] },
    ],
  },
  ekgmonitor: {
    name: 'EKG-/Defibrillator-Monitor',
    items: [
      { name: 'Defibrillator (AED-Modus)', caps: ['aed', 'defi'] },
      { name: '3-Kanal-EKG', caps: ['ekg'] },
      { name: '12-Kanal-EKG', caps: ['ekg12'] },
      { name: 'Kapnografie', caps: ['etco2'] },
      { name: 'SpO2- und NIBP-Modul', caps: ['pulsoxy', 'rr'] },
    ],
  },
  atemweg: {
    name: 'Erweitertes Atemwegsmanagement',
    items: [{ name: 'Larynxtubus', caps: ['larynxtubus'] }],
  },
  zugang: {
    name: 'Zugangsmaterial',
    items: [
      { name: 'Venenverweilkanülen', caps: ['iv'] },
      { name: 'Intraossäres Bohrsystem', caps: ['io'] },
      { name: 'Vollelektrolytlösung', caps: ['infusion'] },
    ],
  },
  medikamente: {
    name: 'Medikamente (Ampullarium)',
    items: [{ name: 'Notfallmedikamente nach SAA/BPR Berlin', caps: ['medikamente'] }],
  },
};

export function capsForKits(kitIds) {
  const caps = new Set();
  for (const id of kitIds) for (const item of KITS[id]?.items ?? []) item.caps.forEach((c) => caps.add(c));
  return caps;
}
