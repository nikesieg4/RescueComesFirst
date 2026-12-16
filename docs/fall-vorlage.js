// Vorlage für einen neuen Fall. Kopieren nach www/js/data/cases/<id>.js
// und in www/js/data/cases/index.js eintragen. Erklärung: docs/FALLFORMAT.md
export default {
  id: 'neuer-fall-01',
  title: 'Titel des Falls',
  keyword: 'Einsatzstichwort',
  category: 'Kategorie',
  difficulty: 1,
  roles: ['ersthelfer', 'ssd', 'rh', 'rs', 'notsan'],
  timeOfDay: '12:00',

  patient: { name: 'Name', age: 40, sex: 'w', weightKg: 70, heightCm: 170 },

  contexts: {
    default: {
      location: 'Einsatzort',
      text: 'Lagebeschreibung beim Eintreffen.',
      bystanders: true,
      requiredAlarms: ['rtw'],
    },
    rettungsdienst: {
      appliesTo: ['rs', 'notsan'],
      location: 'Einsatzort',
      text: 'Alarmierungstext für den RTW.',
      flags: ['team'],
      requiredAlarms: [],
    },
  },

  initialState: 'start',
  states: {
    start: {
      label: 'Zustand',
      arrest: false,
      rhythm: 'sinus',
      look: 'Kurzbeschreibung',
      vitals: { hr: 80, rr: 16, spo2: 97, sys: 130, dia: 80, bz: 100, temp: 36.8, etco2: 38, gcs: 15 },
    },
  },

  rules: [],

  findings: {
    first_impression: 'Ersteindruck.',
  },

  diagnosis: {
    correct: ['richtig'],
    options: [
      { id: 'richtig', label: 'Richtige Diagnose' },
      { id: 'falsch', label: 'Andere Diagnose' },
    ],
  },

  scoring: [
    { label: 'Eigenschutz beachtet', points: 10, check: { type: 'done', actions: ['scene_safety'], within: 30 } },
    { label: 'Richtige Verdachtsdiagnose', points: 20, check: { type: 'diagnosis' } },
  ],

  debrief: {
    summary: 'Zusammenfassung des Falls.',
    points: ['Lernpunkt'],
    lexikon: [],
  },
};
