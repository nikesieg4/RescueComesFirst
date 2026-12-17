// Lexikon. Inhalte orientieren sich an den ERC-Leitlinien und gängiger Rettungsdienstpraxis.
// Ein Lernspiel ersetzt keine Ausbildung.
// body: Absätze; Strings mit "- " am Anfang werden als Liste dargestellt.
export const LEX_CATEGORIES = ['Grundlagen', 'Untersuchung', 'Maßnahmen', 'Krankheitsbilder', 'Material und Geräte', 'Einsatzmittel in Berlin'];

export const LEXIKON = [
  // Grundlagen
  {
    id: 'rettungskette', cat: 'Grundlagen', title: 'Rettungskette',
    summary: 'Die Glieder der Versorgung vom Notfallort bis in die Klinik.',
    body: [
      'Die Rettungskette beschreibt, wie Laien und Profis zusammenarbeiten. Jedes Glied ist wichtig, das schwächste bestimmt das Ergebnis.',
      '- Sofortmaßnahmen: Absichern, Eigenschutz, lebensrettende Maßnahmen',
      '- Notruf 112',
      '- Erste Hilfe bis zum Eintreffen des Rettungsdienstes',
      '- Rettungsdienst: Versorgung und Transport',
      '- Krankenhaus',
    ],
  },
  {
    id: 'notruf', cat: 'Grundlagen', title: 'Notruf 112',
    summary: 'Europaweite Notrufnummer für Rettungsdienst und Feuerwehr.',
    body: [
      'In Berlin nimmt die Leitstelle der Berliner Feuerwehr alle Notrufe 112 entgegen. Die Polizei erreicht man über 110.',
      'Die Leitstelle stellt gezielt Fragen. Wichtig ist vor allem der Einsatzort. Ruhig bleiben und nicht auflegen, bis die Leitstelle das Gespräch beendet.',
      '- Wo ist der Notfall? (Adresse, Stockwerk, Besonderheiten)',
      '- Was ist passiert?',
      '- Wie viele Betroffene?',
      '- Welche Verletzungen oder Beschwerden?',
      '- Warten auf Rückfragen',
      'Bei einem Kreislaufstillstand leitet die Leitstelle zur Herzdruckmassage am Telefon an. Handy auf Lautsprecher stellen und weiterdrücken.',
    ],
  },
  {
    id: 'eigenschutz', cat: 'Grundlagen', title: 'Eigenschutz',
    summary: 'Wer selbst verletzt wird, kann niemandem mehr helfen.',
    body: [
      'Vor jeder Hilfe prüfen: Gibt es Gefahren durch Verkehr, Strom, Feuer, Rauch, Gas, Einsturz oder Gewalt? Unfallstellen absichern, Warnweste tragen, bei Bahnanlagen nie ins Gleis.',
      'Infektionsschutz: Einmalhandschuhe tragen, bei der Beatmung wenn möglich eine Beatmungshilfe nutzen.',
    ],
  },
  {
    id: 'xabcde', cat: 'Grundlagen', title: 'xABCDE-Schema',
    summary: 'Strukturierte Untersuchung nach Dringlichkeit.',
    body: [
      'Das Schema sortiert Probleme danach, was am schnellsten tötet. Ein gefundenes Problem wird sofort behandelt, bevor man weitergeht.',
      '- x: eXsanguination, lebensbedrohliche Blutung stoppen',
      '- A: Airway, Atemweg frei machen und freihalten',
      '- B: Breathing, Atmung beurteilen, Sauerstoff, Beatmung',
      '- C: Circulation, Kreislauf, Puls, Haut, Blutdruck, EKG',
      '- D: Disability, Bewusstsein, Pupillen, Blutzucker, neurologische Ausfälle',
      '- E: Exposure/Environment, Entkleiden, Bodycheck, Wärmeerhalt, Anamnese',
    ],
  },
  {
    id: 'sampler', cat: 'Grundlagen', title: 'SAMPLER-Anamnese',
    summary: 'Merkhilfe für die Befragung von Patient und Angehörigen.',
    body: [
      '- S: Symptome',
      '- A: Allergien',
      '- M: Medikamente',
      '- P: Patientengeschichte, Vorerkrankungen',
      '- L: Letzte Mahlzeit, letzter Stuhlgang, letzte Periode',
      '- E: Ereignis, was ist passiert?',
      '- R: Risikofaktoren',
    ],
  },
  {
    id: 'opqrst', cat: 'Grundlagen', title: 'OPQRST-Schmerzanamnese',
    summary: 'Strukturierte Fragen zu Schmerzen.',
    body: [
      '- O: Onset, Beginn (plötzlich oder schleichend)',
      '- P: Provocation, was verstärkt oder lindert?',
      '- Q: Quality, Art des Schmerzes (stechend, drückend, brennend)',
      '- R: Radiation, Ausstrahlung',
      '- S: Severity, Stärke auf einer Skala von 0 bis 10',
      '- T: Time, Dauer und Verlauf',
    ],
  },
  {
    id: 'vitalwerte', cat: 'Grundlagen', title: 'Vitalparameter (Erwachsene)',
    summary: 'Normwerte als Orientierung.',
    body: [
      '- Herzfrequenz: 60 bis 100 pro Minute',
      '- Atemfrequenz: 12 bis 20 pro Minute',
      '- Sauerstoffsättigung (SpO2): 94 bis 98 %',
      '- Blutdruck: systolisch etwa 100 bis 140 mmHg, diastolisch 60 bis 90 mmHg',
      '- Blutzucker: etwa 70 bis 140 mg/dl (3,9 bis 7,8 mmol/l), unter 60 mg/dl (3,3 mmol/l) Hypoglykämie',
      '- Körpertemperatur: 36,5 bis 37,5 °C',
      '- etCO2: 35 bis 45 mmHg (4,7 bis 6,0 kPa)',
      '- GCS: 15 Punkte',
      '- Rekapillarisierungszeit: unter 2 Sekunden',
      'Kinder haben deutlich andere Normwerte, je jünger, desto höher Herz- und Atemfrequenz.',
    ],
  },
  {
    id: 'uebergabe', cat: 'Grundlagen', title: 'Übergabe',
    summary: 'Strukturierte Informationsweitergabe an das nächste Team.',
    body: [
      'Eine gute Übergabe ist kurz, vollständig und strukturiert. Im Rettungsdienst verbreitet ist das SINNHAFT-Schema, für Ersthelfer genügt eine einfache Reihenfolge.',
      '- Wer ist der Patient (Alter, Geschlecht)?',
      '- Was ist passiert und wann?',
      '- Was wurde festgestellt (xABCDE)?',
      '- Was wurde getan und wie hat der Patient reagiert?',
      '- Was ist noch offen?',
    ],
  },

  // Untersuchung
  {
    id: 'avpu', cat: 'Untersuchung', title: 'AVPU-Schema',
    summary: 'Schnelle Einschätzung der Bewusstseinslage.',
    body: [
      '- A: Alert, wach',
      '- V: Voice, reagiert auf Ansprache',
      '- P: Pain, reagiert nur auf Schmerzreiz',
      '- U: Unresponsive, keine Reaktion',
      'Ab P ist der Atemweg gefährdet. Bei U: Atmung prüfen.',
    ],
  },
  {
    id: 'gcs', cat: 'Untersuchung', title: 'Glasgow Coma Scale (GCS)',
    summary: 'Punkteskala von 3 bis 15 zur Bewusstseinslage.',
    body: [
      'Bewertet werden drei Bereiche, die Punkte werden addiert.',
      '- Augen öffnen: 1 bis 4 Punkte',
      '- Verbale Antwort: 1 bis 5 Punkte',
      '- Motorische Reaktion: 1 bis 6 Punkte',
      '15 Punkte sind normal. Bei 8 Punkten oder weniger sind die Schutzreflexe meist so eingeschränkt, dass der Atemweg gefährdet ist.',
    ],
  },
  {
    id: 'befast', cat: 'Untersuchung', title: 'BE-FAST-Test',
    summary: 'Schnelltest bei Verdacht auf Schlaganfall.',
    body: [
      '- B: Balance, plötzlicher Schwindel oder Gangunsicherheit',
      '- E: Eyes, Sehstörung',
      '- F: Face, hängender Mundwinkel beim Lächeln',
      '- A: Arms, ein Arm sinkt beim Vorhalten ab',
      '- S: Speech, verwaschene oder gestörte Sprache',
      '- T: Time, Zeitpunkt des Symptombeginns merken und sofort 112',
    ],
  },
  {
    id: 'rekap', cat: 'Untersuchung', title: 'Rekapillarisierungszeit',
    summary: 'Einfacher Test für die Durchblutung.',
    body: [
      'Fingernagel oder Haut über dem Brustbein für 5 Sekunden drücken und loslassen. Die Farbe sollte in unter 2 Sekunden zurückkehren.',
      'Eine verlängerte Zeit weist auf eine schlechte Durchblutung hin, z. B. bei Schock. Kälte verfälscht das Ergebnis.',
    ],
  },
  {
    id: 'pupillen', cat: 'Untersuchung', title: 'Pupillenkontrolle',
    summary: 'Größe, Seitengleichheit und Lichtreaktion.',
    body: [
      'Beurteilt werden Größe (eng, mittelweit, weit), Seitengleichheit (isokor oder anisokor) und die Reaktion auf Licht.',
      'Ungleich weite Pupillen bei Bewusstseinsstörung können auf eine Hirnschädigung hinweisen. Stecknadelkopfgroße Pupillen sind typisch für Opioide.',
    ],
  },
  {
    id: 'bodycheck', cat: 'Untersuchung', title: 'Bodycheck',
    summary: 'Systematische Untersuchung von Kopf bis Fuß.',
    body: [
      'Von Kopf über Hals, Brustkorb, Bauch, Becken bis zu Armen und Beinen wird abgetastet und angeschaut. Gesucht werden Verletzungen, Schmerzen, Fehlstellungen, Blutungen und Hinweise wie Medikamente oder Notfallausweise.',
      'Danach den Patienten wieder zudecken, um Auskühlung zu vermeiden.',
    ],
  },

  // Maßnahmen
  {
    id: 'reanimation', cat: 'Maßnahmen', title: 'Herz-Lungen-Wiederbelebung (Erwachsene)',
    summary: 'Prüfen, rufen, drücken.',
    body: [
      'Ist ein Mensch bewusstlos und atmet nicht normal, liegt ein Kreislaufstillstand vor. Schnappatmung ist keine normale Atmung.',
      '- Bewusstsein prüfen: laut ansprechen, an den Schultern rütteln',
      '- Atemweg frei machen: Kopf überstrecken, Kinn anheben',
      '- Atmung prüfen: höchstens 10 Sekunden sehen, hören, fühlen',
      '- Notruf 112, AED holen lassen',
      '- 30 Herzdruckmassagen: Mitte des Brustkorbs, 5 bis 6 cm tief, 100 bis 120 pro Minute, vollständig entlasten',
      '- 2 Beatmungen, falls trainiert und bereit, sonst durchgehend drücken',
      '- Weitermachen, bis der Patient normal atmet, sich bewegt oder Profis übernehmen',
      'Helfer sollten sich alle 2 Minuten bei der Herzdruckmassage abwechseln, weil die Qualität schnell nachlässt.',
    ],
  },
  {
    id: 'aed', cat: 'Maßnahmen', title: 'AED (Automatisierter externer Defibrillator)',
    summary: 'Gerät, das Kammerflimmern erkennt und per Stromstoß beenden kann.',
    body: [
      'Ein AED führt mit Sprachanweisungen durch die Anwendung und gibt nur dann einen Schock frei, wenn ein schockbarer Rhythmus vorliegt. Man kann damit nichts falsch machen.',
      '- AED einschalten und den Anweisungen folgen',
      '- Oberkörper frei machen, Elektroden rechts unter dem Schlüsselbein und links seitlich unterhalb der Achsel aufkleben',
      '- Während der Analyse den Patienten nicht berühren',
      '- Bei Schockempfehlung: alle weg vom Patienten, Schock auslösen',
      '- Danach sofort ohne Pause mit der Herzdruckmassage weitermachen',
      'Die Herzdruckmassage nur für das Aufkleben, die Analyse und den Schock so kurz wie möglich unterbrechen.',
    ],
  },
  {
    id: 'stabile-seitenlage', cat: 'Maßnahmen', title: 'Stabile Seitenlage',
    summary: 'Lagerung für Bewusstlose mit normaler Atmung.',
    body: [
      'Die stabile Seitenlage hält den Atemweg frei, weil Erbrochenes oder Speichel aus dem Mund abfließen kann.',
      '- Nahen Arm angewinkelt nach oben legen',
      '- Fernen Arm über die Brust, Handrücken an die Wange',
      '- Fernes Bein beugen und den Patienten zu sich herüberziehen',
      '- Kopf überstrecken, Mund ist tiefster Punkt',
      '- Atmung regelmäßig kontrollieren, zudecken',
      'Atmet der Patient nicht mehr normal: zurück auf den Rücken drehen und mit der Wiederbelebung beginnen.',
    ],
  },
  {
    id: 'atemweg', cat: 'Maßnahmen', title: 'Atemweg frei machen',
    summary: 'Überstrecken, Esmarch-Handgriff und Hilfsmittel.',
    body: [
      'Beim Bewusstlosen fällt die Zunge zurück und verlegt den Atemweg. Überstrecken des Kopfes und Anheben des Kinns hebt die Zunge an.',
      'Der Esmarch-Handgriff (Vorschieben des Unterkiefers) ist eine Alternative, z. B. bei Verdacht auf Verletzung der Halswirbelsäule.',
      'Hilfsmittel im Rettungsdienst: Absaugung, Guedeltubus, Wendltubus, Larynxtubus oder Larynxmaske. Die endotracheale Intubation ist Notarzt oder speziell geschultem Personal vorbehalten.',
    ],
  },
  {
    id: 'beutel-masken-beatmung', cat: 'Maßnahmen', title: 'Beutel-Masken-Beatmung',
    summary: 'Beatmung mit Beatmungsbeutel und Maske.',
    body: [
      'Die Maske wird mit dem C-Griff dicht aufgesetzt, besser noch mit zwei Helfern (doppelter C-Griff). Jede Beatmung dauert etwa 1 Sekunde, der Brustkorb soll sich sichtbar heben.',
      'Mit angeschlossenem Sauerstoff und Reservoir wird eine hohe Sauerstoffkonzentration erreicht. Zu kräftiges Beatmen bläst Luft in den Magen.',
    ],
  },
  {
    id: 'blutstillung', cat: 'Maßnahmen', title: 'Blutstillung, Druckverband und Tourniquet',
    summary: 'Lebensbedrohliche Blutungen haben Vorrang vor allem anderen.',
    body: [
      '- Direkter Druck auf die Wunde, mit Handschuhen und Kompresse',
      '- Druckverband: Wundauflage, Druckpolster, festes Umwickeln',
      '- Tourniquet bei nicht stillbarer Blutung an Arm oder Bein: 5 bis 7 cm oberhalb der Wunde, so fest, bis die Blutung steht, Uhrzeit notieren',
      '- Bei Blutungen am Rumpf: Wunde austamponieren und abdrücken',
      'Ein Tourniquet wird nicht vom Ersthelfer wieder gelöst.',
    ],
  },
  {
    id: 'sauerstoff', cat: 'Maßnahmen', title: 'Sauerstoffgabe',
    summary: 'Gezielt nach Sauerstoffsättigung.',
    body: [
      'Sauerstoff wird nach Zielwert gegeben: Bei den meisten Patienten wird eine SpO2 von 94 bis 98 % angestrebt, bei Patienten mit chronischer Lungenerkrankung (COPD) 88 bis 92 %.',
      'Bei Kreislaufstillstand, schwerem Trauma, Schock oder Kohlenmonoxidvergiftung wird zunächst hochdosiert Sauerstoff gegeben.',
    ],
  },
  {
    id: 'lagerung', cat: 'Maßnahmen', title: 'Lagerungsarten',
    summary: 'Die richtige Lagerung je nach Notfall.',
    body: [
      '- Flach auf harter Unterlage: Wiederbelebung',
      '- Stabile Seitenlage: Bewusstlos mit normaler Atmung',
      '- Oberkörper erhöht: Atemnot, Herzbeschwerden, Schädel-Hirn-Trauma',
      '- Beine hochlagern: Volumenmangel, Kreislaufkollaps (nicht bei Atemnot, Herzproblemen oder Verletzungen von Becken oder Beinen)',
      '- Bauchdeckenentlastung mit Knierolle: Bauchschmerzen und Bauchverletzungen',
      '- Lagerung nach Wunsch: Wache Patienten nehmen oft selbst die beste Position ein',
    ],
  },
  {
    id: 'waermeerhalt', cat: 'Maßnahmen', title: 'Wärmeerhalt',
    summary: 'Auskühlung verschlechtert fast jeden Notfall.',
    body: [
      'Patienten kühlen schnell aus, besonders auf kaltem Boden, nach Entkleiden und bei Blutverlust. Zudecken, Unterlage schaffen, Wind und Nässe vermeiden.',
      'Rettungsdecke: Die Wirkung hängt vor allem vom Windschutz ab, die Farbe der Seite ist zweitrangig.',
    ],
  },

  // Krankheitsbilder
  {
    id: 'kreislaufstillstand', cat: 'Krankheitsbilder', title: 'Kreislaufstillstand und Kammerflimmern',
    summary: 'Das Herz pumpt kein Blut mehr. Ohne Hilfe stirbt der Mensch in Minuten.',
    body: [
      'Häufigste Ursache bei Erwachsenen ist ein Herzinfarkt mit Kammerflimmern. Das Herz zuckt dabei chaotisch, ohne zu pumpen. Nach wenigen Minuten ohne Durchblutung wird das Gehirn geschädigt.',
      'Kammerflimmern und pulslose ventrikuläre Tachykardie sind schockbare Rhythmen, hier hilft der Defibrillator. Asystolie und pulslose elektrische Aktivität sind nicht schockbar, hier helfen Herzdruckmassage, Adrenalin und die Behandlung der Ursache.',
      'Zeichen: keine Reaktion, keine normale Atmung, oft Schnappatmung, grau-bläuliche Haut.',
    ],
  },
  {
    id: 'acs', cat: 'Krankheitsbilder', title: 'Akutes Koronarsyndrom (Herzinfarkt)',
    summary: 'Verschluss eines Herzkranzgefäßes.',
    body: [
      'Typisch sind drückende Brustschmerzen über 20 Minuten mit Ausstrahlung in Arm, Kiefer oder Oberbauch, Atemnot, Übelkeit, kalter Schweiß und Angst. Frauen, ältere Menschen und Diabetiker haben oft untypische Beschwerden.',
      '- 112 anrufen, Oberkörper hochlagern, beruhigen, enge Kleidung öffnen',
      '- Rettungsdienst: 12-Kanal-EKG, bei ST-Hebungsinfarkt (STEMI) Voranmeldung im Herzkatheterlabor',
      '- Medikamente wie ASS und Heparin nach Vorgabe',
    ],
  },
  {
    id: 'schlaganfall', cat: 'Krankheitsbilder', title: 'Schlaganfall',
    summary: 'Durchblutungsstörung oder Blutung im Gehirn. Time is brain.',
    body: [
      'Plötzliche Lähmung oder Taubheit einer Körperseite, hängender Mundwinkel, Sprach- oder Sehstörung, Schwindel. Mit dem BE-FAST-Test erkennen.',
      'Wichtig ist der genaue Zeitpunkt des Symptombeginns. In Berlin kann ein STEMO (Stroke-Einsatz-Mobil) mit Computertomograf schon vor Ort die Diagnose stellen und eine Lyse beginnen.',
      'Blutzucker messen: Eine Unterzuckerung kann einen Schlaganfall vortäuschen.',
    ],
  },
  {
    id: 'hypoglykaemie', cat: 'Krankheitsbilder', title: 'Hypoglykämie (Unterzuckerung)',
    summary: 'Zu niedriger Blutzucker, meist bei Diabetikern.',
    body: [
      'Zeichen sind Schwitzen, Zittern, Heißhunger, Unruhe, Verwirrtheit bis zur Bewusstlosigkeit oder zum Krampfanfall.',
      '- Wach und schluckfähig: Traubenzucker oder zuckerhaltiges Getränk',
      '- Bewusstseinsgetrübt: nichts zu trinken geben, 112, stabile Seitenlage',
      '- Rettungsdienst: Blutzucker messen, Glukose intravenös',
    ],
  },
  {
    id: 'asthma', cat: 'Krankheitsbilder', title: 'Asthmaanfall',
    summary: 'Verengung der Atemwege mit Atemnot.',
    body: [
      'Typisch sind Atemnot mit verlängerter Ausatmung, pfeifende Geräusche, Einsatz der Atemhilfsmuskulatur und Sprechen nur in kurzen Sätzen.',
      '- Oberkörper hoch, Arme abstützen (Kutschersitz), Lippenbremse',
      '- Eigenes Notfallspray des Patienten anwenden lassen',
      '- Rettungsdienst: Sauerstoff nach Zielwert, vernebelte Medikamente',
      'Ein stilles Atemgeräusch und Erschöpfung sind Alarmzeichen.',
    ],
  },
  {
    id: 'anaphylaxie', cat: 'Krankheitsbilder', title: 'Anaphylaxie',
    summary: 'Schwere allergische Reaktion.',
    body: [
      'Nach Kontakt mit einem Auslöser (Insektenstich, Nahrungsmittel, Medikament) treten Hautausschlag, Schwellungen, Atemnot, Kreislaufprobleme und Bauchbeschwerden auf.',
      '- Auslöser entfernen, 112',
      '- Eigenen Adrenalin-Autoinjektor des Patienten in den Oberschenkel anwenden (lassen)',
      '- Rettungsdienst: Adrenalin intramuskulär, Sauerstoff, Volumen, weitere Medikamente',
    ],
  },
  {
    id: 'schock', cat: 'Krankheitsbilder', title: 'Schock',
    summary: 'Kreislaufversagen mit Sauerstoffmangel der Organe.',
    body: [
      'Ursachen sind Blutverlust, Flüssigkeitsmangel, Herzversagen, Allergien oder Infektionen (Sepsis). Zeichen: schneller, schwacher Puls, blasse, kalte, feuchte Haut, Unruhe, später Bewusstseinsstörung und niedriger Blutdruck.',
      '- Ursache behandeln, z. B. Blutung stoppen',
      '- Wärmeerhalt, beruhigen, 112',
      '- Bei Volumenmangel Beine hochlagern',
    ],
  },
  {
    id: 'krampfanfall', cat: 'Krankheitsbilder', title: 'Krampfanfall',
    summary: 'Unkontrollierte elektrische Entladung im Gehirn.',
    body: [
      'Während des Anfalls den Patienten vor Verletzungen schützen und nicht festhalten. Nichts in den Mund stecken. Dauer des Anfalls merken.',
      'Nach dem Anfall: Atmung prüfen, stabile Seitenlage, betreuen. Bei einem Anfall über 5 Minuten oder mehreren Anfällen hintereinander 112 anrufen.',
      'Rettungsdienst: Blutzucker messen, bei anhaltendem Anfall Medikamente nach Vorgabe.',
    ],
  },

  // Material und Geräte
  {
    id: 'verbandkasten', cat: 'Material und Geräte', title: 'Verbandkasten und IFAK',
    summary: 'Ausrüstung für die Erste Hilfe.',
    body: [
      'Der Kfz-Verbandkasten nach DIN 13164 und der Betriebsverbandkasten nach DIN 13157 enthalten Verbandmaterial, Einmalhandschuhe, Rettungsdecke, Dreiecktücher und eine Schere.',
      'Ein IFAK (Individual First Aid Kit) stammt aus dem taktischen Bereich und enthält vor allem Material gegen starke Blutungen, z. B. Tourniquet, Notfallverband und Hämostyptikum.',
    ],
  },
  {
    id: 'notfallrucksack', cat: 'Material und Geräte', title: 'Notfallrucksack',
    summary: 'Die mobile Ausrüstung des Rettungsdienstes.',
    body: [
      'Der Notfallrucksack ist meist nach xABCDE sortiert: Material für Blutstillung, Atemweg (Absaugung, Guedel- und Wendltuben, Larynxtubus), Beatmung (Beatmungsbeutel, Masken), Sauerstoff, Diagnostik (Blutdruck, Blutzucker, Pupillenleuchte, Stethoskop) und Zugangsmaterial.',
    ],
  },
  {
    id: 'ekg-defi', cat: 'Material und Geräte', title: 'EKG-/Defibrillator-Monitor',
    summary: 'Überwachung und Therapie in einem Gerät.',
    body: [
      'Im Rettungsdienst vereint ein Gerät EKG (3- und 12-Kanal), Defibrillator, Pulsoxymetrie, nichtinvasive Blutdruckmessung und Kapnografie.',
      'Das 12-Kanal-EKG zeigt z. B. ST-Hebungen beim Herzinfarkt. Rettungssanitäter nutzen den Defibrillator im AED-Modus, Notfallsanitäter und Notärzte auch manuell.',
    ],
  },
  {
    id: 'pulsoxymetrie', cat: 'Material und Geräte', title: 'Pulsoxymetrie',
    summary: 'Messung der Sauerstoffsättigung am Finger.',
    body: [
      'Der Clip misst mit Licht, wie viel Prozent des Hämoglobins mit Sauerstoff beladen sind, und zeigt die Pulsfrequenz an.',
      'Kalte Finger, Nagellack, Bewegung und Schock verfälschen die Messung. Bei Kohlenmonoxidvergiftung zeigt das Gerät falsch hohe Werte.',
    ],
  },
  {
    id: 'kapnografie', cat: 'Material und Geräte', title: 'Kapnografie (etCO2)',
    summary: 'Messung des ausgeatmeten Kohlendioxids.',
    body: [
      'Die Kapnografie zeigt, ob ein Atemweg richtig liegt, wie gut beatmet wird und wie effektiv die Herzdruckmassage ist.',
      'Ein plötzlicher deutlicher Anstieg des etCO2 während der Reanimation kann ein Hinweis auf die Rückkehr des Spontankreislaufs sein.',
    ],
  },

  // Einsatzmittel in Berlin
  {
    id: 'leitstelle', cat: 'Einsatzmittel in Berlin', title: 'Leitstelle der Berliner Feuerwehr',
    summary: 'Nimmt alle Notrufe 112 in Berlin an und alarmiert die Einsatzmittel.',
    body: [
      'Die Leitstelle disponiert Rettungsdienst und Feuerwehr in ganz Berlin. Sie wählt anhand der Meldung die passenden Einsatzmittel aus, z. B. RTW und NEF bei einer Reanimation.',
      'Der Rettungsdienst in Berlin wird von der Berliner Feuerwehr und beauftragten Hilfsorganisationen getragen.',
    ],
  },
  {
    id: 'rtw', cat: 'Einsatzmittel in Berlin', title: 'RTW (Rettungswagen)',
    summary: 'Das wichtigste Fahrzeug der Notfallrettung.',
    body: [
      'Besetzt mit mindestens einem Notfallsanitäter und einem Rettungssanitäter. Ausgestattet für Untersuchung, Überwachung, Behandlung und Transport von Notfallpatienten, mit Trage, EKG-/Defibrillator-Monitor, Beatmungsgerät und Medikamenten.',
    ],
  },
  {
    id: 'nef', cat: 'Einsatzmittel in Berlin', title: 'NEF (Notarzteinsatzfahrzeug)',
    summary: 'Bringt den Notarzt schnell zum Einsatzort.',
    body: [
      'Das NEF fährt zusammen mit einem RTW zum Einsatz (Rendezvous-System). Besetzt mit Notärztin oder Notarzt und einem Notfallsanitäter. Alarmiert wird es bei lebensbedrohlichen Notfällen wie Kreislaufstillstand, schwerer Atemnot oder Bewusstlosigkeit.',
    ],
  },
  {
    id: 'stemo', cat: 'Einsatzmittel in Berlin', title: 'STEMO (Stroke-Einsatz-Mobil)',
    summary: 'Berliner Spezialfahrzeug für Schlaganfälle.',
    body: [
      'Das STEMO hat einen Computertomografen und ein Labor an Bord. Ein Team mit Neurologin oder Neurologe kann damit schon am Einsatzort eine Hirnblutung ausschließen und eine Thrombolyse beginnen. Alarmiert wird es bei Verdacht auf einen frischen Schlaganfall.',
    ],
  },
  {
    id: 'ktw', cat: 'Einsatzmittel in Berlin', title: 'KTW (Krankentransportwagen)',
    summary: 'Für Patienten, die keinen Notfall haben, aber fachlich betreut werden müssen.',
    body: [
      'Besetzt meist mit Rettungssanitäter und Rettungshelfer. Für Notfälle mit Lebensgefahr ist der KTW nicht vorgesehen.',
    ],
  },
  {
    id: 'rth', cat: 'Einsatzmittel in Berlin', title: 'RTH Christoph 31',
    summary: 'Rettungshubschrauber in Berlin.',
    body: [
      'Christoph 31 ist am Campus Benjamin Franklin der Charité stationiert. Er bringt einen Notarzt schnell zu weit entfernten oder schwer erreichbaren Einsatzorten und kann Patienten schonend in Spezialkliniken fliegen.',
    ],
  },
  {
    id: 'polizei-feuerwehr', cat: 'Einsatzmittel in Berlin', title: 'Polizei und Feuerwehr',
    summary: 'Unterstützung bei Gefahren, Gewalt und technischer Rettung.',
    body: [
      'Die Polizei wird bei Gewalt, Verkehrsunfällen, unklaren Todesfällen oder zur Absicherung nachgefordert. Die Feuerwehr (z. B. mit dem LHF, dem Löschhilfeleistungsfahrzeug) hilft bei Bränden, eingeklemmten Personen, Tragehilfe oder Türöffnungen.',
      'Bei zeitkritischen Notfällen wie einer Reanimation schickt die Leitstelle das nächstgelegene LHF als First Responder mit. Die Besatzung ist rettungsdienstlich ausgebildet und hat AED, Sauerstoff, Beutel-Masken-Beatmung und Absaugung an Bord. Als Ersthelfer oder Schulsanitäter kannst du an das LHF übergeben.',
    ],
  },
];

export const lexById = (id) => LEXIKON.find((l) => l.id === id);
