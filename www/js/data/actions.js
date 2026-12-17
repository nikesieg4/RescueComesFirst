// Katalog aller Maßnahmen und Untersuchungen.
//
// Felder:
//   cat        Kategorie (siehe CATEGORIES)
//   minRank    ab welcher Rolle erlaubt (1 Ersthelfer ... 5 Notfallsanitäter)
//   needs      benötigte Ausrüstungs-Fähigkeiten (alle)
//   dur        Spielzeit in Sekunden
//   once       nur einmal durchführbar
//   requires   Flags, die gesetzt sein müssen  ({flag: 'Begründung'})
//   requiresAny Liste von Flags, von denen eines gesetzt sein muss, plus Begründung
//   forbids    Flags, die nicht gesetzt sein dürfen
//   sets/clears Flags, die gesetzt bzw. entfernt werden
//   tags       Markierungen für Regeln und Bewertung (z.B. cpr, shock, handsoff)
//   effect     Sonderverhalten: measure, monitor, aedAnalyze, shock, alarm, fetch, end
//   when       'arrest' oder 'circulation': nur sichtbar im jeweiligen Zustand

export const CATEGORIES = [
  { id: 'einsatz', short: 'Lage', name: 'Lage und Einsatz' },
  { id: 'x', short: 'X', name: 'X – Kritische Blutung' },
  { id: 'a', short: 'A', name: 'A – Atemweg' },
  { id: 'b', short: 'B', name: 'B – Atmung' },
  { id: 'c', short: 'C', name: 'C – Kreislauf' },
  { id: 'd', short: 'D', name: 'D – Neurologie' },
  { id: 'e', short: 'E', name: 'E – Erweiterte Untersuchung' },
  { id: 'lage', short: 'Lagerung', name: 'Lagerung und Betreuung' },
  { id: 'med', short: 'Medikamente', name: 'Medikamente und Zugang' },
  { id: 'komm', short: 'Funk', name: 'Notruf, Nachalarmierung und Übergabe' },
];

const A = (o) => ({ minRank: 1, dur: 10, needs: [], tags: [], ...o });

