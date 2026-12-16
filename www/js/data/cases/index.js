// Alle Fälle. Neue Fälle als eigene Datei in diesem Ordner anlegen und hier eintragen.
import reaAed01 from './rea-aed-01.js';

export const CASES = [reaAed01];

export const caseById = (id) => CASES.find((c) => c.id === id);
