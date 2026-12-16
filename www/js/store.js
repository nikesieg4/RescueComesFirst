// Lokale Speicherung von Einstellungen und Fortschritt.
import { ROLES } from './data/roles.js';

const KEY = 'rcf.v1';

const DEFAULTS = {
  settings: { theme: 'system', units: 'de', vibration: true, unlockAll: false, showDurations: true },
  progress: { xp: 0, cases: {}, runs: 0 },
};

let data = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!raw) return structuredClone(DEFAULTS);
    return {
      settings: { ...DEFAULTS.settings, ...raw.settings },
      progress: { ...DEFAULTS.progress, ...raw.progress },
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* Speicher voll oder gesperrt: Spiel läuft trotzdem weiter */
  }
}

export const store = {
  get settings() {
    return data.settings;
  },
  get progress() {
    return data.progress;
  },
  setSetting(key, value) {
    data.settings[key] = value;
    save();
  },
  recordRun(caseId, roleId, result) {
    const p = data.progress;
    const entry = p.cases[caseId] ?? { runs: 0, bestPct: 0, solved: false, roles: {} };
    entry.runs += 1;
    entry.bestPct = Math.max(entry.bestPct, result.pct);
    entry.solved = entry.solved || result.pct >= SOLVED_PCT;
    entry.last = Date.now();
    const r = entry.roles[roleId] ?? { bestPct: 0, solved: false };
    r.bestPct = Math.max(r.bestPct, result.pct);
    r.solved = r.solved || result.pct >= SOLVED_PCT;
    entry.roles[roleId] = r;
    p.cases[caseId] = entry;
    const before = levelInfo(p.xp).level;
    p.xp += result.xp;
    p.runs += 1;
    save();
    const after = levelInfo(p.xp).level;
    return { levelBefore: before, levelAfter: after, unlocked: ROLES.filter((ro) => ro.unlockLevel > before && ro.unlockLevel <= after) };
  },
  reset() {
    data = structuredClone(DEFAULTS);
    save();
  },
};

export const SOLVED_PCT = 0.6;

// Gesamt-XP, die für ein Level nötig sind: 50 * n * (n - 1)
export function xpForLevel(level) {
  return 50 * level * (level - 1);
}

export function levelInfo(xp) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  const cur = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, xp, cur, next, frac: (xp - cur) / (next - cur) };
}

export function isRoleUnlocked(role) {
  return data.settings.unlockAll || levelInfo(data.progress.xp).level >= role.unlockLevel;
}

export function xpForResult(evalResult, caseDef) {
  return Math.round(evalResult.score * (1 + 0.25 * ((caseDef.difficulty ?? 1) - 1)));
}
