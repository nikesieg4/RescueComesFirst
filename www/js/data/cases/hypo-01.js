// Testfall: Hypoglykämie bei Typ-1-Diabetes.
export default {
  id: 'hypo-01',
  title: 'Verwirrt an der Kasse',
  keyword: 'Hilflose Person / Bewusstseinsstörung',
  category: 'Stoffwechsel',
  difficulty: 1,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '13:20',
  extraActions: ['oral_glucose'],

  patient: { name: 'Thomas R.', age: 54, sex: 'm', weightKg: 84, heightCm: 181 },

  contexts: {
    default: {
      location: 'Supermarkt in Berlin-Spandau, Kassenbereich',
      text: 'Du stehst in der Schlange an der Kasse. Der Mann vor dir wirkt plötzlich durcheinander, schwankt und lässt seinen Einkauf fallen. Er ist blass und schweißnass. Die Kassiererin fragt in die Runde, ob jemand helfen kann.',
      bystanders: true,
      requiredAlarms: ['rtw'],
    },
    ssd: {
      location: 'Schule in Berlin-Spandau, Lehrerzimmer',
      text: 'Das Schulsanitätsdienst-Telefon klingelt: Ein Lehrer verhält sich im Lehrerzimmer plötzlich seltsam, ist verwirrt und schwitzt stark. Ihr seid zu zweit mit dem Sanitätsrucksack vor Ort.',
      bystanders: true,
      flags: ['team'],
      requiredAlarms: ['rtw'],
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'Supermarkt in Berlin-Spandau, Kassenbereich',
      text: 'Alarm für euren RTW. Einsatzstichwort: Hilflose Person. Ein Mann ist im Supermarkt verwirrt, Kunden haben 112 gerufen.',
      flags: ['team'],
      requiredAlarms: [],
    },
  },

  initialState: 'confused',
  states: {
    confused: {
      label: 'Verwirrt',
      rhythm: 'sinus_tachy',
      look: 'Verwirrt und unruhig, blass, schwitzt stark, zittert',
      vitals: { hr: 108, rr: 18, spo2: 97, sys: 146, dia: 86, bz: 38, temp: 36.4, etco2: 36, gcs: 13 },
    },
    unconscious: {
      label: 'Bewusstseinsgetrübt',
      rhythm: 'sinus_tachy',
      look: 'Liegt am Boden, reagiert kaum noch, stark verschwitzt',
      vitals: { hr: 114, rr: 18, spo2: 95, sys: 150, dia: 88, bz: 27, temp: 36.3, etco2: 38, gcs: 8 },
    },
    improving: {
      label: 'Bessert sich',
      rhythm: 'sinus',
      look: 'Wird zunehmend klarer, noch etwas verlangsamt',
      vitals: { hr: 96, rr: 16, spo2: 97, sys: 138, dia: 82, bz: 78, temp: 36.5, etco2: 37, gcs: 14 },
    },
    recovered: {
      label: 'Stabil',
      rhythm: 'sinus',
      look: 'Wach, orientiert, etwas erschöpft',
      vitals: { hr: 86, rr: 14, spo2: 98, sys: 132, dia: 80, bz: 112, temp: 36.6, etco2: 37, gcs: 15 },
    },
  },

  rules: [
    {
      id: 'worsen',
      when: { state: 'confused', clockGte: 240 },
      then: { goto: 'unconscious', message: 'Der Patient sackt zusammen. Er reagiert nur noch auf Schmerzreiz.', tone: 'alert' },
    },
    {
      id: 'oral',
      when: { afterAction: 'oral_glucose', state: 'confused' },
      then: { goto: 'improving', message: 'Er kann gut schlucken und trinkt in kleinen Schlucken. Nach kurzer Zeit wirkt er etwas wacher.', tone: 'good' },
    },
    {
      id: 'oral_unconscious',
      when: { afterAction: 'oral_glucose', state: 'unconscious' },
      then: { setFlags: ['aspiration'], message: 'Er verschluckt sich und hustet heftig! Bewusstseinsgetrübten Patienten nie etwas einflößen: Gefahr des Erstickens.', tone: 'alert' },
    },
    {
      id: 'iv',
      when: { afterAction: 'glucose', state: ['confused', 'unconscious'] },
      then: { goto: 'improving', message: 'Schon während der Gabe wird der Patient wacher.', tone: 'good' },
    },
    {
      id: 'recover',
      when: { state: 'improving', inStateGte: 120 },
      then: { goto: 'recovered', message: 'Der Patient ist jetzt wach und orientiert.', tone: 'good' },
    },
  ],

  findings: {
    scene_safety: 'Keine Gefahren. Ein paar Kunden schauen neugierig, du bittest sie, etwas Platz zu machen.',
    first_impression: {
      confused: 'Ein Mann Mitte 50 steht schwankend da, ist blass und schweißnass. Er antwortet nicht passend auf Fragen.',
      unconscious: 'Der Mann liegt zusammengesunken am Boden und reagiert kaum.',
      improving: 'Der Patient wirkt deutlich wacher.',
      recovered: 'Der Patient sitzt wach und orientiert da.',
    },
    speak: {
      confused: 'Er reagiert, antwortet aber verwaschen und unpassend: „Ich muss noch ... die Milch ...“',
      unconscious: 'Nur ein Stöhnen auf lautes Ansprechen.',
      improving: 'Er antwortet langsam, aber zunehmend passend.',
      recovered: 'Er antwortet klar und bedankt sich.',
    },
    pain_stimulus: {
      default: 'Er zieht die Hand weg und beschwert sich.',
      unconscious: 'Ungezielte Abwehr, die Augen öffnen sich kurz.',
    },
    avpu: {
      confused: 'V – reagiert auf Ansprache, ist aber verwirrt.',
      unconscious: 'P – reagiert nur auf Schmerzreiz.',
      improving: 'A – wach, noch etwas verlangsamt.',
      recovered: 'A – wach und orientiert.',
    },
    orientation: {
      confused: 'Er weiß nicht, wo er ist und welcher Tag heute ist. Seinen Vornamen nennt er: Thomas.',
      unconscious: 'Nicht prüfbar.',
      improving: 'Zur Person orientiert, zu Ort und Zeit noch unsicher.',
      recovered: 'Zu Person, Ort, Zeit und Situation orientiert.',
    },
    inspect_mouth: {
      default: 'Mundraum frei.',
      unconscious: 'Etwas Speichel, keine Fremdkörper.',
    },
    check_breathing: {
      default: 'Normale, regelmäßige Atmung, etwa 18 pro Minute.',
      recovered: 'Normale, ruhige Atmung.',
      'flag:aspiration': 'Rasselndes Atemgeräusch und Husten nach dem Verschlucken.',
    },
    auscultate: {
      default: 'Beidseits normales Atemgeräusch.',
      'flag:aspiration': 'Rasselgeräusche rechts nach dem Verschlucken.',
    },
    skin: {
      confused: 'Blass, kalt und schweißnass.',
      unconscious: 'Blass, kalt und schweißnass.',
      default: 'Rosig, noch etwas feucht.',
    },
    pupils: 'Gleich groß, prompte Lichtreaktion beidseits.',
    befast: {
      confused: 'Arme werden gleich gehalten, das Gesicht ist symmetrisch. Die Sprache ist verwaschen, er ist insgesamt verwirrt.',
      unconscious: 'Nicht durchführbar.',
      default: 'Unauffällig.',
    },
    sampler: {
      confused: 'Er murmelt nur unverständlich. In seiner Jackentasche findest du einen Diabetikerausweis (Typ-1-Diabetes) und einen Insulin-Pen.',
      unconscious: 'Keine Auskunft möglich. In seiner Jackentasche findest du einen Diabetikerausweis (Typ-1-Diabetes) und einen Insulin-Pen.',
      default: 'Er erzählt: Typ-1-Diabetes, hat morgens wie immer Insulin gespritzt, wegen Stress aber das Mittagessen ausgelassen. Keine Allergien, sonst gesund.',
    },
    opqrst: 'Keine Schmerzen.',
    bodycheck: 'Keine Verletzungen. Am Bauch kleine Einstichstellen vom Insulinspritzen.',
    ecg12: 'Sinusrhythmus, keine Zeichen einer Durchblutungsstörung des Herzens.',
    oral_glucose: {
      confused: 'Du gibst ihm Traubenzucker und ein Glas Orangensaft von der Kasse.',
      unconscious: 'Du versuchst, ihm Saft einzuflößen.',
      default: 'Er isst noch ein Stück Traubenzucker und eine Banane, damit der Blutzucker stabil bleibt.',
    },
    glucose: {
      default: 'Glukose langsam über den Zugang mit laufender Infusion gegeben.',
      recovered: 'Nicht mehr nötig, der Blutzucker ist normal.',
    },
    reassure: 'Du sprichst ruhig mit ihm und bleibst bei ihm.',
  },

  diagnosis: {
    correct: ['hypo'],
    options: [
      { id: 'hypo', label: 'Unterzuckerung (Hypoglykämie)' },
      { id: 'hyper', label: 'Überzuckerung (Hyperglykämie)' },
      { id: 'stroke', label: 'Schlaganfall' },
      { id: 'alcohol', label: 'Alkoholvergiftung' },
      { id: 'syncope', label: 'Kreislaufkollaps' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz und Einsatzstelle beachtet', points: 5, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'Bewusstsein und Orientierung geprüft', points: 10, check: { type: 'done', actions: ['speak', 'avpu', 'orientation', 'gcs'], within: 60 } },
    { label: 'Atmung geprüft', points: 5, check: { type: 'done', actions: ['check_breathing', 'count_rr', 'spo2'] } },
    { label: 'Diabetes durch Anamnese oder Bodycheck erkannt', points: 10, check: { type: 'done', actions: ['sampler', 'bodycheck'], within: 180 } },
    { label: 'Blutzucker gemessen', points: 15, minRank: 2, check: { type: 'done', actions: ['bz'], within: 150 }, explain: 'Bei jeder Bewusstseinsstörung den Blutzucker messen.' },
    { label: 'Rettungsdienst alarmiert', points: 15, check: { type: 'alarmed', within: 180 } },
    { label: 'Zucker gegeben, solange er schlucken konnte', points: 20, maxRank: 4, check: { type: 'done', actions: ['oral_glucose'], inState: 'confused' }, explain: 'Wache, schluckfähige Patienten bekommen Traubenzucker oder ein zuckerhaltiges Getränk.' },
    { label: 'Glukose gegeben', points: 20, minRank: 5, check: { type: 'rule', rules: ['oral', 'iv'] } },
    { label: 'Bewusstseinsgetrübten Patienten in stabile Seitenlage gebracht', points: 10, check: { type: 'done', actions: ['recovery'], inState: 'unconscious', ifReached: 'unconscious' } },
    { label: 'Patient hat sich erholt', points: 15, check: { type: 'reached', state: 'recovered' } },
    { label: 'Blutzucker nach der Gabe kontrolliert', points: 5, minRank: 2, check: { type: 'done', actions: ['bz'], inState: ['improving', 'recovered'] } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
    { label: 'Getränk bei Bewusstseinstrübung eingeflößt', points: -15, check: { type: 'flag', flag: 'aspiration' }, explain: 'Gefahr des Erstickens und der Aspiration.' },
    { label: 'Nicht benötigte Einsatzmittel alarmiert', points: -5, check: { type: 'unneededAlarm', units: ['stemo', 'rth', 'lhf'] } },
  ],

  debrief: {
    summary: 'Der Patient hatte eine Unterzuckerung: Er hatte Insulin gespritzt, aber nicht gegessen. Verwirrtheit, Schwitzen und Zittern sind typische Zeichen. Ohne Zucker trübt der Patient weiter ein.',
    points: [
      'Bei jeder unklaren Bewusstseinsstörung an eine Unterzuckerung denken und, wenn möglich, den Blutzucker messen.',
      'Solange der Patient wach ist und schlucken kann: Traubenzucker oder ein zuckerhaltiges Getränk geben.',
      'Bei Bewusstseinstrübung nichts mehr zu trinken geben, sondern stabile Seitenlage und 112. Der Rettungsdienst gibt Glukose intravenös.',
      'Eine Unterzuckerung kann einen Schlaganfall oder eine Alkoholvergiftung vortäuschen.',
    ],
    lexikon: ['hypoglykaemie', 'avpu', 'sampler', 'stabile-seitenlage'],
  },
};
