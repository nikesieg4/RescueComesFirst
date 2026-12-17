// Fall-Engine: verwaltet Patientenzustand, Spielzeit, Maßnahmen, Regeln, Nachalarmierung und Bewertung.
import { ACTIONS, actionById } from './data/actions.js';
import { capsForKits } from './data/equipment.js';
import { UNITS, unitById } from './data/units.js';
import { formatVital, VITAL_NAMES } from './measure.js';

export const RHYTHMS = {
  sinus: 'Sinusrhythmus',
  vf: 'Kammerflimmern',
  vt: 'Pulslose ventrikuläre Tachykardie',
  asystole: 'Asystolie',
  pea: 'Pulslose elektrische Aktivität',
  afib: 'Vorhofflimmern',
  sinus_tachy: 'Sinustachykardie',
  sinus_brady: 'Sinusbradykardie',
};

export function resolveContext(caseDef, role) {
  const ctx = caseDef.contexts ?? {};
  for (const [key, c] of Object.entries(ctx)) {
    if (key === role.id || (c.appliesTo ?? []).includes(role.id)) return { key, ...c };
  }
  return { key: 'default', ...(ctx.default ?? {}) };
}

export function caseAllowsRole(caseDef, role) {
  return (caseDef.roles ?? []).includes(role.id);
}

export class CaseRun {
  constructor(caseDef, role, settings = {}) {
    this.c = caseDef;
    this.role = role;
    this.settings = settings;
    this.ctx = resolveContext(caseDef, role);
    this.clock = 0;
    this.stateId = caseDef.initialState;
    this.stateSince = 0;
    this.visited = { [this.stateId]: 0 };
    this.flags = new Set(this.ctx.flags ?? []);
    // Zufällige Fallvarianten, z. B. ein Rhythmuswechsel nach dem ersten Schock
    const rand = settings.rand ?? Math.random;
    for (const r of caseDef.randomFlags ?? []) if (rand() < r.chance) this.flags.add(r.flag);
    if (role.vehicle) this.flags.add('team');
    this.history = [];
    this.log = [];
    this.tagCount = {};
    this.tagFirst = {};
    this.noFlow = 0;
    this.cprSeconds = 0;
    this.cprSinceShock = 0;
    this.monitors = new Set();
    this.measured = {}; // key -> {value, t}
    this.firedRules = new Set();
    this.firedAt = {};
    this.alarms = []; // {unit, calledAt, arrivesAt, arrived, preset}
    this.sceneItems = (this.ctx.sceneItems ?? []).map((s) => ({ ...s, fetchedAt: null, available: false }));
    this.ended = null;
    this.baseCaps = capsForKits(role.kits);
    for (const p of this.ctx.presetUnits ?? []) {
      this.alarms.push({ unit: p.unit, calledAt: 0, arrivesAt: p.eta, arrived: false, preset: true });
    }
    this.push('info', this.ctx.startMessage ?? 'Du bist beim Patienten. Die Uhr läuft.');
  }

  get state() {
    return this.c.states[this.stateId];
  }

  push(kind, text, extra = {}) {
    const entry = { t: this.clock, kind, text, ...extra };
    this.log.push(entry);
    return entry;
  }

  caps() {
    const caps = new Set(this.baseCaps);
    for (const s of this.sceneItems) if (s.available) s.caps.forEach((c) => caps.add(c));
    // Material eingetroffener Einheiten, die es teilen (z. B. LHF)
    for (const u of this.arrivedUnits()) if (u.shares) u.caps.forEach((c) => caps.add(c));
    return caps;
  }

  arrivedUnits() {
    return this.alarms.filter((a) => a.arrived).map((a) => unitById(a.unit));
  }

