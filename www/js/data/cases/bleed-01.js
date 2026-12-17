// Testfall: Lebensbedrohliche arterielle Blutung am Unterarm.
export default {
  id: 'bleed-01',
  title: 'Scherben in der Werkstatt',
  keyword: 'Schnittverletzung, starke Blutung',
  category: 'Trauma',
  difficulty: 1,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '09:48',
  extraActions: ['direct_pressure'],

  patient: { name: 'Jonas B.', age: 34, sex: 'm', weightKg: 80, heightCm: 182 },

  contexts: {
    default: {
      location: 'Glaserei in Berlin-Wedding',
      text: 'Du holst gerade ein Bilderrahmenglas ab. In der Werkstatt zerbricht eine große Scheibe, ein Mitarbeiter schreit auf. Hellrotes Blut spritzt stoßweise aus seinem linken Unterarm. Seine Kollegin steht geschockt daneben.',
      bystanders: true,
      requiredAlarms: ['rtw'],
    },
    ssd: {
      location: 'Schule in Berlin-Wedding, Werkraum',
      text: 'Der Schulsanitätsdienst wird in den Werkraum gerufen: Der Hausmeister hat sich beim Austauschen einer Fensterscheibe tief in den Unterarm geschnitten. Es blutet stark. Ihr seid zu zweit mit dem Sanitätsrucksack da.',
      bystanders: true,
      flags: ['team'],
      requiredAlarms: ['rtw'],
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'Glaserei in Berlin-Wedding',
      text: 'Alarm für euren RTW. Einsatzstichwort: Schnittverletzung, starke Blutung. Ihr seid zufällig in der Nähe und als Erste vor Ort. Eine Kollegin drückt mit einem Handtuch auf die Wunde, das Handtuch ist durchgeblutet.',
      flags: ['team', 'pressure'],
      requiredAlarms: [],
    },
  },

  initialState: 'bleeding',
  states: {
    bleeding: {
      label: 'Starke Blutung',
      rhythm: 'sinus_tachy',
      look: 'Hält sich den linken Unterarm, Blut spritzt stoßweise zwischen den Fingern hervor',
      vitals: { hr: 112, rr: 20, spo2: 97, sys: 122, dia: 78, bz: 108, temp: 36.6, etco2: 36, gcs: 15 },
    },
    shock: {
      label: 'Volumenmangelschock',
      rhythm: 'sinus_tachy',
      look: 'Blass, schweißnass und unruhig, große Blutlache am Boden, Blutung läuft weiter',
      vitals: { hr: 134, rr: 26, spo2: 95, sys: 84, dia: 52, bz: 118, temp: 36.1, etco2: 31, gcs: 14 },
    },
    controlled: {
      label: 'Blutung gestillt',
      rhythm: 'sinus_tachy',
      look: 'Die Blutung steht, der Patient ist blass und ängstlich',
      vitals: { hr: 104, rr: 18, spo2: 97, sys: 116, dia: 74, bz: 108, temp: 36.5, etco2: 36, gcs: 15 },
    },
    controlled_shock: {
      label: 'Blutung gestillt, Schock',
      rhythm: 'sinus_tachy',
      look: 'Die Blutung steht, aber er ist blass, kaltschweißig und zittert',
      vitals: { hr: 122, rr: 22, spo2: 96, sys: 94, dia: 58, bz: 116, temp: 36.0, etco2: 33, gcs: 15 },
    },
  },

  rules: [
    // Zweiter Druckverband nach dem Durchbluten (muss vor "soaked" stehen)
    { id: 'pb2', when: { afterAction: 'pressure_bandage', state: 'bleeding', flags: ['soaked'] }, then: { goto: 'controlled', setFlags: ['controlled'], message: 'Mit dem zweiten Druckpolster steht die Blutung.', tone: 'good' } },
    { id: 'pb2_shock', when: { afterAction: 'pressure_bandage', state: 'shock', flags: ['soaked'] }, then: { goto: 'controlled_shock', setFlags: ['controlled'], message: 'Mit dem zweiten Druckpolster steht die Blutung.', tone: 'good' } },
    { id: 'soaked', when: { afterAction: 'pressure_bandage', state: ['bleeding', 'shock'], notFlags: ['soaked'] }, then: { setFlags: ['soaked'], message: 'Der Druckverband blutet sofort durch, die Blutung ist zu stark. Weiter fest abdrücken!', tone: 'alert' } },
    { id: 'tq', when: { afterAction: 'tourniquet', state: 'bleeding' }, then: { goto: 'controlled', setFlags: ['controlled'], message: 'Das Tourniquet sitzt, die Blutung steht.', tone: 'good' } },
    { id: 'tq_shock', when: { afterAction: 'tourniquet', state: 'shock' }, then: { goto: 'controlled_shock', setFlags: ['controlled'], message: 'Das Tourniquet sitzt, die Blutung steht.', tone: 'good' } },
    { id: 'shock_fast', when: { state: 'bleeding', clockGte: 120, notFlags: ['pressure'] }, then: { goto: 'shock', message: 'Der Patient wird blass und unruhig und muss sich hinsetzen. Er verliert zu viel Blut!', tone: 'alert' } },
    { id: 'shock_slow', when: { state: 'bleeding', clockGte: 300 }, then: { goto: 'shock', message: 'Trotz Abdrücken blutet es weiter. Der Patient wird blass und unruhig: beginnender Schock!', tone: 'alert' } },
    { id: 'stabilize', when: { state: 'controlled_shock', flags: ['infusion', 'pos_shock'], inStateGte: 120 }, then: { goto: 'controlled', message: 'Unter Infusion und Schocklage stabilisiert sich der Kreislauf.', tone: 'good' } },
  ],

  findings: {
    scene_safety: 'Überall liegen Glasscherben. Du schiebst sie mit dem Fuß beiseite und achtest auf deine Hände. Sonst keine Gefahr.',
    gloves: 'Einmalhandschuhe angezogen. Bei so viel Blut besonders wichtig.',
    first_impression: {
      bleeding: 'Ein junger Mann hält sich den linken Unterarm. Hellrotes Blut spritzt im Rhythmus des Pulses zwischen seinen Fingern hervor.',
      shock: 'Der Patient sitzt blass und schweißnass am Boden, um ihn herum eine große Blutlache.',
      controlled: 'Die Blutung steht. Der Patient ist blass und ängstlich.',
      controlled_shock: 'Die Blutung steht, aber der Patient ist sehr blass und zittert.',
    },
    x_check: {
      bleeding: 'Spritzende, hellrote Blutung aus einer tiefen Schnittwunde an der Innenseite des linken Unterarms. Lebensbedrohlich!',
      shock: 'Die Blutung am linken Unterarm läuft weiter. Lebensbedrohlich!',
      default: 'Die Blutung am Unterarm steht. Keine weiteren Blutungen.',
    },
    direct_pressure: {
      bleeding: 'Du drückst mit einer Kompresse fest auf die Wunde. Die Blutung wird weniger, hört aber nicht ganz auf.',
      shock: 'Du drückst fest auf die Wunde, die Blutung wird etwas weniger.',
      default: 'Die Blutung steht bereits.',
    },
    pressure_bandage: {
      default: 'Wundauflage, Druckpolster und fest umwickelt.',
      'flag:soaked': 'Ein zweites Druckpolster direkt über der Wunde, sehr fest umwickelt.',
    },
    tourniquet: 'Tourniquet am linken Oberarm angelegt und festgezogen, bis die Blutung steht. Uhrzeit notiert. Er sagt, es tut sehr weh.',
    speak: { default: 'Er antwortet klar, ist aber sehr ängstlich: „Hört das wieder auf?“', shock: 'Er antwortet langsam und wirkt benommen.' },
    avpu: { default: 'A – wach.' },
    orientation: 'Orientiert.',
    check_breathing: { default: 'Atmung leicht beschleunigt, etwa 20 pro Minute.', shock: 'Schnelle, flache Atmung, etwa 26 pro Minute.' },
    pulse: {
      bleeding: 'Schnell und kräftig, etwa 112 pro Minute.',
      shock: 'Schnell und schwach, etwa 134 pro Minute, am Handgelenk kaum tastbar.',
      controlled: 'Etwa 104 pro Minute, gut tastbar.',
      controlled_shock: 'Schnell und schwach, etwa 122 pro Minute.',
    },
    skin: { default: 'Blass, warm.', shock: 'Blass, kalt und schweißnass.', controlled_shock: 'Blass, kalt und feucht.' },
    cap_refill: { default: 'Etwa 2 Sekunden.', shock: 'Etwa 4 Sekunden, deutlich verlängert.', controlled_shock: 'Etwa 3 Sekunden.' },
    sampler: 'Er ist beim Einsetzen einer Glasscheibe abgerutscht. Keine Vorerkrankungen, keine Blutverdünner, keine Allergien. Wann er zuletzt gegen Tetanus geimpft wurde, weiß er nicht.',
    opqrst: 'Starker, brennender Schmerz am linken Unterarm, 7 von 10.',
    bodycheck: 'Tiefe Schnittwunde am linken Unterarm. Kleinere Schnitte an der rechten Hand, die kaum bluten. Sonst keine Verletzungen.',
    shock_pos: 'Beine hochgelagert. Der verletzte Arm liegt auf seinem Bauch.',
    reassure: 'Du erklärst ihm ruhig, was du tust, und bleibst bei ihm.',
    ecg12: 'Sinustachykardie, sonst unauffällig.',
  },

  diagnosis: {
    correct: ['arterial'],
    options: [
      { id: 'arterial', label: 'Lebensbedrohliche arterielle Blutung mit Gefahr eines Volumenmangelschocks' },
      { id: 'venous', label: 'Leichte venöse Blutung' },
      { id: 'fracture', label: 'Offener Unterarmbruch' },
      { id: 'syncope', label: 'Kreislaufkollaps beim Anblick von Blut' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz: Scherben beachtet', points: 5, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'Einmalhandschuhe angezogen', points: 5, check: { type: 'done', actions: ['gloves'] } },
    { label: 'Kritische Blutung sofort erkannt', points: 15, check: { type: 'done', actions: ['x_check', 'direct_pressure', 'tourniquet', 'pressure_bandage'], within: 30 } },
    { label: 'Wunde sofort abgedrückt', points: 10, check: { type: 'done', actions: ['direct_pressure'], within: 45 } },
    { label: 'Blutung gestillt', points: 20, check: { type: 'flag', flag: 'controlled' } },
    { label: 'Blutung innerhalb von 2 Minuten gestillt', points: 10, check: { type: 'rule', rules: ['pb2', 'pb2_shock', 'tq', 'tq_shock'], within: 120 } },
    { label: 'Schock verhindert', points: 15, check: { type: 'notReached', state: 'shock' } },
    { label: 'Rettungsdienst alarmiert', points: 15, check: { type: 'alarmed', within: 120 } },
    { label: 'Beine hochgelagert', points: 5, check: { type: 'done', actions: ['shock_pos'], inState: ['controlled', 'controlled_shock', 'shock'] } },
    { label: 'Wärmeerhalt', points: 10, check: { type: 'done', actions: ['warmth'] } },
    { label: 'Patient betreut und beruhigt', points: 5, check: { type: 'done', actions: ['reassure'] } },
    { label: 'Kreislauf kontrolliert (Puls oder Blutdruck)', points: 5, minRank: 2, check: { type: 'done', actions: ['pulse', 'bp'] } },
    { label: 'Zugang und Infusion', points: 10, minRank: 5, check: { type: 'done', actions: ['infusion'] } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
    { label: 'Nicht benötigte Einsatzmittel alarmiert', points: -5, check: { type: 'unneededAlarm', units: ['stemo', 'lhf'] } },
  ],

  debrief: {
    summary: 'Der Patient hatte eine spritzende arterielle Blutung. Ohne schnelle Blutstillung verliert ein Mensch in wenigen Minuten so viel Blut, dass ein lebensbedrohlicher Schock entsteht.',
    points: [
      'x vor A: Eine lebensbedrohliche Blutung wird vor allem anderen gestoppt.',
      'Sofort fest abdrücken, dann Druckverband. Blutet er durch, ein zweites Druckpolster darüber oder ein Tourniquet anlegen.',
      'Tourniquet am Arm oder Bein bei nicht stillbarer Blutung: oberhalb der Wunde, so fest, bis die Blutung steht, Uhrzeit notieren.',
      'Danach Schock vorbeugen: Beine hoch, zudecken, beruhigen, 112.',
    ],
    lexikon: ['blutstillung', 'schock', 'xabcde', 'waermeerhalt'],
  },
};
