# Rescue Comes First (RCF)

Rettungsdienst-Lernspiel für Handy und iPad. Du arbeitest Einsätze nach dem
xABCDE-Schema ab: untersuchen, messen, behandeln, nachalarmieren, übergeben.
Am Ende wählst du eine Verdachtsdiagnose und bekommst eine Auswertung mit
Punkten, XP und Nachbesprechung.

## Spielprinzip

- **Rollen**: Ersthelfer, Schulsanitätsdienst, Sanitäter/Rettungshelfer,
  Rettungssanitäter, Notfallsanitäter. Höhere Rollen werden mit Level
  freigeschaltet (Level 3, 6, 10, 15) und bringen mehr Ausrüstung mit
  (IFAK und AED, Sanitätsrucksack, Notfallrucksack, EKG/Defi, Medikamente).
- **Fallablauf**: Jede Maßnahme kostet Spielzeit. Der Patient reagiert auf
  Maßnahmen und verschlechtert sich ohne sie.
- **Nachalarmierung**: RTW, NEF, STEMO, RTH, KTW, Feuerwehr und Polizei mit
  Anfahrtszeit. Eingetroffene Einheiten ermöglichen die Übergabe.
- **Hauptmenü**: Fall starten, Szenarien, Qualifikationen (Berlin), Lexikon,
  Einstellungen (Design, Maßeinheiten, Level), Anmelden (geplant für 2.0).

Enthaltene Testfälle, jeweils spielbar in allen Rollen:

- Plötzlich zusammengebrochen: Reanimation mit AED
- Verwirrt an der Kasse: Unterzuckerung
- Keine Luft nach dem Lauf: Asthmaanfall
- Scherben in der Werkstatt: lebensbedrohliche Blutung
- Die Tasse fällt: Schlaganfall mit STEMO
- Wespe im Biergarten: Anaphylaxie

## Starten

Keine Build-Schritte nötig, die App liegt in `www/`:

```bash
npx http-server www -p 8080 -c-1
```

## Veröffentlichung

- **Web-App**: `.github/workflows/pages.yml` veröffentlicht `www/` bei jedem
  Push auf `main` auf GitHub Pages. Einmalig unter *Settings → Pages* als
  Quelle „GitHub Actions“ auswählen.
- **Android-APK**: `.github/workflows/android.yml` baut bei jedem Push mit
  Capacitor eine Debug-APK (Download unter *Actions → Artifacts*). Auf `main`
  wird zusätzlich die Vorabversion `android-latest` aktualisiert, bei Tags
  wie `v1.0.0` entsteht ein Release.
- **iPhone/iPad**: Die Pages-Seite in Safari öffnen und „Zum Home-Bildschirm“
  wählen; sie läuft dann als Vollbild-App, auch offline.

## Neue Fälle

Siehe [docs/FALLFORMAT.md](docs/FALLFORMAT.md) und die Vorlage
[docs/fall-vorlage.js](docs/fall-vorlage.js).

## Projektstruktur

```
www/                 Web-App (HTML, CSS, JavaScript-Module)
  js/engine.js       Fall-Engine (Zustände, Regeln, Zeit, Bewertung)
  js/data/           Rollen, Ausrüstung, Maßnahmen, Einsatzmittel, Lexikon, Fälle
resources/android/   App-Icons und Splash für Android
scripts/             Icon-Erzeugung aus www/icons/logo.svg
```

## Hinweis

Lernspiel ohne Gewähr. Die medizinischen Inhalte orientieren sich an den
ERC-Leitlinien und sind vereinfacht; Berliner Vorgaben (SAA/BPR) sind nur
angedeutet. Das Spiel ersetzt keine Ausbildung. Im Ernstfall 112 anrufen.
