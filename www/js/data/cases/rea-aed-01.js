// Testfall: Beobachteter Kreislaufstillstand mit Kammerflimmern.
// Vorlage und Erklärung aller Felder: docs/FALLFORMAT.md
export default {
  id: 'rea-aed-01',
  title: 'Plötzlich zusammengebrochen',
  keyword: 'Person bewusstlos / Reanimation',
  category: 'Herz-Kreislauf',
  difficulty: 1,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '17:42',

  patient: { name: 'Michael S.', age: 61, sex: 'm', weightKg: 92, heightCm: 178 },

  contexts: {
    ersthelfer: {
      location: 'S-Bahnhof in Berlin-Mitte, Bahnsteig',
      text: 'Du wartest auf die S-Bahn. Ein Mann, etwa 60 Jahre alt, greift sich an die Brust und sackt neben dir zusammen. Er liegt auf dem Rücken und bewegt sich nicht. Einige Fahrgäste bleiben stehen. Neben dem Treppenaufgang hängt ein öffentlicher AED.',
      bystanders: true,
      sceneItems: [
        { id: 'aed_public', name: 'Öffentlicher AED', caps: ['aed'], fetchAction: 'fetch_aed', delay: 60, fetchText: 'Eine Passantin läuft los, um den AED vom Treppenaufgang zu holen.', arrivalText: 'Die Passantin kommt mit dem AED zurück.' },
      ],
      requiredAlarms: ['rtw', 'nef'],
      // Längere Anfahrt, damit AED, Schocks und ROSC vor dem Eintreffen möglich sind
      eta: { rtw: 900, nef: 1020, lhf: 840 },
    },
    ssd: {
      location: 'Schule in Berlin-Neukölln, Turnhalle',
      text: 'Das Schulsanitätsdienst-Telefon klingelt: In der Turnhalle ist ein Sportlehrer zusammengebrochen. Ihr seid zu zweit und kommt mit dem Sanitätsrucksack an. Der Lehrer liegt auf dem Hallenboden, eine Klasse steht erschrocken daneben. Der Schul-AED hängt im Foyer der Turnhalle.',
      bystanders: true,
      flags: ['team'],
      sceneItems: [
        { id: 'aed_school', name: 'Schul-AED', caps: ['aed'], fetchAction: 'fetch_aed', delay: 60, fetchText: 'Eine Schülerin rennt los, um den AED aus dem Foyer zu holen.', arrivalText: 'Die Schülerin bringt den AED.' },
      ],
      requiredAlarms: ['rtw', 'nef'],
      // Längere Anfahrt, damit AED, Schocks und ROSC vor dem Eintreffen möglich sind
      eta: { rtw: 900, nef: 1020, lhf: 840 },
    },
    rh: {
      location: 'Halbmarathon, Sanitätsposten Straße des 17. Juni',
      text: 'Ihr seid als Sanitätsdienst beim Halbmarathon eingesetzt. Ein Zuschauer winkt euch hektisch heran: Ein Mann ist hinter der Absperrung zusammengebrochen. Ihr seid zu zweit mit Notfallrucksack und AED sofort vor Ort.',
      bystanders: true,
      flags: ['team'],
      requiredAlarms: ['rtw', 'nef'],
      // Längere Anfahrt, damit AED, Schocks und ROSC vor dem Eintreffen möglich sind
      eta: { rtw: 900, nef: 1020, lhf: 840 },
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'S-Bahnhof in Berlin-Mitte, Bahnsteig',
      text: 'Alarm für euren RTW. Einsatzstichwort: Reanimation. Ein Mann ist auf dem Bahnsteig kollabiert. Laut Leitstelle führen Ersthelfer bereits eine Herzdruckmassage durch, das NEF ist parallel alarmiert. Ihr übernehmt den Patienten nach dem Eintreffen.',
      startMessage: 'Ihr übernehmt von den Ersthelfern. Sie haben die Herzdruckmassage gerade unterbrochen, um euch Platz zu machen.',
      bystanders: false,
      flags: ['team'],
      presetUnits: [{ unit: 'nef', eta: 420 }],
      requiredAlarms: [],
    },
  },

  // In etwa 40 % der Einsätze ist der Rhythmus nach dem ersten Schock vorübergehend nicht schockbar
  randomFlags: [{ flag: 'variant_nonshock', chance: 0.4 }],

  initialState: 'arrest_vf',
  states: {
    arrest_vf: {
      label: 'Kreislaufstillstand',
      arrest: true,
      shockable: true,
      rhythm: 'vf',
      look: 'Reglos, grau-bläuliche Haut, vereinzelte schnappende Atemzüge',
      vitals: { hr: 0, rr: 3, spo2: null, sys: null, dia: null, bz: 118, temp: 36.4, etco2: 17, gcs: 3 },
    },
    arrest_nonshock: {
      label: 'Kreislaufstillstand',
      arrest: true,
      shockable: false,
      rhythm: 'pea',
      findingsLike: 'arrest_vf',
      look: 'Reglos, grau-bläuliche Haut, keine normale Atmung',
      vitals: { hr: 0, rr: 0, spo2: null, sys: null, dia: null, bz: 118, temp: 36.4, etco2: 16, gcs: 3 },
    },
    asystole: {
      label: 'Kreislaufstillstand (Asystolie)',
      arrest: true,
      shockable: false,
      rhythm: 'asystole',
      look: 'Reglos, keine Atmung, Haut fahl und kühl',
      vitals: { hr: 0, rr: 0, spo2: null, sys: null, dia: null, bz: 112, temp: 36.1, etco2: 11, gcs: 3 },
    },
    rosc: {
      label: 'Spontankreislauf',
      arrest: false,
      shockable: false,
      rhythm: 'sinus',
      look: 'Atmet selbstständig, bewegt sich leicht, noch nicht wach',
      vitals: { hr: 98, rr: 14, spo2: 93, sys: 104, dia: 66, bz: 131, temp: 36.3, etco2: 39, gcs: 7 },
    },
  },

  rules: [
    {
      id: 'rosc',
      when: { state: 'arrest_vf', minTag: { shock: 2 }, cprSinceShockGte: 100 },
      then: { goto: 'rosc', message: 'Der Patient bewegt sich, hustet und beginnt normal zu atmen. Ein Spontankreislauf ist zurückgekehrt (ROSC).', tone: 'good' },
    },
    {
      // Variante: nach dem ersten Schock kein schockbarer Rhythmus (keine Meldung, nur der AED zeigt es)
      id: 'nonshock',
      when: { afterAction: 'aed_shock', state: 'arrest_vf', flags: ['variant_nonshock'], maxTag: { shock: 1 } },
      then: { goto: 'arrest_nonshock' },
    },
    {
      // Nach der nächsten Analyse (etwa zwei HLW-Zyklen) flimmert das Herz wieder
      id: 'refib',
      when: { state: 'arrest_nonshock', cprSinceShockGte: 200 },
      then: { goto: 'arrest_vf' },
    },
    {
      id: 'asystole_nonshock',
      when: { state: 'arrest_nonshock', noFlowGte: 300 },
      then: { goto: 'asystole', message: 'Zu lange ohne Herzdruckmassage: Im EKG ist keine elektrische Aktivität mehr zu sehen. Die Überlebenschancen sinken jede Minute.', tone: 'alert' },
    },
    {
      id: 'asystole',
      when: { state: 'arrest_vf', noFlowGte: 300 },
      then: { goto: 'asystole', message: 'Zu lange ohne Herzdruckmassage: Das Herz hat aufgehört zu flimmern. Ohne Durchblutung sinken die Überlebenschancen jede Minute.', tone: 'alert' },
    },
    {
      id: 'vomit',
      when: { state: 'rosc', inStateGte: 90, notFlags: ['pos_recovery', 'airway_secured'] },
      then: { setFlags: ['vomit'], message: 'Der Patient würgt und erbricht. Der Atemweg ist in Gefahr!', tone: 'alert' },
    },
    {
      id: 'adr_early',
      when: { afterAction: 'adrenaline', state: 'arrest_vf', maxTag: { shock: 2 } },
      then: { setFlags: ['adr_early'] },
    },
  ],

  findings: {
    scene_safety: 'Keine Gefahr für dich: kein Verkehr, keine Stromquelle, kein Rauch. Der Patient liegt weit genug von Kanten und Hindernissen entfernt.',
    first_impression: {
      arrest_vf: 'Ein etwa 60-jähriger Mann liegt regungslos auf dem Rücken. Die Gesichtsfarbe ist grau-bläulich. Er macht vereinzelt schnappende Atemzüge.',
      asystole: 'Der Patient liegt regungslos da, er atmet nicht. Die Haut ist fahl.',
      rosc: 'Der Patient atmet selbstständig und bewegt sich leicht, ist aber noch nicht richtig wach.',
    },
    speak: {
      arrest_vf: 'Keine Reaktion auf lautes Ansprechen und Rütteln an den Schultern.',
      asystole: 'Keine Reaktion.',
      rosc: 'Der Patient stöhnt leise, öffnet die Augen aber nicht.',
    },
    pain_stimulus: {
      default: 'Keine Reaktion auf Schmerzreiz.',
      rosc: 'Ungezielte Abwehrbewegung auf Schmerzreiz, die Augen öffnen sich kurz.',
    },
    inspect_mouth: {
      default: 'Mundraum frei, keine Fremdkörper, kein Erbrochenes.',
      'flag:vomit': 'Erbrochenes im Mund-Rachen-Raum! Der Atemweg muss sofort frei gemacht werden.',
    },
    check_breathing: {
      arrest_vf: 'Keine normale Atmung: nur vereinzelte, schnappende Atemzüge (Schnappatmung). Das ist ein Zeichen für einen Kreislaufstillstand.',
      asystole: 'Keine Atmung.',
      rosc: 'Normale, regelmäßige Atmung, etwa 14 Atemzüge pro Minute.',
      'flag:vomit': 'Gurgelndes Atemgeräusch, die Atmung ist durch Erbrochenes behindert.',
    },
    inspect_chest: 'Brustkorb symmetrisch, keine Verletzungen, keine Prellmarken.',
    auscultate: {
      default: 'Ohne eigene Atmung keine Atemgeräusche hörbar.',
      rosc: 'Beidseits normales Atemgeräusch, keine Rasselgeräusche.',
    },
    skin: {
      default: 'Grau-bläulich, kühl.',
      rosc: 'Blass, warm, leicht verschwitzt.',
    },
    cap_refill: {
      default: 'Keine Rekapillarisierung messbar.',
      rosc: 'Rekapillarisierungszeit etwa 2 Sekunden.',
    },
    x_check: 'Keine lebensbedrohliche Blutung. Kleine Schürfwunde an der Stirn vom Sturz.',
    avpu: {
      default: 'U – Keine Reaktion (unresponsive).',
      rosc: 'P – Reaktion nur auf Schmerzreiz (pain).',
    },
    pupils: {
      default: 'Beidseits mittelweit, träge Lichtreaktion.',
      rosc: 'Gleich groß, prompte Lichtreaktion beidseits.',
    },
    befast: 'Nicht durchführbar, der Patient ist nicht ansprechbar.',
    orientation: 'Nicht durchführbar, der Patient ist nicht ansprechbar.',
    opqrst: 'Nicht erhebbar, der Patient ist nicht ansprechbar.',
    bodycheck: 'Keine weiteren Verletzungen. Schürfwunde an der Stirn. In der Jackentasche eine Packung Ramipril (Blutdruckmedikament).',
    sampler: 'Umstehende berichten: Er hat sich an die Brust gefasst, kurz gestöhnt und ist dann umgefallen. Vorher wirkte er gesund. Vorerkrankungen, Allergien und Medikamente unbekannt.',
    ecg12: {
      default: 'Unter laufender Reanimation nicht sinnvoll. Das 12-Kanal-EKG wird nach Rückkehr des Spontankreislaufs geschrieben.',
      rosc: 'Sinusrhythmus 98/min. ST-Hebungen in II, III und aVF mit Senkungen in I und aVL: Verdacht auf Hinterwandinfarkt (STEMI). Anmeldung im Herzkatheterlabor nötig.',
    },
    reassure: 'Du sprichst ruhig mit dem Patienten und den Umstehenden.',
    call_bystanders: 'Du sprichst zwei Personen direkt an: „Sie im blauen Mantel, holen Sie den AED! Sie dort, helfen Sie mir!“ Beide reagieren sofort.',
    glucose: 'Glukose ist hier nicht angezeigt: Der Blutzucker ist normal.',
  },

  diagnosis: {
    correct: ['arrest_vf'],
    options: [
      { id: 'arrest_vf', label: 'Herz-Kreislauf-Stillstand mit Kammerflimmern' },
      { id: 'syncope', label: 'Synkope (kurze Ohnmacht)' },
      { id: 'hypo', label: 'Unterzuckerung (Hypoglykämie)' },
      { id: 'stroke', label: 'Schlaganfall' },
      { id: 'seizure', label: 'Krampfanfall' },
      { id: 'intox', label: 'Vergiftung' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz und Einsatzstelle beachtet', points: 10, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'Bewusstsein geprüft', points: 10, check: { type: 'done', actions: ['speak', 'pain_stimulus', 'avpu'], within: 45 } },
    { label: 'Atemweg frei gemacht', points: 10, check: { type: 'done', actions: ['head_tilt', 'jaw_thrust'], inState: 'arrest_vf' } },
    { label: 'Atmung geprüft und Kreislaufstillstand erkannt', points: 10, check: { type: 'done', actions: ['check_breathing'], within: 60 } },
    { label: 'Rettungsdienst und Notarzt früh alarmiert', points: 20, check: { type: 'alarmed', within: 120 }, explain: 'Bei Bewusstlosigkeit ohne normale Atmung: 112 anrufen, RTW und NEF.' },
    { label: 'Herzdruckmassage innerhalb von 2 Minuten begonnen', points: 20, check: { type: 'tag', tag: 'cpr', within: 120 } },
    { label: 'Wenig Unterbrechung der Herzdruckmassage', points: 15, check: { type: 'noFlow', full: 90, half: 150 }, explain: 'Jede Sekunde ohne Herzdruckmassage verschlechtert die Prognose.' },
    { label: 'AED/Defibrillator angeschlossen', points: 15, check: { type: 'done', actions: ['aed_attach'] } },
    { label: 'Schock abgegeben', points: 15, check: { type: 'tag', tag: 'shock', min: 1 } },
    { label: 'Nach „Kein Schock empfohlen“ sofort weiter Herzdruckmassage', points: 10, check: { type: 'rule', rules: ['refib'], ifReached: 'arrest_nonshock' }, explain: 'Empfiehlt der AED keinen Schock, sofort mit der Herzdruckmassage weitermachen.' },
    { label: 'Beatmung durchgeführt', points: 5, check: { type: 'tag', tag: 'ventilation', min: 1 } },
    { label: 'Spontankreislauf erreicht (ROSC)', points: 20, check: { type: 'reached', state: 'rosc' } },
    { label: 'Atmung nach ROSC kontrolliert', points: 5, check: { type: 'done', actions: ['check_breathing', 'count_rr', 'spo2', 'etco2'], inState: 'rosc' } },
    { label: 'Atemweg nach ROSC gesichert (Seitenlage)', points: 10, maxRank: 3, check: { type: 'done', actions: ['recovery'], inState: 'rosc' } },
    { label: 'Atemweg gesichert (Larynxtubus oder Seitenlage)', points: 10, minRank: 4, check: { type: 'done', actions: ['sga', 'recovery'] } },
    { label: 'Wärmeerhalt', points: 5, check: { type: 'done', actions: ['warmth'] } },
    { label: 'Sauerstoffgabe nach ROSC', points: 5, minRank: 3, check: { type: 'done', actions: ['oxygen'], inState: 'rosc' } },
    { label: 'EKG-Monitor angeschlossen', points: 10, minRank: 4, check: { type: 'done', actions: ['ecg_monitor'] } },
    { label: 'Kapnografie angeschlossen', points: 5, minRank: 4, check: { type: 'done', actions: ['etco2'] } },
    { label: '12-Kanal-EKG nach ROSC', points: 10, minRank: 4, check: { type: 'done', actions: ['ecg12'], inState: 'rosc' }, explain: 'Nach ROSC zeigt das 12-Kanal-EKG oft die Ursache, hier einen Hinterwandinfarkt.' },
    { label: 'Gefäßzugang gelegt', points: 5, minRank: 5, check: { type: 'done', actions: ['iv', 'io'] } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
    { label: 'Lagerung mit erhöhtem Oberkörper oder Beinen während der Reanimation', points: -10, check: { type: 'done', actions: ['upper_body', 'shock_pos'], inState: ['arrest_vf', 'arrest_nonshock', 'asystole'] } },
    { label: 'Herzdruckmassage trotz Spontankreislauf fortgesetzt', points: -5, check: { type: 'done', actions: ['cpr_cycle', 'cpr_only', 'cpr_bvm'], inState: 'rosc' } },
    { label: 'Adrenalin vor dem dritten Schock gegeben', points: -5, minRank: 5, check: { type: 'flag', flag: 'adr_early' }, explain: 'Bei schockbarem Rhythmus wird Adrenalin erst nach dem 3. Schock gegeben.' },
    { label: 'Nicht benötigte Einsatzmittel alarmiert', points: -5, check: { type: 'unneededAlarm', units: ['stemo', 'rth', 'ktw'] } },
  ],

  debrief: {
    summary: 'Der Patient hatte einen plötzlichen Herz-Kreislauf-Stillstand mit Kammerflimmern, ausgelöst durch einen Hinterwandinfarkt. Die schnappenden Atemzüge am Anfang sind keine normale Atmung, sondern ein typisches Zeichen des Kreislaufstillstands.',
    points: [
      'Prüfen, rufen, drücken: Bewusstsein und Atmung prüfen, 112 anrufen, sofort mit der Herzdruckmassage beginnen.',
      'Den AED so früh wie möglich holen lassen und anschließen. Jede Minute ohne Defibrillation senkt die Überlebenschance deutlich.',
      'Unterbrechungen der Herzdruckmassage kurz halten. Nur zur Analyse und zum Schock die Hände vom Patienten nehmen.',
      'Nach ROSC: Atemweg sichern, Atmung kontrollieren, Wärmeerhalt. Im Rettungsdienst zusätzlich 12-Kanal-EKG, Sauerstoff nach Zielwert und Transport in ein Krankenhaus mit Herzkatheterlabor.',
      'In Berlin alarmiert die Leitstelle über die App KatRetter zusätzlich registrierte Ersthelfer in der Nähe.',
    ],
    lexikon: ['reanimation', 'aed', 'kreislaufstillstand', 'stabile-seitenlage', 'notruf'],
  },
};
