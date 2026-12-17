// Testfall: Anaphylaxie nach Wespenstich.
export default {
  id: 'ana-01',
  title: 'Wespe im Biergarten',
  keyword: 'Allergische Reaktion mit Atemnot',
  category: 'Allergie',
  difficulty: 2,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '16:25',
  extraActions: ['patient_autoinjector'],

  patient: { name: 'Mehmet Y.', age: 42, sex: 'm', weightKg: 85, heightCm: 176 },

  contexts: {
    default: {
      location: 'Biergarten in Berlin-Kreuzberg',
      text: 'Am Nachbartisch wurde ein Gast vor ein paar Minuten von einer Wespe in die Hand gestochen. Jetzt kratzt er sich überall, sein Gesicht schwillt an und er atmet hörbar schwer. Seine Frau sagt aufgeregt: „Er ist allergisch, er hat doch so ein Notfallset!“',
      bystanders: true,
      requiredAlarms: ['rtw', 'nef'],
    },
    ssd: {
      location: 'Schule in Berlin-Kreuzberg, Schulfest',
      text: 'Beim Schulfest wird der Schulsanitätsdienst zum Kuchenstand gerufen: Ein Vater wurde von einer Wespe gestochen, hat jetzt Quaddeln am ganzen Körper und bekommt schlecht Luft. Seine Frau hat seine Tasche mit dem Notfallset dabei.',
      bystanders: true,
      flags: ['team'],
      requiredAlarms: ['rtw', 'nef'],
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'Biergarten in Berlin-Kreuzberg',
      text: 'Alarm für euren RTW. Einsatzstichwort: Allergische Reaktion. Ein Mann wurde von einer Wespe gestochen und hat Atemnot. Ein NEF ist nicht frei, ihr seid zuerst vor Ort.',
      flags: ['team'],
      requiredAlarms: ['nef'],
    },
  },

  initialState: 'severe',
  states: {
    severe: {
      label: 'Schwere allergische Reaktion',
      rhythm: 'sinus_tachy',
      look: 'Rote Quaddeln am ganzen Körper, Gesicht und Lippen geschwollen, pfeifende Atmung, sehr ängstlich',
      vitals: { hr: 128, rr: 26, spo2: 91, sys: 86, dia: 50, bz: 112, temp: 36.8, etco2: 34, gcs: 15 },
    },
    critical: {
      label: 'Anaphylaktischer Schock',
      rhythm: 'sinus_tachy',
      look: 'Kaum noch ansprechbar, Lippen bläulich und stark geschwollen, stridoröse Atmung',
      vitals: { hr: 144, rr: 32, spo2: 85, sys: 66, dia: 36, bz: 118, temp: 36.6, etco2: 30, gcs: 12 },
    },
    improving: {
      label: 'Bessert sich',
      rhythm: 'sinus_tachy',
      look: 'Atmet leichter, die Schwellung im Gesicht lässt nach',
      vitals: { hr: 108, rr: 20, spo2: 95, sys: 112, dia: 70, bz: 120, temp: 36.8, etco2: 36, gcs: 15 },
    },
  },

  rules: [
    {
      id: 'critical',
      when: { state: 'severe', clockGte: 240 },
      then: { goto: 'critical', message: 'Er sackt zusammen, die Lippen werden bläulich und die Atmung pfeift beim Einatmen. Lebensgefahr!', tone: 'alert' },
    },
    { id: 'epi_auto', when: { afterAction: 'patient_autoinjector', state: ['severe', 'critical'] }, then: { goto: 'improving', message: 'Nach wenigen Minuten wird die Atmung leichter und der Kreislauf stabiler.', tone: 'good' } },
    { id: 'epi_im', when: { afterAction: 'adrenaline_im', state: ['severe', 'critical'] }, then: { goto: 'improving', message: 'Nach wenigen Minuten wird die Atmung leichter und der Kreislauf stabiler.', tone: 'good' } },
    {
      id: 'stand_up',
      when: { afterAction: 'upper_body', state: 'critical' },
      then: { message: 'Beim Aufsetzen wird ihm schwarz vor Augen. Bei so niedrigem Blutdruck lieber flach lagern.', tone: 'alert' },
    },
  ],

  findings: {
    scene_safety: 'Mehrere Wespen schwirren um den Kuchen. Ihr bringt den Patienten ein paar Meter weiter weg vom Tisch.',
    first_impression: {
      severe: 'Ein Mann Anfang 40 sitzt am Tisch, hat rote Quaddeln an Hals und Armen, das Gesicht und die Lippen sind geschwollen. Er atmet schwer und pfeifend.',
      critical: 'Der Patient ist zusammengesunken und kaum noch ansprechbar. Die Lippen sind bläulich und stark geschwollen.',
      improving: 'Er atmet leichter, die Schwellung lässt nach.',
    },
    speak: {
      severe: 'Er antwortet heiser: „Hals ... wird so eng.“',
      critical: 'Kaum Reaktion, nur ein Stöhnen.',
      improving: 'Er antwortet, die Stimme ist noch etwas heiser.',
    },
    avpu: { default: 'A – wach.', critical: 'V – reagiert nur auf lautes Ansprechen.' },
    orientation: { default: 'Orientiert.', critical: 'Nicht sicher prüfbar.' },
    inspect_mouth: { default: 'Lippen und Zunge geschwollen, Rachen gerötet.', improving: 'Schwellung der Lippen lässt nach.' },
    check_breathing: {
      severe: 'Beschleunigte Atmung mit Pfeifen beim Ausatmen, er räuspert sich ständig.',
      critical: 'Schnelle Atmung mit pfeifendem Geräusch beim Einatmen (Stridor).',
      improving: 'Ruhigere Atmung, leises Pfeifen.',
    },
    auscultate: { default: 'Giemen über beiden Lungen.', improving: 'Leises Giemen, gute Belüftung.' },
    pulse: { severe: 'Schnell und schwach, etwa 128 pro Minute.', critical: 'Sehr schnell, am Handgelenk nicht mehr tastbar.', improving: 'Etwa 108 pro Minute, gut tastbar.' },
    skin: { default: 'Gerötet, Quaddeln am ganzen Körper, warm.', critical: 'Quaddeln, fleckig und blass, kalt.', improving: 'Quaddeln blassen ab.' },
    cap_refill: { default: 'Etwa 3 Sekunden.', critical: 'Über 4 Sekunden.', improving: 'Etwa 2 Sekunden.' },
    pupils: 'Gleich groß, prompte Lichtreaktion.',
    sampler: 'Seine Frau berichtet: Er ist gegen Wespengift allergisch, vor zwei Jahren hatte er schon einmal eine starke Reaktion. Seitdem hat er ein Notfallset mit Adrenalin-Autoinjektor, Antihistaminikum und Kortison in der Tasche. Sonst gesund.',
    opqrst: 'Juckreiz am ganzen Körper, Engegefühl im Hals, Übelkeit.',
    bodycheck: 'Einstichstelle mit deutlicher Schwellung an der rechten Hand. Quaddeln am ganzen Körper.',
    patient_autoinjector: 'Du hilfst ihm, den Autoinjektor aus dem Notfallset gegen die Außenseite des Oberschenkels zu drücken, auch durch die Hose. 10 Sekunden halten.',
    shock_pos: 'Flach gelagert mit erhöhten Beinen.',
    upper_body: 'Oberkörper erhöht gelagert.',
    reassure: 'Du beruhigst ihn und seine Frau.',
    prednisolone: 'Prednisolon i.v. gegeben.',
    ecg12: 'Sinustachykardie, keine Ischämiezeichen.',
  },

  diagnosis: {
    correct: ['anaphylaxis'],
    options: [
      { id: 'anaphylaxis', label: 'Anaphylaxie (schwere allergische Reaktion)' },
      { id: 'local', label: 'Örtliche Reaktion auf einen Insektenstich' },
      { id: 'asthma', label: 'Asthmaanfall' },
      { id: 'panic', label: 'Panikattacke' },
      { id: 'acs', label: 'Herzinfarkt' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz: weg von den Wespen', points: 5, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'Atmung und Haut beurteilt', points: 10, check: { type: 'done', actions: ['check_breathing', 'skin', 'first_impression'], within: 60 } },
    { label: 'Allergie und Notfallset erfragt', points: 10, check: { type: 'done', actions: ['sampler'], within: 120 } },
    { label: 'Adrenalin früh gegeben', points: 25, check: { type: 'tag', tag: 'adrenaline_im', within: 180 }, explain: 'Adrenalin in den Oberschenkelmuskel ist das wichtigste Medikament bei Anaphylaxie.' },
    { label: 'Notruf mit RTW und Notarzt', points: 15, check: { type: 'alarmed', within: 120 } },
    { label: 'Lagerung nach Beschwerden', points: 5, check: { type: 'done', actions: ['shock_pos', 'upper_body'] } },
    { label: 'Kreislauf und Sättigung kontrolliert', points: 5, minRank: 2, check: { type: 'done', actions: ['bp', 'spo2'] } },
    { label: 'Sauerstoff gegeben', points: 10, minRank: 3, check: { type: 'done', actions: ['oxygen'] } },
    { label: 'Zugang und Infusion', points: 5, minRank: 5, check: { type: 'done', actions: ['infusion'] } },
    { label: 'Prednisolon gegeben', points: 5, minRank: 5, check: { type: 'done', actions: ['prednisolone'] } },
    { label: 'Anaphylaktischer Schock verhindert', points: 10, check: { type: 'notReached', state: 'critical' } },
    { label: 'Zustand hat sich gebessert', points: 15, check: { type: 'reached', state: 'improving' } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
    { label: 'Nicht benötigte Einsatzmittel alarmiert', points: -5, check: { type: 'unneededAlarm', units: ['stemo', 'lhf'] } },
  ],

  debrief: {
    summary: 'Der Patient hatte eine Anaphylaxie nach einem Wespenstich: Hautreaktion, Schwellung im Gesicht, Atemnot und niedriger Blutdruck. Ohne Adrenalin kann sich daraus in Minuten ein lebensbedrohlicher Schock entwickeln.',
    points: [
      'Allergiker haben oft ein Notfallset dabei. Danach fragen und beim Anwenden des Autoinjektors helfen.',
      'Adrenalin wird in die Außenseite des Oberschenkels gegeben, notfalls durch die Kleidung.',
      'Lagerung nach Beschwerden: bei Atemnot Oberkörper hoch, bei Kreislaufproblemen flach mit erhöhten Beinen.',
      'Immer 112: Die Wirkung von Adrenalin lässt nach, die Reaktion kann wiederkommen.',
    ],
    lexikon: ['anaphylaxie', 'schock', 'lagerung', 'notruf'],
  },
};
