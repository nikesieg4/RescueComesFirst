// Alle Fälle. Neue Fälle als eigene Datei in diesem Ordner anlegen und hier eintragen.
import reaAed01 from './rea-aed-01.js';
import hypo01 from './hypo-01.js';
import asthma01 from './asthma-01.js';
import bleed01 from './bleed-01.js';
import stroke01 from './stroke-01.js';
import ana01 from './ana-01.js';

export const CASES = [reaAed01, hypo01, asthma01, bleed01, stroke01, ana01];

export const caseById = (id) => CASES.find((c) => c.id === id);