  // Sichtbarkeit/Verfügbarkeit einer Maßnahme
  status(action) {
    const role = this.role;
    if ((action.minRank ?? 1) > role.rank) return { visible: false };
    if (action.maxRank && role.rank > action.maxRank) return { visible: false };
    const st = this.state;
    if (action.when === 'arrest' && !st.arrest) return { visible: false };
    if (action.when === 'circulation' && st.arrest) return { visible: false };
    if (action.effect === 'fetch' && !this.sceneItems.some((s) => s.fetchAction === action.id)) return { visible: false };
    if (action.needsVehicle && !role.vehicle) return { visible: false };
    if (action.hideUnless && !this.flags.has(action.hideUnless)) return { visible: false };
    if (action.caseOnly && !(this.c.extraActions ?? []).includes(action.id)) return { visible: false };
    if (action.effect === 'bystanders' && !this.ctx.bystanders) return { visible: false };
    if (action.id === 'cpr_stop' && !this.flags.has('cpr_running')) return { visible: false };
    if (action.id === 'cpr_delegate' && this.flags.has('cpr_running')) return { visible: false };

    const caps = this.caps();
    const missing = (action.needs ?? []).filter((n) => !caps.has(n));
    if (missing.length) {
      const fetchable = this.sceneItems.find((s) => missing.every((m) => s.caps.includes(m)));
      if (fetchable && fetchable.fetchedAt !== null) return { visible: true, enabled: false, reason: `${fetchable.name} ist unterwegs` };
      if (fetchable) return { visible: true, enabled: false, reason: `${fetchable.name} noch nicht vor Ort` };
      return { visible: false };
    }
    if (action.once && this.history.some((h) => h.id === action.id)) return { visible: true, enabled: false, reason: 'Bereits erledigt' };
    for (const [flag, reason] of Object.entries(action.requires ?? {})) {
      if (!this.flags.has(flag)) return { visible: true, enabled: false, reason: reason || 'Nicht möglich' };
    }
    if (action.requiresAny && !action.requiresAny.flags.some((f) => this.flags.has(f))) {
      return { visible: true, enabled: false, reason: action.requiresAny.reason };
    }
    for (const f of action.forbids ?? []) if (this.flags.has(f)) return { visible: true, enabled: false, reason: 'Läuft bereits' };
    if (action.effect === 'end' && action.endType === 'handover') {
      const higher = this.arrivedUnits().some((u) => u.level > role.rank);
      if (!higher) return { visible: true, enabled: false, reason: 'Noch keine höher qualifizierten Kräfte vor Ort' };
    }
    if (action.effect === 'fetch') {
      const item = this.sceneItems.find((s) => s.fetchAction === action.id);
      if (item.fetchedAt !== null) return { visible: true, enabled: false, reason: item.available ? 'Ist vor Ort' : 'Ist unterwegs' };
    }
    return { visible: true, enabled: true };
  }

  availableActions() {
    return ACTIONS.map((a) => ({ action: a, ...this.status(a) })).filter((x) => x.visible);
  }

