# Fallformat

Jeder Fall ist eine JavaScript-Datei in `www/js/data/cases/` und wird in
`www/js/data/cases/index.js` eingetragen. Ein vollständiges Beispiel ist
`rea-aed-01.js` (Reanimation mit AED), eine leere Vorlage ist
[`fall-vorlage.js`](fall-vorlage.js).

Szenarien können auch einfach als Text beschrieben werden (Einsatzmeldung,
Befunde, richtige Maßnahmen, Verlauf); sie werden dann in dieses Format übertragen.

## Aufbau

| Feld | Bedeutung |
| --- | --- |
| `id` | Eindeutige Kennung, z. B. `hypo-01` |
| `title`, `keyword`, `category` | Titel, Einsatzstichwort, Kategorie für die Szenarienliste |
| `difficulty` | 1 bis 3, erhöht die XP |
| `roles` | Rollen, die den Fall spielen können: `ersthelfer`, `ssd`, `rh`, `rs`, `notsan` |
| `timeOfDay` | Uhrzeit der Alarmierung, z. B. `'17:42'` |
| `extraActions` | Maßnahmen, die nur in diesem Fall erscheinen: `oral_glucose` (Traubenzucker), `patient_inhaler` (eigenes Notfallspray), `patient_autoinjector` (eigener Adrenalin-Pen), `direct_pressure` (Blutung abdrücken) |
| `patient` | `name`, `age`, `sex` (`m`/`w`/`d`), `weightKg`, `heightCm` |
| `contexts` | Lage je Rolle (siehe unten) |
| `initialState`, `states` | Patientenzustände mit Vitalwerten |
| `rules` | Verlauf: Zustandswechsel und Ereignisse |
| `findings` | Befundtexte der Untersuchungen |
| `diagnosis` | Auswahl der Verdachtsdiagnosen und die richtige(n) |
| `scoring` | Bewertungspunkte |
| `debrief` | Nachbesprechung und Lexikon-Verweise |

### contexts

Schlüssel ist eine Rollen-ID oder ein frei wählbarer Name mit `appliesTo: [...]`.
`default` gilt für alle übrigen Rollen.

| Feld | Bedeutung |
| --- | --- |
| `location`, `text` | Einsatzort und Lagebeschreibung |
| `startMessage` | Erste Zeile im Protokoll |
| `bystanders` | `true`, wenn Umstehende helfen können |
| `flags` | Start-Flags, z. B. `['team']` (zweiter Helfer vorhanden) |
| `sceneItems` | Material vor Ort, das geholt werden muss: `{ name, caps: ['aed'], fetchAction: 'fetch_aed', delay: 60, fetchText, arrivalText }` |
| `presetUnits` | Bereits alarmierte Einheiten: `[{ unit: 'nef', eta: 420 }]` |
| `requiredAlarms` | Einheiten, die nachalarmiert werden sollten (für die Bewertung) |
| `eta` | Abweichende Anfahrtszeiten in Sekunden, z. B. `{ rtw: 300, lhf: 240 }` |
| `randomFlags` | Zufällige Varianten: `[{ flag: 'variant_x', chance: 0.4 }]` setzt das Flag beim Start mit 40 % Wahrscheinlichkeit |

### states

```js
arrest_vf: {
  label: 'Kreislaufstillstand',   // Anzeige
  arrest: true,                    // Kreislaufstillstand (HLW-Maßnahmen sichtbar)
  shockable: true,                 // AED empfiehlt Schock
  rhythm: 'vf',                    // sinus, vf, vt, asystole, pea, afib, sinus_tachy, sinus_brady
  look: 'Kurzbeschreibung des Patienten',
  vitals: { hr, rr, spo2, sys, dia, bz, temp, etco2, gcs }, // bz in mg/dl, temp in °C, etco2 in mmHg
}
```

Werte werden je nach Einstellung automatisch in mmol/l, °F oder kPa umgerechnet.
`null` bedeutet „nicht messbar“.

### rules

```js
{ id: 'rosc', when: { ... }, then: { goto, message, tone, setFlags, clearFlags } }
```

Bedingungen in `when` (alle müssen zutreffen):

| Bedingung | Bedeutung |
| --- | --- |
| `state` | aktueller Zustand (Text oder Liste) |
| `afterAction` | direkt nach dieser Maßnahme |
| `minTag` / `maxTag` | Anzahl von Maßnahmen mit Tag, z. B. `{ shock: 2 }` |
| `flags` / `notFlags` | gesetzte bzw. nicht gesetzte Flags |
| `clockGte` | Spielzeit in Sekunden |
| `inStateGte` | Sekunden im aktuellen Zustand |
| `noFlowGte` | Sekunden ohne Herzdruckmassage im Kreislaufstillstand |
| `cprGte`, `cprSinceShockGte` | Sekunden Herzdruckmassage (gesamt bzw. seit letztem Schock) |
| `role` | nur für diese Rollen |

`tone` färbt die Meldung: `alert` (rot), `good` (grün), `event` (orange).
Eine Regel feuert einmal, außer mit `repeat: true`.

### findings

Pro Maßnahmen-ID ein Text oder ein Objekt nach Zustand und Flags:

```js
check_breathing: {
  default: 'Text, wenn nichts anderes passt',
  arrest_vf: 'Text im Zustand arrest_vf',
  'flag:vomit': 'Text, wenn das Flag vomit gesetzt ist (hat Vorrang)',
},
```

Alle Maßnahmen-IDs stehen in `www/js/data/actions.js`.

### scoring

```js
{ label: 'Text', points: 10, minRank, maxRank, roles, explain, check: { type, ... } }
```

Negative Punkte sind Abzüge. Mit `ifReached: 'zustand'` in `check` zählt ein Punkt nur, wenn dieser Zustand im Verlauf aufgetreten ist. Prüfungen (`check.type`):

| Typ | Parameter | Erfüllt, wenn |
| --- | --- | --- |
| `done` | `actions`, `within`, `inState` | eine der Maßnahmen (rechtzeitig, im Zustand) durchgeführt |
| `tag` | `tag`, `min`, `within` | Maßnahmen mit diesem Tag oft genug |
| `alarmed` | `within` | Anteil der `requiredAlarms` rechtzeitig alarmiert |
| `unneededAlarm` | `units` | eine dieser Einheiten wurde unnötig alarmiert |
| `noFlow` | `full`, `half` | No-Flow-Zeit unter `full` (voll) bzw. `half` (halb) |
| `reached` | `state` | Zustand wurde erreicht |
| `notReached` | `state` | Zustand wurde nie erreicht (z. B. Schock verhindert) |
| `flag` | `flag` | Flag wurde gesetzt |
| `rule` | `rules`, `within` | eine der Regeln hat (rechtzeitig) ausgelöst |
| `diagnosis` | | richtige Verdachtsdiagnose gewählt |

Rang der Rollen: 1 Ersthelfer, 2 Schulsanitätsdienst, 3 Sanitäter/Rettungshelfer,
4 Rettungssanitäter, 5 Notfallsanitäter. Ein Fall gilt ab 60 % als gelöst.
