// Testfall: Akuter Schlaganfall, Berliner STEMO.
export default {
  id: 'stroke-01',
  title: 'Die Tasse fällt',
  keyword: 'Verdacht auf Schlaganfall',
  category: 'Neurologie',
  difficulty: 2,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '14:12',
  extraActions: ['oral_glucose'],

  patient: { name: 'Gisela W.', age: 74, sex: 'w', weightKg: 66, heightCm: 162 },

  contexts: {
    default: {
      location: 'Café in Berlin-Charlottenburg',
      text: 'Am Nebentisch sitzt eine ältere Dame mit ihrer Freundin. Plötzlich fällt ihr die Kaffeetasse aus der rechten Hand. Sie versucht etwas zu sagen, aber es kommen nur verwaschene Laute. Ihre Freundin ruft aufgeregt um Hilfe.',
      bystanders: true,
      requiredAlarms: ['rtw', 'stemo'],
    },
    ssd: {
      location: 'Schule in Berlin-Charlottenburg, Sekretariat',
      text: 'Der Schulsanitätsdienst wird ins Sekretariat gerufen: Eine ältere Besucherin, die ihre Enkelin abholen wollte, spricht plötzlich verwaschen und kann den rechten Arm nicht mehr heben. Ihre Freundin ist dabei.',
      bystanders: true,
      flags: ['team'],
      requiredAlarms: ['rtw', 'stemo'],
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'Café in Berlin-Charlottenburg',
      text: 'Alarm für euren RTW. Einsatzstichwort: Hilflose Person. Laut Anruferin spricht eine ältere Frau plötzlich verwaschen. Mehr ist nicht bekannt.',
      flags: ['team'],
      requiredAlarms: ['stemo'],
    },
  },

  initialState: 'stroke',
  states: {
    stroke: {
      label: 'Neurologische Ausfälle',
      rhythm: 'afib',
      look: 'Sitzt zusammengesunken, rechter Mundwinkel hängt, spricht verwaschen',
      vitals: { hr: 92, rr: 16, spo2: 95, sys: 178, dia: 96, bz: 124, temp: 36.7, etco2: 37, gcs: 14 },
    },
  },

  rules: [
    {
      id: 'swallow',
      when: { afterAction: 'oral_glucose' },
      then: { setFlags: ['aspiration'], message: 'Sie verschluckt sich und hustet heftig! Nach einem Schlaganfall ist das Schlucken oft gestört: nichts zu essen oder zu trinken geben.', tone: 'alert' },
    },
  ],

  findings: {
    scene_safety: 'Keine Gefahren. Du schiebst den Tisch etwas zur Seite, damit Platz ist.',
    first_impression: 'Die Dame sitzt leicht nach rechts zusammengesunken auf dem Stuhl. Der rechte Mundwinkel hängt, aus dem Mund läuft etwas Speichel. Sie schaut dich ängstlich an.',
    speak: 'Sie versucht zu antworten. Die Sprache ist verwaschen, manche Wörter passen nicht.',
    avpu: 'A – wach.',
    orientation: 'Sie versteht dich, kann aber kaum antworten. Auf Fragen nickt sie meistens passend.',
    pain_stimulus: 'Reagiert gezielt.',
    inspect_mouth: 'Speichel im Mund, sonst frei.',
    check_breathing: 'Normale, regelmäßige Atmung, etwa 16 pro Minute.',
    auscultate: 'Beidseits normales Atemgeräusch.',
    pulse: 'Unregelmäßiger Puls, etwa 90 pro Minute.',
    skin: 'Rosig, warm, trocken.',
    cap_refill: 'Unter 2 Sekunden.',
    pupils: 'Gleich groß, prompte Lichtreaktion. Der Blick weicht leicht nach links ab.',
    befast: 'B: Sie kann nicht sicher sitzen. E: Sie sieht nach rechts schlecht. F: Der rechte Mundwinkel hängt beim Lächeln. A: Der rechte Arm sinkt sofort ab. S: Verwaschene Sprache, Wortfindungsstörungen. T: Den Zeitpunkt des Beginns musst du erfragen!',
    sampler: 'Die Freundin berichtet: Um 14:05 Uhr, kurz nach dem Bestellen, ist ihr die Tasse aus der Hand gefallen. Vorher war sie völlig normal. Sie hat Bluthochdruck und Vorhofflimmern, ihren Blutverdünner nimmt sie seit einer Woche nicht mehr, weil sie Nasenbluten hatte. Keine Allergien.',
    opqrst: 'Sie schüttelt den Kopf: keine Schmerzen.',
    bodycheck: 'Der rechte Arm und das rechte Bein sind deutlich schwächer als links. Keine Verletzungen.',
    ecg12: 'Absolute Arrhythmie bei Vorhofflimmern, Frequenz um 90 pro Minute, keine ST-Hebungen.',
    oral_glucose: 'Du gibst ihr einen Schluck Wasser mit Zucker.',
    upper_body: 'Oberkörper etwa 30 Grad erhöht gelagert, Kopf gerade.',
    reassure: 'Du erklärst ihr ruhig, was passiert, und hältst ihre Hand. Sie wird etwas ruhiger.',
    glucose: 'Glukose ist hier nicht angezeigt: Der Blutzucker ist normal.',
  },

  diagnosis: {
    correct: ['stroke'],
    options: [
      { id: 'stroke', label: 'Schlaganfall' },
      { id: 'hypo', label: 'Unterzuckerung (Hypoglykämie)' },
      { id: 'facial', label: 'Gesichtslähmung (Fazialisparese)' },
      { id: 'seizure', label: 'Zustand nach Krampfanfall' },
      { id: 'intox', label: 'Vergiftung' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz und Einsatzstelle beachtet', points: 5, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'BE-FAST-Test durchgeführt', points: 20, check: { type: 'done', actions: ['befast'], within: 120 } },
    { label: 'Zeitpunkt des Symptombeginns erfragt', points: 15, check: { type: 'done', actions: ['sampler'], within: 240 }, explain: 'Der Zeitpunkt entscheidet, ob eine Lyse oder Thrombektomie möglich ist.' },
    { label: 'Rettungsdienst und STEMO alarmiert', points: 20, check: { type: 'alarmed', within: 180 }, explain: 'In Berlin wird bei Verdacht auf frischen Schlaganfall das STEMO alarmiert.' },
    { label: 'Blutzucker gemessen (Unterzuckerung ausgeschlossen)', points: 15, minRank: 2, check: { type: 'done', actions: ['bz'] } },
    { label: 'Oberkörper leicht erhöht gelagert', points: 10, check: { type: 'done', actions: ['upper_body'] } },
    { label: 'Patientin beruhigt und betreut', points: 5, check: { type: 'done', actions: ['reassure'] } },
    { label: 'Atmung und Sättigung kontrolliert', points: 5, minRank: 2, check: { type: 'done', actions: ['spo2'] } },
    { label: 'Blutdruck gemessen', points: 5, minRank: 2, check: { type: 'done', actions: ['bp'] } },
    { label: 'EKG abgeleitet', points: 10, minRank: 4, check: { type: 'done', actions: ['ecg_monitor', 'ecg12'] } },
    { label: 'Gefäßzugang gelegt', points: 5, minRank: 5, check: { type: 'done', actions: ['iv'] } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
    { label: 'Essen oder Trinken gegeben', points: -15, check: { type: 'flag', flag: 'aspiration' }, explain: 'Schluckstörungen sind nach einem Schlaganfall häufig.' },
    { label: 'Beine hochgelagert oder flach gelagert', points: -5, check: { type: 'done', actions: ['shock_pos', 'flat_hard'] } },
    { label: 'Nicht benötigte Einsatzmittel alarmiert', points: -5, check: { type: 'unneededAlarm', units: ['lhf', 'polizei', 'ktw'] } },
  ],

  debrief: {
    summary: 'Die Patientin hatte einen Schlaganfall mit Lähmung der rechten Seite und Sprachstörung. Ursache war wahrscheinlich ein Blutgerinnsel bei Vorhofflimmern, nachdem sie ihren Blutverdünner abgesetzt hatte.',
    points: [
      'Time is brain: Mit dem BE-FAST-Test erkennen, sofort 112 anrufen und den genauen Zeitpunkt des Beginns merken.',
      'In Berlin kann das STEMO mit Computertomograf schon vor Ort eine Blutung ausschließen und die Lyse beginnen.',
      'Blutzucker messen: Eine Unterzuckerung kann einen Schlaganfall vortäuschen.',
      'Nichts zu essen oder zu trinken geben, Oberkörper leicht erhöht lagern, beruhigen.',
    ],
    lexikon: ['schlaganfall', 'befast', 'stemo', 'hypoglykaemie'],
  },
};