  // Führt eine Maßnahme aus. Gibt die neuen Protokolleinträge zurück.
  perform(actionId, opts = {}) {
    if (this.ended) return [];
    const action = actionById(actionId);
    const st = this.status(action);
    if (!st.visible || !st.enabled) return [];
    const startLog = this.log.length;
    const t0 = this.clock;
    const stateAtStart = this.stateId;
    this.history.push({ id: action.id, t: t0, state: stateAtStart });
    for (const tag of action.tags ?? []) {
      this.tagCount[tag] = (this.tagCount[tag] ?? 0) + 1;
      if (this.tagFirst[tag] === undefined) this.tagFirst[tag] = t0;
    }
    if (action.sets?.includes('cpr_running') && this.tagFirst.cpr === undefined) this.tagFirst.cpr = t0;

    // Ergebnis der Maßnahme
    const label = opts.label ?? action.label;
    switch (action.effect) {
      case 'measure':
        this.doMeasure(action, label);
        break;
      case 'monitor':
        this.monitors.add(action.monitor);
        this.push('action', label, { result: this.monitorText(action.monitor) });
        break;
      case 'aedAnalyze': {
        const shockable = !!this.state.shockable;
        if (shockable) this.flags.add('shock_advised');
        else this.flags.delete('shock_advised');
        this.push('action', label, {
          result: shockable ? 'AED: „Schock empfohlen. Patienten nicht berühren.“' : 'AED: „Kein Schock empfohlen. Setzen Sie die Wiederbelebung fort, falls erforderlich.“',
          tone: shockable ? 'alert' : 'neutral',
        });
        break;
      }
      case 'shock':
        this.cprSinceShock = 0;
        this.push('action', label, { result: 'Schock abgegeben. AED: „Beginnen Sie sofort mit der Herz-Lungen-Wiederbelebung.“', tone: 'alert' });
        break;
      case 'bystanders':
        this.flags.add('bystanders');
        this.push('action', label, { result: this.findingFor(action) });
        break;
      case 'fetch': {
        const item = this.sceneItems.find((s) => s.fetchAction === action.id);
        item.fetchedAt = t0;
        this.push('action', label, { result: item.fetchText ?? `${item.name} wird geholt.` });
        break;
      }
      case 'alarm': {
        const units = opts.units ?? [];
        const list = [];
        for (const id of units) {
          if (this.alarms.some((a) => a.unit === id)) continue;
          const u = unitById(id);
          const eta = this.ctx.eta?.[id] ?? this.c.eta?.[id] ?? u.eta;
          this.alarms.push({ unit: id, calledAt: t0, arrivesAt: t0 + action.dur + eta, arrived: false });
          list.push(u.name);
        }
        this.push('action', label, { result: list.length ? `Alarmiert: ${list.join(', ')}.` : 'Keine Einheiten angefordert.' });
        break;
      }
      case 'end':
        if (action.endType === 'transport') this.push('action', label, { result: 'Patient wird transportfertig gemacht.' });
        else {
          const to = this.arrivedUnits().filter((u) => u.level > this.role.rank).map((u) => u.name);
          this.push('action', label, { result: `Strukturierte Übergabe an die eingetroffenen Kräfte (${to.join(', ')}).` });
        }
        break;
      default:
        this.push('action', label, { result: this.findingFor(action) });
    }

    for (const f of action.sets ?? []) this.flags.add(f);
    for (const f of action.clears ?? []) this.flags.delete(f);

    this.advance(action.dur, action);
    this.applyRules({ afterAction: action.id });

    if (action.effect === 'end') {
      this.ended = { type: action.endType, t: this.clock };
    }
    return this.log.slice(startLog);
  }

  // Spielzeit voranschreiten lassen (Sekundenweise, damit Ereignisse rechtzeitig auftreten)
  advance(seconds, action = null) {
    let remaining = seconds;
    while (remaining > 0) {
      const step = Math.min(5, remaining);
      remaining -= step;
      this.clock += step;
      const st = this.state;
      if (st.arrest) {
        const tags = action?.tags ?? [];
        const handsOff = tags.includes('handsoff');
        const cprNow = tags.includes('cpr') || (this.flags.has('cpr_running') && !handsOff);
        if (cprNow) {
          this.cprSeconds += step;
          this.cprSinceShock += step;
        } else {
          this.noFlow += step;
        }
      }
      // Gegenstände vom Einsatzort
      for (const s of this.sceneItems) {
        if (s.fetchedAt !== null && !s.available && this.clock >= s.fetchedAt + s.delay) {
          s.available = true;
          this.push('event', s.arrivalText ?? `${s.name} ist da.`);
        }
      }
      // Eintreffende Einheiten
      for (const a of this.alarms) {
        if (!a.arrived && this.clock >= a.arrivesAt) {
          a.arrived = true;
          const u = unitById(a.unit);
          this.push('event', `${u.long} (${u.name}) ist eingetroffen.`, { tone: 'unit' });
        }
      }
      this.applyRules({});
    }
  }