export const ACTIONS = [
  // Lage und Einsatz
  A({ id: 'scene_safety', cat: 'einsatz', label: 'Einsatzstelle erkunden, Eigenschutz', dur: 10 }),
  A({ id: 'gloves', cat: 'einsatz', label: 'Einmalhandschuhe anziehen', needs: ['handschuhe'], dur: 10, once: true, sets: ['gloves'], finding: 'Einmalhandschuhe angezogen.' }),
  A({ id: 'first_impression', cat: 'einsatz', label: 'Ersteindruck verschaffen', dur: 5 }),
  A({ id: 'call_bystanders', cat: 'einsatz', label: 'Umstehende um Hilfe bitten', dur: 5, once: true, effect: 'bystanders', maxRank: 3 }),
  A({ id: 'fetch_aed', cat: 'einsatz', label: 'AED holen lassen', dur: 5, once: true, effect: 'fetch', requiresAny: { flags: ['bystanders', 'team'], reason: 'Niemand da, der den AED holen kann' } }),
  A({ id: 'wait', cat: 'einsatz', label: 'Patient überwachen (1 Minute)', dur: 60, finding: 'Du überwachst den Patienten.' }),

  // X
  A({ id: 'x_check', cat: 'x', label: 'Nach lebensbedrohlicher Blutung suchen', dur: 10 }),
  A({ id: 'pressure_bandage', cat: 'x', label: 'Druckverband anlegen', needs: ['verband'], dur: 45, sets: ['pressure_bandage'] }),
  A({ id: 'tourniquet', cat: 'x', label: 'Tourniquet anlegen', needs: ['tourniquet'], dur: 30, once: true, sets: ['tourniquet'] }),
  A({ id: 'direct_pressure', cat: 'x', label: 'Blutung direkt abdrücken', dur: 10, caseOnly: true, sets: ['pressure'] }),
  A({ id: 'pelvic_binder', cat: 'x', label: 'Beckenschlinge anlegen', minRank: 3, needs: ['beckenschlinge'], dur: 60, once: true, sets: ['pelvic_binder'] }),

  // A
  A({ id: 'speak', cat: 'a', label: 'Laut ansprechen und anfassen', dur: 5 }),
  A({ id: 'pain_stimulus', cat: 'a', label: 'Schmerzreiz setzen', dur: 5 }),
  A({ id: 'inspect_mouth', cat: 'a', label: 'Mundraum inspizieren', dur: 5 }),
  A({ id: 'head_tilt', cat: 'a', label: 'Kopf überstrecken, Kinn anheben', dur: 5, sets: ['airway_open'], finding: 'Kopf überstreckt, Kinn angehoben. Der Atemweg ist frei gemacht.' }),
  A({ id: 'jaw_thrust', cat: 'a', label: 'Esmarch-Handgriff', minRank: 3, dur: 5, sets: ['airway_open'], finding: 'Unterkiefer vorgezogen, Atemweg frei gemacht.' }),
  A({ id: 'suction', cat: 'a', label: 'Absaugen', minRank: 3, needs: ['absaugung'], dur: 15, clears: ['vomit'], finding: 'Mund-Rachen-Raum abgesaugt.' }),
  A({ id: 'opa', cat: 'a', label: 'Guedeltubus einlegen', minRank: 3, needs: ['guedel'], dur: 15, once: true, sets: ['opa'], finding: 'Guedeltubus eingelegt.' }),
  A({ id: 'npa', cat: 'a', label: 'Wendltubus einlegen', minRank: 3, needs: ['wendl'], dur: 15, once: true, sets: ['npa'], finding: 'Wendltubus eingelegt.' }),
  A({ id: 'sga', cat: 'a', label: 'Larynxtubus einlegen', minRank: 4, needs: ['larynxtubus'], dur: 30, once: true, sets: ['airway_secured'], tags: ['airway_device'], finding: 'Larynxtubus eingelegt und geblockt. Beidseits Atemgeräusch, Kapnografie bestätigt die Lage.' }),
  A({ id: 'c_spine', cat: 'a', label: 'HWS manuell stabilisieren', dur: 5, sets: ['c_spine'], finding: 'Kopf und Halswirbelsäule werden manuell gehalten.' }),
  A({ id: 'c_collar', cat: 'a', label: 'HWS-Orthese anlegen', minRank: 3, needs: ['hws'], dur: 45, once: true, sets: ['c_collar'], finding: 'HWS-Orthese angelegt.' }),

  // B
  A({ id: 'check_breathing', cat: 'b', label: 'Atmung prüfen (Sehen, Hören, Fühlen)', dur: 10 }),
  A({ id: 'count_rr', cat: 'b', label: 'Atemfrequenz zählen', minRank: 2, dur: 15, effect: 'measure', measure: ['rr'] }),
  A({ id: 'inspect_chest', cat: 'b', label: 'Thorax inspizieren und abtasten', minRank: 2, dur: 10 }),
  A({ id: 'auscultate', cat: 'b', label: 'Lunge abhören', minRank: 3, needs: ['stethoskop'], dur: 15 }),
  A({ id: 'spo2', cat: 'b', label: 'Pulsoxymeter anlegen', minRank: 2, needs: ['pulsoxy'], dur: 10, once: true, effect: 'monitor', monitor: 'spo2' }),
  A({ id: 'oxygen', cat: 'b', label: 'Sauerstoff geben', minRank: 3, needs: ['o2'], dur: 15, once: true, sets: ['oxygen'], finding: 'Sauerstoff über Maske mit Reservoir, 15 l/min.' }),
  A({ id: 'bvm', cat: 'b', label: 'Beutel-Masken-Beatmung (1 Minute)', minRank: 3, needs: ['bvm'], dur: 60, when: 'circulation', tags: ['ventilation'], finding: 'Du beatmest den Patienten mit Beutel und Maske.' }),
  A({ id: 'etco2', cat: 'b', label: 'Kapnografie anschließen', minRank: 4, needs: ['etco2'], dur: 10, once: true, effect: 'monitor', monitor: 'etco2' }),

  // C
  A({ id: 'pulse', cat: 'c', label: 'Puls tasten', minRank: 2, dur: 10 }),
  A({ id: 'skin', cat: 'c', label: 'Haut beurteilen', dur: 5 }),
  A({ id: 'cap_refill', cat: 'c', label: 'Rekapillarisierungszeit prüfen', minRank: 2, dur: 5 }),
  A({ id: 'bp', cat: 'c', label: 'Blutdruck messen', minRank: 2, needs: ['rr'], dur: 30, effect: 'measure', measure: ['bp'] }),
  A({ id: 'cpr_cycle', cat: 'c', label: 'Herz-Lungen-Wiederbelebung 30:2 (2 Minuten)', dur: 120, when: 'arrest', tags: ['cpr', 'ventilation'], finding: '2 Minuten Herzdruckmassage und Beatmung im Verhältnis 30:2.' }),
  A({ id: 'cpr_only', cat: 'c', label: 'Nur Herzdruckmassage (2 Minuten)', maxRank: 2, dur: 120, when: 'arrest', tags: ['cpr'], finding: '2 Minuten durchgehende Herzdruckmassage, 100 bis 120 pro Minute, 5 bis 6 cm tief.' }),
  A({ id: 'cpr_bvm', cat: 'c', label: 'HLW 30:2 mit Beutel-Maske (2 Minuten)', minRank: 3, needs: ['bvm'], dur: 120, when: 'arrest', tags: ['cpr', 'ventilation'], finding: '2 Minuten Thoraxkompressionen, Beatmung mit Beutel und Maske.' }),
  A({ id: 'cpr_delegate', cat: 'c', label: 'Helfer übernimmt Herzdruckmassage', dur: 5, when: 'arrest', tags: ['cpr'], forbids: ['cpr_running'], sets: ['cpr_running'], requiresAny: { flags: ['bystanders', 'team'], reason: 'Kein zweiter Helfer vor Ort' }, finding: 'Ein Helfer führt jetzt durchgehend die Herzdruckmassage durch. Andere Maßnahmen laufen parallel.' }),
  A({ id: 'cpr_stop', cat: 'c', label: 'Herzdruckmassage beenden', dur: 2, requires: { cpr_running: '' }, clears: ['cpr_running'], tags: ['handsoff'], finding: 'Die Herzdruckmassage wurde beendet.' }),
  A({ id: 'aed_attach', cat: 'c', label: 'AED-Elektroden kleben', needs: ['aed'], dur: 20, once: true, when: 'arrest', sets: ['aed_attached'], finding: 'Oberkörper frei gemacht, Elektroden rechts unter dem Schlüsselbein und links seitlich am Brustkorb aufgeklebt. Der AED ist eingeschaltet.' }),
  A({ id: 'aed_analyze', cat: 'c', label: 'Rhythmusanalyse (nicht berühren)', needs: ['aed'], dur: 10, hideUnless: 'aed_attached', requires: { aed_attached: 'Elektroden noch nicht geklebt' }, tags: ['handsoff'], effect: 'aedAnalyze' }),
  A({ id: 'aed_shock', cat: 'c', label: 'Schock abgeben', needs: ['aed'], dur: 5, hideUnless: 'aed_attached', requires: { shock_advised: 'Der AED empfiehlt aktuell keinen Schock' }, clears: ['shock_advised'], tags: ['shock', 'handsoff'], effect: 'shock' }),
  A({ id: 'ecg_monitor', cat: 'c', label: 'EKG-Monitor anschließen', minRank: 4, needs: ['ekg'], dur: 20, once: true, effect: 'monitor', monitor: 'ecg' }),
  A({ id: 'ecg12', cat: 'c', label: '12-Kanal-EKG schreiben', minRank: 4, needs: ['ekg12'], dur: 60 }),

  // D
  A({ id: 'avpu', cat: 'd', label: 'Bewusstseinslage (AVPU)', dur: 5 }),
  A({ id: 'gcs', cat: 'd', label: 'Glasgow Coma Scale erheben', minRank: 2, dur: 15, effect: 'measure', measure: ['gcs'] }),
  A({ id: 'pupils', cat: 'd', label: 'Pupillen prüfen', minRank: 2, needs: ['leuchte'], dur: 10 }),
  A({ id: 'bz', cat: 'd', label: 'Blutzucker messen', minRank: 2, needs: ['bz'], dur: 30, effect: 'measure', measure: ['bz'] }),
  A({ id: 'befast', cat: 'd', label: 'BE-FAST-Test', dur: 30 }),
  A({ id: 'orientation', cat: 'd', label: 'Orientierung prüfen', dur: 10 }),

  // E
  A({ id: 'bodycheck', cat: 'e', label: 'Bodycheck (Kopf bis Fuß)', dur: 60 }),
  A({ id: 'temp', cat: 'e', label: 'Temperatur messen', minRank: 2, needs: ['thermo'], dur: 20, effect: 'measure', measure: ['temp'] }),
  A({ id: 'sampler', cat: 'e', label: 'Anamnese (SAMPLER)', dur: 45 }),
  A({ id: 'opqrst', cat: 'e', label: 'Schmerzanamnese (OPQRST)', dur: 30 }),
  A({ id: 'warmth', cat: 'e', label: 'Wärmeerhalt (Rettungsdecke)', needs: ['rettungsdecke'], dur: 20, once: true, sets: ['warmth'], finding: 'Der Patient ist mit der Rettungsdecke zugedeckt.' }),

  // Lagerung und Betreuung
  A({ id: 'flat_hard', cat: 'lage', label: 'Flach auf harter Unterlage lagern', dur: 10, sets: ['pos_flat'], clears: ['pos_recovery', 'pos_upper', 'pos_shock'], finding: 'Patient liegt flach auf dem Rücken auf hartem Untergrund.' }),
  A({ id: 'recovery', cat: 'lage', label: 'Stabile Seitenlage', dur: 30, when: 'circulation', sets: ['pos_recovery'], clears: ['pos_flat', 'pos_upper', 'pos_shock', 'vomit'], finding: 'Patient in stabiler Seitenlage, Kopf überstreckt, Mund ist tiefster Punkt.' }),
  A({ id: 'upper_body', cat: 'lage', label: 'Oberkörper hochlagern', dur: 15, sets: ['pos_upper'], clears: ['pos_flat', 'pos_recovery', 'pos_shock'], finding: 'Oberkörper erhöht gelagert.' }),
  A({ id: 'shock_pos', cat: 'lage', label: 'Beine hochlagern', dur: 15, sets: ['pos_shock'], clears: ['pos_flat', 'pos_recovery', 'pos_upper'], finding: 'Beine hochgelagert.' }),
  A({ id: 'cool', cat: 'lage', label: 'Kühlen', needs: ['kaelte'], dur: 20, finding: 'Kältekompresse aufgelegt (nicht direkt auf die Haut).' }),
  A({ id: 'reassure', cat: 'lage', label: 'Betreuen und beruhigen', dur: 30 }),

  // Hilfe bei Eigenmedikation und Zucker (nur in Fällen, die sie freigeben)
  A({ id: 'oral_glucose', cat: 'med', label: 'Traubenzucker / Zuckergetränk geben', dur: 30, caseOnly: true, when: 'circulation' }),
  A({ id: 'patient_inhaler', cat: 'med', label: 'Eigenes Notfallspray anwenden lassen', dur: 30, caseOnly: true, when: 'circulation', tags: ['bronchodilator'] }),
  A({ id: 'patient_autoinjector', cat: 'med', label: 'Adrenalin-Autoinjektor des Patienten anwenden', dur: 15, caseOnly: true, once: true, when: 'circulation', tags: ['adrenaline_im'] }),

  // Zugang und Medikamente (Notfallsanitäter)
  A({ id: 'iv', cat: 'med', label: 'i.v.-Zugang legen', minRank: 5, needs: ['iv'], dur: 60, once: true, sets: ['access'], finding: 'Venenverweilkanüle am Unterarm gelegt, sicher fixiert.' }),
  A({ id: 'io', cat: 'med', label: 'i.o.-Zugang legen', minRank: 5, needs: ['io'], dur: 30, once: true, sets: ['access'], finding: 'Intraossärer Zugang am proximalen Schienbein gelegt.' }),
  A({ id: 'infusion', cat: 'med', label: 'Vollelektrolytlösung 500 ml', minRank: 5, needs: ['infusion'], dur: 10, requires: { access: 'Kein Gefäßzugang' }, once: true, sets: ['infusion'], finding: 'Infusion läuft.' }),
  A({ id: 'adrenaline', cat: 'med', label: 'Adrenalin 1 mg i.v./i.o.', minRank: 5, needs: ['medikamente'], dur: 10, requires: { access: 'Kein Gefäßzugang' }, tags: ['adrenaline'], finding: '1 mg Adrenalin verabreicht und nachgespült.' }),
  A({ id: 'adrenaline_im', cat: 'med', label: 'Adrenalin 0,5 mg i.m.', minRank: 5, needs: ['medikamente'], dur: 10, when: 'circulation', tags: ['adrenaline_im'], finding: '0,5 mg Adrenalin in die Außenseite des Oberschenkels injiziert.' }),
  A({ id: 'amiodarone', cat: 'med', label: 'Amiodaron 300 mg i.v./i.o.', minRank: 5, needs: ['medikamente'], dur: 10, requires: { access: 'Kein Gefäßzugang' }, once: true, tags: ['amiodarone'], finding: '300 mg Amiodaron verabreicht.' }),
  A({ id: 'glucose', cat: 'med', label: 'Glukose i.v. (titriert)', minRank: 5, needs: ['medikamente'], dur: 30, requires: { access: 'Kein Gefäßzugang' }, tags: ['glucose'] }),
  A({ id: 'asa', cat: 'med', label: 'Acetylsalicylsäure i.v.', minRank: 5, needs: ['medikamente'], dur: 15, requires: { access: 'Kein Gefäßzugang' }, once: true, tags: ['asa'] }),
  A({ id: 'heparin', cat: 'med', label: 'Heparin i.v.', minRank: 5, needs: ['medikamente'], dur: 15, requires: { access: 'Kein Gefäßzugang' }, once: true, tags: ['heparin'] }),
  A({ id: 'gtn', cat: 'med', label: 'Glyceroltrinitrat (Spray)', minRank: 5, needs: ['medikamente'], dur: 10, tags: ['gtn'] }),
  A({ id: 'salbutamol', cat: 'med', label: 'Salbutamol vernebeln', minRank: 5, needs: ['medikamente', 'o2'], dur: 30, tags: ['salbutamol'] }),
  A({ id: 'ipratropium', cat: 'med', label: 'Ipratropiumbromid vernebeln', minRank: 5, needs: ['medikamente', 'o2'], dur: 30, tags: ['ipratropium'] }),
  A({ id: 'prednisolone', cat: 'med', label: 'Prednisolon i.v.', minRank: 5, needs: ['medikamente'], dur: 15, requires: { access: 'Kein Gefäßzugang' }, once: true, tags: ['prednisolone'] }),
  A({ id: 'midazolam', cat: 'med', label: 'Midazolam (bukkal / nasal)', minRank: 5, needs: ['medikamente'], dur: 15, tags: ['midazolam'] }),

  // Notruf, Nachalarmierung und Übergabe
  A({ id: 'alarm', cat: 'komm', label: 'Notruf 112 / Nachalarmierung', dur: 20, needs: ['telefon'], effect: 'alarm' }),
  A({ id: 'handover', cat: 'komm', label: 'Übergabe an eingetroffene Kräfte', dur: 30, effect: 'end', endType: 'handover' }),
  A({ id: 'transport', cat: 'komm', label: 'Transport in die Klinik', dur: 60, effect: 'end', endType: 'transport', when: 'circulation', needsVehicle: true }),
];

export const actionById = (id) => ACTIONS.find((a) => a.id === id);

// Beschriftungen, die von der Rolle abhängen
export function actionLabel(action, role) {
  if (action.id === 'alarm') return role.rank >= 4 ? 'Nachalarmierung über Leitstelle' : 'Notruf 112';
  if (action.id === 'aed_attach' && role.rank >= 4) return 'Defi-Elektroden kleben';
  return action.label;
}
