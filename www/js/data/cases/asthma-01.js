// Testfall: Schwerer Asthmaanfall bei einer Jugendlichen.
export default {
  id: 'asthma-01',
  title: 'Keine Luft nach dem Lauf',
  keyword: 'Atemnot',
  category: 'Atmung',
  difficulty: 1,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '10:35',
  extraActions: ['patient_inhaler'],

  patient: { name: 'Lena K.', age: 16, sex: 'w', weightKg: 58, heightCm: 168 },

  contexts: {
    default: {
      location: 'Sportplatz in Berlin-Lichtenberg',
      text: 'Du bist beim Lauftraining. Eine Jugendliche aus der Gruppe bleibt nach dem Sprint stehen, stützt sich auf die Knie und ringt hörbar nach Luft. Ihre Sporttasche liegt auf der Tribüne.',
      bystanders: true,
      requiredAlarms: ['rtw'],
    },
    ssd: {
      location: 'Schule in Berlin-Lichtenberg, Sportplatz',
      text: 'Der Sportlehrer ruft den Schulsanitätsdienst: Eine Schülerin aus der 10. Klasse bekommt nach dem 1000-Meter-Lauf kaum noch Luft. Ihr seid zu zweit mit dem Sanitätsrucksack da.',
      bystanders: true,
      flags: ['team'],
      requiredAlarms: ['rtw'],
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'Sportplatz in Berlin-Lichtenberg',
      text: 'Alarm für euren RTW. Einsatzstichwort: Atemnot. Eine Jugendliche hat nach dem Sport einen Asthmaanfall, so die Leitstelle.',
      flags: ['team'],
      requiredAlarms: [],
    },
  },

  initialState: 'severe',
  states: {
    severe: {
      label: 'Schwere Atemnot',
      rhythm: 'sinus_tachy',
      look: 'Sitzt vornübergebeugt, ringt nach Luft, spricht nur einzelne Worte, pfeifende Ausatmung',
      vitals: { hr: 124, rr: 30, spo2: 89, sys: 134, dia: 84, bz: 104, temp: 36.9, etco2: 44, gcs: 15 },
    },
    critical: {
      label: 'Lebensbedrohliche Atemnot',
      rhythm: 'sinus_tachy',
      look: 'Erschöpft, kaum noch hörbare Atmung, Lippen bläulich, wird schläfrig',
      vitals: { hr: 142, rr: 34, spo2: 83, sys: 128, dia: 80, bz: 108, temp: 36.9, etco2: 58, gcs: 13 },
    },
    moderate: {
      label: 'Atemnot gebessert',
      rhythm: 'sinus_tachy',
      look: 'Atmet noch angestrengt, kann kurze Sätze sprechen',
      vitals: { hr: 114, rr: 24, spo2: 93, sys: 128, dia: 80, bz: 106, temp: 36.9, etco2: 40, gcs: 15 },
    },
    improved: {
      label: 'Stabil',
      rhythm: 'sinus',
      look: 'Atmet deutlich ruhiger, spricht in ganzen Sätzen',
      vitals: { hr: 98, rr: 18, spo2: 96, sys: 124, dia: 78, bz: 104, temp: 36.9, etco2: 38, gcs: 15 },
    },
  },

  rules: [
    {
      id: 'critical',
      when: { state: 'severe', clockGte: 300 },
      then: { goto: 'critical', message: 'Sie wird immer erschöpfter, das Pfeifen wird leiser und die Lippen werden bläulich. Das ist kein gutes Zeichen!', tone: 'alert' },
    },
    {
      id: 'lying',
      when: { flags: ['pos_flat'], state: ['severe', 'critical'] },
      then: { setFlags: ['bad_position'], message: 'Im Liegen bekommt sie noch schlechter Luft und richtet sich panisch wieder auf.', tone: 'alert' },
    },
    {
      id: 'legs',
      when: { flags: ['pos_shock'], state: ['severe', 'critical'] },
      then: { setFlags: ['bad_position'], message: 'Mit hochgelagerten Beinen wird die Atemnot schlimmer.', tone: 'alert' },
    },
    { id: 'inhaler1', when: { afterAction: 'patient_inhaler', state: 'severe' }, then: { goto: 'moderate', message: 'Nach zwei Hüben wird die Atmung etwas leichter.', tone: 'good' } },
    { id: 'inhaler2', when: { afterAction: 'patient_inhaler', state: 'moderate' }, then: { goto: 'improved', message: 'Die zweite Anwendung hilft: Sie atmet deutlich ruhiger.', tone: 'good' } },
    { id: 'inhaler_crit', when: { afterAction: 'patient_inhaler', state: 'critical' }, then: { message: 'Sie bekommt das Spray kaum noch eingeatmet. Kaum Wirkung, sie braucht dringend den Rettungsdienst.', tone: 'alert' } },
    { id: 'salbutamol1', when: { afterAction: 'salbutamol', state: ['severe', 'critical'] }, then: { goto: 'moderate', message: 'Unter der Vernebelung wird die Atmung leichter.', tone: 'good' } },
    { id: 'salbutamol2', when: { afterAction: 'salbutamol', state: 'moderate' }, then: { goto: 'improved', message: 'Die Atmung hat sich deutlich gebessert.', tone: 'good' } },
    { id: 'ipratropium', when: { afterAction: 'ipratropium', state: 'moderate' }, then: { goto: 'improved', message: 'Die Atmung hat sich deutlich gebessert.', tone: 'good' } },
    { id: 'calm', when: { state: 'moderate', flags: ['pos_upper', 'calmed'], inStateGte: 180 }, then: { goto: 'improved', message: 'In Ruhe und aufrecht sitzend beruhigt sich die Atmung weiter.', tone: 'good' } },
    { id: 'calmed', when: { afterAction: 'reassure' }, then: { setFlags: ['calmed'] } },
  ],

  findings: {
    scene_safety: 'Keine Gefahren auf dem Sportplatz.',
    first_impression: {
      severe: 'Eine Jugendliche sitzt vornübergebeugt, stützt die Arme auf die Knie und ringt nach Luft. Beim Ausatmen hört man ein Pfeifen.',
      critical: 'Sie sitzt erschöpft zusammengesunken, die Lippen sind bläulich, die Atmung ist kaum noch zu hören.',
      moderate: 'Sie atmet noch angestrengt, wirkt aber etwas entspannter.',
      improved: 'Sie sitzt aufrecht und atmet ruhig.',
    },
    speak: {
      severe: 'Sie antwortet nur mit einzelnen Worten: „Krieg ... keine ... Luft.“',
      critical: 'Sie antwortet kaum noch und nickt nur.',
      moderate: 'Sie kann in kurzen Sätzen antworten.',
      improved: 'Sie spricht in ganzen Sätzen und ist erleichtert.',
    },
    avpu: { default: 'A – wach.', critical: 'V – schläfrig, reagiert auf Ansprache.' },
    orientation: 'Orientiert.',
    check_breathing: {
      severe: 'Schnelle, angestrengte Atmung mit deutlich verlängerter, pfeifender Ausatmung. Sie setzt die Halsmuskeln zum Atmen ein.',
      critical: 'Flache, kaum noch hörbare Atmung. Sie wird müde.',
      moderate: 'Noch beschleunigt, leises Pfeifen beim Ausatmen.',
      improved: 'Ruhige Atmung, nur noch leichtes Pfeifen.',
    },
    inspect_chest: {
      default: 'Brustkorb symmetrisch, Einziehungen zwischen den Rippen, Atemhilfsmuskulatur aktiv.',
      improved: 'Brustkorb symmetrisch, keine Einziehungen mehr.',
    },
    auscultate: {
      severe: 'Giemen und Brummen über beiden Lungen, deutlich verlängerte Ausatmung.',
      critical: 'Fast keine Atemgeräusche mehr (stille Lunge). Alarmzeichen!',
      moderate: 'Giemen beidseits, Belüftung gebessert.',
      improved: 'Leises Giemen, gute Belüftung.',
    },
    skin: { default: 'Blass, leicht schweißig.', critical: 'Blass, Lippen bläulich.', improved: 'Rosig, warm.' },
    pupils: 'Gleich groß, prompte Lichtreaktion.',
    sampler: 'Sie hat seit der Kindheit Asthma und Heuschnupfen, heute ist viel Pollenflug. Ihr Notfallspray (Salbutamol) ist in der Sporttasche. Sonst nimmt sie keine Medikamente, Allergien gegen Medikamente hat sie keine.',
    opqrst: 'Keine Schmerzen, nur ein Engegefühl in der Brust seit dem Sprint vor etwa 5 Minuten.',
    bodycheck: 'Keine Verletzungen.',
    ecg12: 'Sinustachykardie, sonst unauffällig.',
    patient_inhaler: {
      default: 'Du hilfst ihr, ihr eigenes Notfallspray anzuwenden: ausatmen, Spray auslösen, tief einatmen, Luft kurz anhalten. Zwei Hübe.',
      improved: 'Weitere Hübe sind gerade nicht nötig.',
    },
    upper_body: 'Sie sitzt aufrecht auf der Bank und stützt die Arme auf den Knien ab (Kutschersitz).',
    reassure: 'Du beruhigst sie und leitest die Lippenbremse an: durch die Nase einatmen, langsam gegen fast geschlossene Lippen ausatmen.',
    salbutamol: 'Salbutamol über die Verneblermaske mit Sauerstoff.',
    ipratropium: 'Ipratropiumbromid zusätzlich vernebelt.',
    prednisolone: 'Prednisolon i.v. gegeben.',
  },

  diagnosis: {
    correct: ['asthma'],
    options: [
      { id: 'asthma', label: 'Asthmaanfall' },
      { id: 'hyperventilation', label: 'Hyperventilation (Panik)' },
      { id: 'anaphylaxis', label: 'Anaphylaxie' },
      { id: 'pneumothorax', label: 'Pneumothorax' },
      { id: 'pe', label: 'Lungenembolie' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz und Einsatzstelle beachtet', points: 5, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'Atemnot strukturiert beurteilt', points: 10, check: { type: 'done', actions: ['check_breathing', 'count_rr', 'auscultate'], within: 60 } },
    { label: 'Oberkörper hoch gelagert (Kutschersitz)', points: 15, check: { type: 'done', actions: ['upper_body'], within: 120 } },
    { label: 'Asthma und Notfallspray erfragt', points: 10, check: { type: 'done', actions: ['sampler'], within: 120 } },
    { label: 'Notfallspray früh angewendet', points: 20, maxRank: 4, check: { type: 'done', actions: ['patient_inhaler'], within: 180 } },
    { label: 'Bronchienerweiternde Medikamente gegeben', points: 20, minRank: 5, check: { type: 'done', actions: ['patient_inhaler', 'salbutamol'], within: 180 } },
    { label: 'Beruhigt und Lippenbremse angeleitet', points: 5, check: { type: 'done', actions: ['reassure'] } },
    { label: 'Rettungsdienst alarmiert', points: 15, check: { type: 'alarmed', within: 180 } },
    { label: 'Sauerstoffsättigung gemessen', points: 10, minRank: 2, check: { type: 'done', actions: ['spo2'], within: 120 } },
    { label: 'Sauerstoff gegeben', points: 10, minRank: 3, check: { type: 'done', actions: ['oxygen', 'salbutamol'] } },
    { label: 'Ipratropium oder Prednisolon zusätzlich gegeben', points: 5, minRank: 5, check: { type: 'done', actions: ['ipratropium', 'prednisolone'] } },
    { label: 'Lebensbedrohliche Verschlechterung verhindert', points: 10, check: { type: 'notReached', state: 'critical' } },
    { label: 'Atmung hat sich gebessert', points: 15, check: { type: 'reached', state: 'improved' } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
    { label: 'Flach oder mit hochgelagerten Beinen gelagert', points: -10, check: { type: 'flag', flag: 'bad_position' }, explain: 'Bei Atemnot immer mit erhöhtem Oberkörper lagern.' },
    { label: 'Nicht benötigte Einsatzmittel alarmiert', points: -5, check: { type: 'unneededAlarm', units: ['stemo', 'lhf', 'polizei'] } },
  ],

  debrief: {
    summary: 'Die Jugendliche hatte einen schweren Asthmaanfall, ausgelöst durch Anstrengung und Pollen. Pfeifende, verlängerte Ausatmung und Sprechen in einzelnen Worten zeigen die Schwere an.',
    points: [
      'Bei Atemnot Oberkörper hoch lagern, die Arme abstützen lassen (Kutschersitz) und beruhigen.',
      'Das eigene Notfallspray des Patienten ist das wichtigste Mittel für Ersthelfer: bei der Anwendung helfen.',
      'Eine leise werdende Atmung, bläuliche Lippen und Erschöpfung sind Alarmzeichen, keine Besserung.',
      'Im Rettungsdienst: Sauerstoff nach Zielwert, vernebeltes Salbutamol, ggf. Ipratropium und Prednisolon.',
    ],
    lexikon: ['asthma', 'lagerung', 'sauerstoff', 'pulsoxymetrie'],
  },
};