  // Regeln des Falls prüfen
  applyRules(trigger) {
    for (const rule of this.c.rules ?? []) {
      if (!rule.repeat && this.firedRules.has(rule.id)) continue;
      if (!this.matches(rule.when, trigger)) continue;
      this.firedRules.add(rule.id);
      this.firedAt[rule.id] ??= this.clock;
      const then = rule.then;
      if (then.goto && then.goto !== this.stateId) {
        this.stateId = then.goto;
        this.stateSince = this.clock;
        if (this.visited[then.goto] === undefined) this.visited[then.goto] = this.clock;
        if (!this.state.arrest) this.flags.delete('cpr_running');
        this.flags.delete('shock_advised');
      }
      (then.setFlags ?? []).forEach((f) => this.flags.add(f));
      (then.clearFlags ?? []).forEach((f) => this.flags.delete(f));
      if (then.message) this.push('event', then.message, { tone: then.tone ?? 'event' });
    }
  }

  matches(w, trigger) {
    if (!w) return true;
    if (w.state && (Array.isArray(w.state) ? !w.state.includes(this.stateId) : w.state !== this.stateId)) return false;
    if (w.afterAction && trigger.afterAction !== w.afterAction) return false;
    if (w.minTag) for (const [t, n] of Object.entries(w.minTag)) if ((this.tagCount[t] ?? 0) < n) return false;
    if (w.maxTag) for (const [t, n] of Object.entries(w.maxTag)) if ((this.tagCount[t] ?? 0) > n) return false;
    if (w.flags && !w.flags.every((f) => this.flags.has(f))) return false;
    if (w.notFlags && w.notFlags.some((f) => this.flags.has(f))) return false;
    if (w.noFlowGte !== undefined && this.noFlow < w.noFlowGte) return false;
    if (w.cprGte !== undefined && this.cprSeconds < w.cprGte) return false;
    if (w.cprSinceShockGte !== undefined && this.cprSinceShock < w.cprSinceShockGte) return false;
    if (w.clockGte !== undefined && this.clock < w.clockGte) return false;
    if (w.inStateGte !== undefined && this.clock - this.stateSince < w.inStateGte) return false;
    if (w.role && !w.role.includes(this.role.id)) return false;
    return true;
  }

  findingFor(action) {
    const f = this.c.findings?.[action.id];
    if (f !== undefined) {
      if (typeof f === 'string') return f;
      for (const flag of this.flags) if (f[`flag:${flag}`]) return f[`flag:${flag}`];
      if (f[this.stateId] !== undefined) return f[this.stateId];
      if (this.state.findingsLike && f[this.state.findingsLike] !== undefined) return f[this.state.findingsLike];
      if (f.default !== undefined) return f.default;
    }
    return action.finding ?? this.defaultFinding(action);
  }

  defaultFinding(action) {
    const v = this.state.vitals ?? {};
    switch (action.id) {
      case 'pulse':
        return v.hr ? `Puls tastbar, etwa ${v.hr} pro Minute.` : 'Kein Puls tastbar.';
      case 'x_check':
        return 'Keine lebensbedrohliche Blutung erkennbar.';
      case 'scene_safety':
        return 'Keine Gefahren an der Einsatzstelle erkennbar.';
      default:
        return 'Keine Auffälligkeiten.';
    }
  }

  vitalValue(key) {
    const v = this.state.vitals ?? {};
    if (key === 'bp') return v.sys ? [v.sys, v.dia] : null;
    if (key === 'spo2' && this.state.arrest) return null;
    if (key === 'etco2' && this.state.arrest) {
      return this.flags.has('cpr_running') || this.lastActionHasTag('cpr') ? v.etco2 ?? 15 : 0;
    }
    return v[key] ?? null;
  }

  lastActionHasTag(tag) {
    const last = this.history[this.history.length - 1];
    return !!last && (actionById(last.id).tags ?? []).includes(tag);
  }

  doMeasure(action, label) {
    const sys = this.settings.units ?? 'de';
    const parts = action.measure.map((key) => {
      const val = this.vitalValue(key);
      this.measured[key] = { value: val, t: this.clock };
      return `${VITAL_NAMES[key]}: ${formatVital(key, val, sys).text}`;
    });
    this.push('action', label, { result: parts.join(', ') });
  }

