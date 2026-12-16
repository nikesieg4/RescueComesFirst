// Qualifikationen in Erster Hilfe und Rettungsdienst (Bezug: Land Berlin).
// Ausbildungsumfänge sind Richtwerte; maßgeblich sind die jeweils gültigen Vorschriften und Ausbildungsträger.
export const QUALIFICATION_GROUPS = [
  {
    id: 'ersthilfe',
    name: 'Erste Hilfe und Sanitätsdienst',
    items: [
      {
        id: 'ersthelfer',
        role: 'ersthelfer',
        name: 'Ersthelfer',
        training: 'Erste-Hilfe-Kurs mit 9 Unterrichtseinheiten, z. B. für den Führerschein oder als betrieblicher Ersthelfer (Auffrischung alle 2 Jahre).',
        tasks: ['Notruf 112 absetzen', 'Eigenschutz und Absichern', 'Herz-Lungen-Wiederbelebung und AED', 'Stabile Seitenlage', 'Blutstillung und Wundversorgung', 'Betreuung bis zum Eintreffen des Rettungsdienstes'],
        where: 'Überall im Alltag. In Berlin können sich Ersthelfer zusätzlich in der App KatRetter registrieren und werden dann bei Kreislaufstillständen in der Nähe alarmiert.',
      },
      {
        id: 'ssd',
        role: 'ssd',
        name: 'Schulsanitäter',
        training: 'Erste-Hilfe-Kurs und Schulsanitäts-Aufbaulehrgang bei einer Hilfsorganisation, regelmäßige Fortbildungen in der Schul-AG.',
        tasks: ['Erstversorgung bei Unfällen und Erkrankungen in der Schule', 'Messen von Blutdruck, Puls, Sauerstoffsättigung und Blutzucker', 'Übergabe an Rettungsdienst oder Eltern', 'Dokumentation'],
        where: 'Schulsanitätsdienst an Berliner Schulen, meist begleitet von Hilfsorganisationen wie ASB, DRK, JUH oder MHD.',
      },
      {
        id: 'sanitaeter',
        role: 'rh',
        name: 'Sanitätshelfer / Sanitäter',
        training: 'Sanitätsausbildung einer Hilfsorganisation aufbauend auf der Ersten Hilfe, mit Theorie und praktischen Übungen.',
        tasks: ['Sanitätsdienst bei Veranstaltungen', 'Erweiterte Erste Hilfe mit Notfallrucksack', 'Sauerstoffgabe, Absaugen, Beutel-Masken-Beatmung', 'Unterstützung des Rettungsdienstes'],
        where: 'Sanitätsdienste bei Großveranstaltungen, Katastrophenschutz und Bevölkerungsschutz.',
      },
    ],
  },
  {
    id: 'rettungsdienst',
    name: 'Rettungsdienst',
    items: [
      {
        id: 'rettungshelfer',
        role: 'rh',
        name: 'Rettungshelfer',
        training: 'Lehrgang mit theoretischem und praktischem Teil inklusive Praktikum auf einer Rettungswache. Umfang je nach Ausbildungsträger und Landesregelung.',
        tasks: ['Fahrer und Helfer im Krankentransport (KTW)', 'Unterstützung des Teams auf dem RTW', 'Basismaßnahmen der Notfallversorgung'],
        where: 'Krankentransport und als Unterstützung im Rettungsdienst, häufig als Einstieg oder Nebenjob.',
      },
      {
        id: 'rettungssanitaeter',
        role: 'rs',
        name: 'Rettungssanitäter',
        training: 'Ausbildung mit rund 520 Stunden: theoretischer Lehrgang, Klinikpraktikum, Praktikum auf der Rettungswache und Abschlusslehrgang mit staatlicher Prüfung.',
        tasks: ['Fahrer und Teammitglied auf dem RTW', 'Transportführer auf dem KTW', 'Monitoring mit EKG, Pulsoxymetrie und Kapnografie', 'Defibrillation im AED-Modus', 'Atemwegssicherung mit supraglottischen Hilfsmitteln'],
        where: 'Rettungsdienst der Berliner Feuerwehr und der beauftragten Hilfsorganisationen, Krankentransport.',
      },
      {
        id: 'notfallsanitaeter',
        role: 'notsan',
        name: 'Notfallsanitäter',
        training: 'Dreijährige Berufsausbildung nach Notfallsanitätergesetz (NotSanG) mit Berufsfachschule, Lehrrettungswache und Klinik, staatliche Prüfung.',
        tasks: ['Teamführer auf dem RTW', 'Eigenständige Diagnostik und Behandlung', 'i.v.- und i.o.-Zugang', 'Medikamentengabe nach Standardarbeitsanweisungen (SAA) und Behandlungspfaden (BPR) der Ärztlichen Leitung Rettungsdienst Berlin', 'Assistenz des Notarztes'],
        where: 'Höchste nichtärztliche Qualifikation im Rettungsdienst. In Berlin auf RTW, NEF und STEMO.',
      },
    ],
  },
];