  monitorText(kind) {
    const sys = this.settings.units ?? 'de';
    if (kind === 'ecg') return `EKG-Monitor zeigt: ${RHYTHMS[this.state.rhythm] ?? 'unklarer Rhythmus'}.`;
    if (kind === 'spo2') return `Pulsoxymeter: ${formatVital('spo2', this.vitalValue('spo2'), sys).text}.`;
    if (kind === 'etco2') return `etCO2: ${formatVital('etco2', this.vitalValue('etco2'), sys).text}.`;
    return 'Angeschlossen.';
  }

  // ---------- Bewertung ----------
  requiredAlarmUnits() {
    return (this.ctx.requiredAlarms ?? []).filter((u) => u !== this.role.vehicle);
  }

  evaluate(diagnosisId) {
    const items = [];
    for (const item of this.c.scoring ?? []) {
      if (item.roles && !item.roles.includes(this.role.id)) continue;
      if (item.minRank && this.role.rank < item.minRank) continue;
      if (item.maxRank && this.role.rank > item.maxRank) continue;
      const res = this.check(item.check, diagnosisId);
      if (res === null) continue; // nicht anwendbar
      const frac = typeof res === 'number' ? res : res ? 1 : 0;
      const pts = Math.round(item.points * frac);
      items.push({ label: item.label, points: pts, max: Math.max(0, item.points), frac, penalty: item.points < 0, explain: item.explain });
    }
    const max = items.filter((i) => !i.penalty).reduce((s, i) => s + i.max, 0);
    const score = Math.max(0, items.reduce((s, i) => s + i.points, 0));
    const pct = max ? score / max : 0;
    return { items, max, score, pct, diagnosisCorrect: (this.c.diagnosis?.correct ?? []).includes(diagnosisId) };
  }

  firstTime(actions, inState) {
    const list = Array.isArray(actions) ? actions : [actions];
    const h = this.history.find((x) => list.includes(x.id) && (!inState || [].concat(inState).includes(x.state)));
    return h ? h.t : null;
  }

  check(c, diagnosisId) {
    // Nur werten, wenn ein bestimmter Zustand im Verlauf erreicht wurde
    if (c.ifReached && this.visited[c.ifReached] === undefined) return null;
    switch (c.type) {
      case 'done': {
        const t = this.firstTime(c.actions, c.inState);
        if (t === null) return false;
        return c.within === undefined || t <= c.within;
      }
      case 'tag': {
        const n = this.tagCount[c.tag] ?? 0;
        if (n < (c.min ?? 1)) return false;
        return c.within === undefined || this.tagFirst[c.tag] <= c.within;
      }
      case 'alarmed': {
        const units = this.requiredAlarmUnits();
        if (!units.length) return null;
        const ok = units.filter((u) => {
          const a = this.alarms.find((x) => x.unit === u);
          return a && (a.preset || c.within === undefined || a.calledAt <= c.within);
        });
        return ok.length / units.length;
      }
      case 'unneededAlarm': {
        return this.alarms.some((a) => !a.preset && (c.units ?? []).includes(a.unit));
      }
      case 'noFlow':
        if (this.visited[c.state ?? this.c.initialState] === undefined) return null;
        if (this.noFlow <= c.full) return 1;
        if (this.noFlow <= c.half) return 0.5;
        return 0;
      case 'reached':
        return this.visited[c.state] !== undefined;
      case 'flag':
        return this.flags.has(c.flag) || this.firedFlagEver(c.flag);
      case 'rule': {
        const times = (c.rules ?? [c.rule]).map((r) => this.firedAt[r]).filter((t) => t !== undefined);
        if (!times.length) return false;
        return c.within === undefined || Math.min(...times) <= c.within;
      }
      case 'notReached':
        return this.visited[c.state] === undefined;
      case 'diagnosis':
        return (this.c.diagnosis?.correct ?? []).includes(diagnosisId);
      default:
        return false;
    }
  }

  firedFlagEver(flag) {
    return (this.c.rules ?? []).some((r) => this.firedRules.has(r.id) && (r.then.setFlags ?? []).includes(flag));
  }
}

export { UNITS };
