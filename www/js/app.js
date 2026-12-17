// Einstiegspunkt: Router und alle Menü-Bildschirme.
import { mountCase } from './case-screen.js';
import { CASES, caseById } from './data/cases/index.js';
import { KITS } from './data/equipment.js';
import { LEX_CATEGORIES, LEXIKON, lexById } from './data/lexikon.js';
import { QUALIFICATION_GROUPS } from './data/qualifications.js';
import { ROLES, roleById } from './data/roles.js';
import { CaseRun, caseAllowsRole, resolveContext } from './engine.js';
import { ICONS, LOGO_MARK } from './icons.js';
import { formatHeight, formatTimeOfDay, formatWeight, UNIT_SYSTEMS } from './measure.js';
import { isRoleUnlocked, levelInfo, SOLVED_PCT, store, xpForResult } from './store.js';
import { applyTheme, confirmSheet, esc, richText, toast, topbar } from './ui.js';

export const VERSION = '1.2.0';

const app = document.getElementById('app');
let activeCase = null; // { run, cleanup }
let lastResult = null;
let lexQuery = '';
let lexCat = '';

// ---------- Router ----------
const routes = [
  [/^#?\/?$/, home],
  [/^#\/anmelden$/, login],
  [/^#\/start$/, startRoles],
  [/^#\/start\/([\w-]+)$/, startCases],
  [/^#\/einsatz\/([\w-]+)\/([\w-]+)$/, briefing],
  [/^#\/fall$/, caseView],
  [/^#\/auswertung$/, resultView],
  [/^#\/szenarien$/, scenarios],
  [/^#\/qualifikationen$/, qualifications],
  [/^#\/qualifikationen\/([\w-]+)$/, qualificationDetail],
  [/^#\/einstellungen$/, settings],
  [/^#\/lexikon$/, lexikon],
  [/^#\/lexikon\/([\w-]+)$/, lexikonEntry],
];

function router() {
  const hash = location.hash || '#/';
  if (activeCase && hash !== '#/fall') {
    // Zurück-Taste während eines laufenden Falls
    history.pushState(null, '', '#/fall');
    confirmSheet('Einsatz abbrechen?', 'Der laufende Fall wird nicht gewertet.', 'Abbrechen', 'Weiterspielen').then((ok) => {
      if (ok) {
        activeCase.cleanup();
        activeCase = null;
        location.hash = '#/';
      }
    });
    return;
  }
  for (const [re, fn] of routes) {
    const m = hash.match(re);
    if (m) {
      app.className = '';
      fn(...m.slice(1));
      app.scrollTop = 0;
      window.scrollTo(0, 0);
      return;
    }
  }
  location.hash = '#/';
}

function view(html, cls = '') {
  app.className = cls;
  app.innerHTML = html;
}

function levelBar() {
  const li = levelInfo(store.progress.xp);
  return `<div class="level-box">
    <div class="level-row"><span class="level-num">Level ${li.level}</span><span class="muted small">${li.xp - li.cur} / ${li.next - li.cur} XP</span></div>
    <div class="bar"><span style="width:${Math.round(li.frac * 100)}%"></span></div>
  </div>`;
}

// ---------- Hauptmenü ----------
function home() {
  const li = levelInfo(store.progress.xp);
  const nextRole = ROLES.find((r) => r.unlockLevel > li.level);
  view(`<div class="home">
    <div class="home-hero">
      ${LOGO_MARK}
      <div class="brand">
        <span class="brand-rcf">RCF</span>
        <span class="brand-name">Rescue Comes First</span>
      </div>
    </div>
    ${levelBar()}
    ${nextRole && !store.settings.unlockAll ? `<p class="muted small center">Nächste Rolle: ${esc(nextRole.name)} ab Level ${nextRole.unlockLevel}</p>` : ''}
    <nav class="menu">
      <a class="menu-btn primary big" href="#/start">${ICONS.play}<span>Fall starten</span></a>
      <a class="menu-btn" href="#/szenarien">${ICONS.list}<span>Szenarien</span></a>
      <a class="menu-btn" href="#/qualifikationen">${ICONS.badge}<span>Qualifikationen</span></a>
      <a class="menu-btn" href="#/lexikon">${ICONS.book}<span>Lexikon</span></a>
      <a class="menu-btn" href="#/einstellungen">${ICONS.gear}<span>Einstellungen</span></a>
      <a class="menu-btn" href="#/anmelden">${ICONS.user}<span>Anmelden</span><em class="tag">2.0</em></a>
    </nav>
    <p class="footer-note">Version ${VERSION} · Lernspiel, ersetzt keine Ausbildung.</p>
  </div>`, 'page');
}

function login() {
  view(`${topbar('Anmelden')}
    <div class="content narrow">
      <div class="card placeholder">
        ${ICONS.user}
        <h2>Kommt in Rescue Comes First 2.0</h2>
        <p>Mit einem Konto kannst du deinen Fortschritt geräteübergreifend speichern. Dieses Feature ist für Version 2.0 geplant.</p>
        <p class="muted small">Bis dahin wird dein Fortschritt lokal auf diesem Gerät gespeichert.</p>
      </div>
    </div>`, 'page');
}

// ---------- Fall starten ----------
function startRoles() {
  view(`${topbar('Rolle wählen')}
    <div class="content">
      <p class="muted">Deine Rolle bestimmt, welche Ausrüstung und Maßnahmen dir zur Verfügung stehen.</p>
      <div class="role-grid">${ROLES.map((r) => {
        const unlocked = isRoleUnlocked(r);
        const count = CASES.filter((c) => caseAllowsRole(c, r)).length;
        return `<a class="role-card ${unlocked ? '' : 'locked'}" ${unlocked ? `href="#/start/${r.id}"` : ''}>
          <div class="role-card-head"><span class="role-pill big">${esc(r.short)}</span>${unlocked ? '' : `<span class="lock-note">${ICONS.lock} Level ${r.unlockLevel}</span>`}</div>
          <h3>${esc(r.name)}</h3>
          <p class="small">${esc(r.summary)}</p>
          <span class="muted small">${count} ${count === 1 ? 'Fall' : 'Fälle'}</span>
        </a>`;
      }).join('')}</div>
    </div>`, 'page');
}

function startCases(roleId) {
  const role = roleById(roleId);
  if (!role || !isRoleUnlocked(role)) return (location.hash = '#/start');
  const cases = CASES.filter((c) => caseAllowsRole(c, role));
  view(`${topbar(role.name, { back: '#/start' })}
    <div class="content">
      ${cases.length > 1 ? `<button class="btn primary block" data-random>${ICONS.play} Zufälliger Fall</button>` : ''}
      <div class="case-list">${cases.map((c) => caseRow(c, `#/einsatz/${c.id}/${role.id}`, role)).join('') || '<p class="muted">Für diese Rolle gibt es noch keine Fälle.</p>'}</div>
    </div>`, 'page');
  app.querySelector('[data-random]')?.addEventListener('click', () => {
    const c = cases[Math.floor(Math.random() * cases.length)];
    location.hash = `#/einsatz/${c.id}/${role.id}`;
  });
}

function caseRow(c, href, role) {
  const p = store.progress.cases[c.id];
  const rp = role ? p?.roles?.[role.id] : null;
  const solved = role ? rp?.solved : p?.solved;
  const best = role ? rp?.bestPct : p?.bestPct;
  return `<a class="case-row" ${href ? `href="${href}"` : ''}>
    <span class="case-status ${solved ? 'solved' : best !== undefined ? 'tried' : ''}">${solved ? ICONS.check : ICONS.flag}</span>
    <span class="case-main"><b>${esc(c.title)}</b><span class="muted small">${esc(c.keyword)} · ${esc(c.category)}</span></span>
    <span class="case-side">${best !== undefined ? `<b>${Math.round(best * 100)} %</b>` : '<span class="muted small">neu</span>'}</span>
  </a>`;
}

function briefing(caseId, roleId) {
  const c = caseById(caseId);
  const role = roleById(roleId);
  if (!c || !role || !isRoleUnlocked(role)) return (location.hash = '#/start');
  const ctx = resolveContext(c, role);
  const sys = store.settings.units;
  const p = c.patient;
  view(`${topbar('Einsatzmeldung', { back: `#/start/${role.id}` })}
    <div class="content narrow">
      <div class="dispatch">
        <div class="dispatch-head"><span>${role.rank >= 4 ? 'Alarmierung' : 'Lage'}</span><span>${esc(formatTimeOfDay(c.timeOfDay ?? '12:00', sys))}</span></div>
        <h2>${esc(c.keyword)}</h2>
        <p class="dispatch-loc">${esc(ctx.location ?? '')}</p>
        <p>${esc(ctx.text ?? '')}</p>
      </div>
      <div class="card">
        <h3>Deine Rolle: ${esc(role.name)}</h3>
        <p class="small">${esc(role.summary)}</p>
        <details><summary>Ausrüstung anzeigen</summary>${kitList(role)}</details>
      </div>
      <div class="card small muted">Patient: ${esc(p.name)}, ${p.age} Jahre, etwa ${formatWeight(p.weightKg, sys)}, ${formatHeight(p.heightCm, sys)}</div>
      <button class="btn primary block big" data-go>${ICONS.play} Einsatz beginnen</button>
    </div>`, 'page');
  app.querySelector('[data-go]').addEventListener('click', () => {
    activeCase = { run: new CaseRun(c, role, store.settings), cleanup: () => {} };
    location.hash = '#/fall';
  });
}

function kitList(role) {
  return `<ul class="kit-list">${role.kits.map((k) => `<li><b>${esc(KITS[k].name)}</b><span class="muted small">${KITS[k].items.map((i) => esc(i.name)).join(', ')}</span></li>`).join('')}</ul>`;
}

function caseView() {
  if (!activeCase) return (location.hash = '#/');
  app.className = 'case';
  app.innerHTML = '';
  const { run } = activeCase;
  activeCase.cleanup = mountCase(app, run, {
    onEnd(dx) {
      const ev = run.evaluate(dx);
      const xp = xpForResult(ev, run.c);
      const prog = store.recordRun(run.c.id, run.role.id, { pct: ev.pct, xp });
      lastResult = { run, ev, xp, prog, dx };
      activeCase = null;
      location.hash = '#/auswertung';
    },
    onAbort() {
      activeCase = null;
      location.hash = '#/';
    },
  });
}

function grade(pct) {
  if (pct >= 0.9) return 'Hervorragend';
  if (pct >= 0.75) return 'Gut gemacht';
  if (pct >= SOLVED_PCT) return 'Bestanden';
  if (pct >= 0.4) return 'Ausbaufähig';
  return 'Nicht bestanden';
}

function resultView() {
  if (!lastResult) return (location.hash = '#/');
  const { run, ev, xp, prog, dx } = lastResult;
  const c = run.c;
  const dxLabel = c.diagnosis?.options?.find((o) => o.id === dx)?.label ?? '-';
  const correctLabel = c.diagnosis?.options?.filter((o) => c.diagnosis.correct.includes(o.id)).map((o) => o.label).join(', ');
  const shown = ev.items.filter((i) => !i.penalty || i.points !== 0);
  view(`${topbar('Auswertung', { back: '#/' })}
    <div class="content narrow">
      <div class="result-hero ${ev.pct >= SOLVED_PCT ? 'pass' : 'fail'}">
        <div class="ring" style="--p:${Math.round(ev.pct * 100)}"><span>${Math.round(ev.pct * 100)} %</span></div>
        <div>
          <h2>${grade(ev.pct)}</h2>
          <p>${ev.score} von ${ev.max} Punkten · +${xp} XP</p>
          <p class="muted small">${esc(c.title)} · ${esc(run.role.name)} · Einsatzdauer ${Math.floor(run.clock / 60)} min ${run.clock % 60} s</p>
        </div>
      </div>
      ${prog.levelAfter > prog.levelBefore ? `<div class="card highlight">${ICONS.trophy}<div><b>Level ${prog.levelAfter} erreicht!</b>${prog.unlocked.map((r) => `<br>Neue Rolle freigeschaltet: ${esc(r.name)}`).join('')}</div></div>` : ''}
      <div class="card">
        <h3>Verdachtsdiagnose</h3>
        <p class="${ev.diagnosisCorrect ? 'ok-text' : 'bad-text'}">${ev.diagnosisCorrect ? 'Richtig' : 'Nicht richtig'}: ${esc(dxLabel)}</p>
        ${ev.diagnosisCorrect ? '' : `<p class="small">Richtig wäre: ${esc(correctLabel)}</p>`}
      </div>
      <div class="card">
        <h3>Bewertung</h3>
        <ul class="score-list">${shown.map((i) => `<li class="${i.penalty ? 'pen' : i.frac >= 1 ? 'ok' : i.frac > 0 ? 'part' : 'miss'}">
          <span>${esc(i.label)}${i.explain && i.frac < 1 ? `<br><span class="muted small">${esc(i.explain)}</span>` : ''}</span>
          <b>${i.penalty ? i.points : `${i.points}/${i.max}`}</b></li>`).join('')}</ul>
      </div>
      ${c.debrief ? `<div class="card">
        <h3>Nachbesprechung</h3>
        <p>${esc(c.debrief.summary)}</p>
        <ul>${(c.debrief.points ?? []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        ${c.debrief.lexikon?.length ? `<div class="chips">${c.debrief.lexikon.map((id) => lexById(id)).filter(Boolean).map((l) => `<a class="chip link-chip" href="#/lexikon/${l.id}">${esc(l.title)}</a>`).join('')}</div>` : ''}
      </div>` : ''}
      <div class="btn-row">
        <a class="btn ghost" href="#/">Hauptmenü</a>
        <a class="btn primary" href="#/einsatz/${c.id}/${run.role.id}">Nochmal spielen</a>
      </div>
    </div>`, 'page');
}

// ---------- Szenarien ----------
function scenarios() {
  const solved = CASES.filter((c) => store.progress.cases[c.id]?.solved).length;
  view(`${topbar('Szenarien')}
    <div class="content">
      <div class="stat-row">
        <div class="stat"><b>${CASES.length}</b><span>Szenarien</span></div>
        <div class="stat"><b>${solved}</b><span>gelöst</span></div>
        <div class="stat"><b>${store.progress.runs}</b><span>Einsätze</span></div>
      </div>
      <h2 class="section">Alle Szenarien</h2>
      <div class="case-list">${CASES.map((c) => {
        const roles = c.roles.map((id) => roleById(id)).filter(Boolean);
        const p = store.progress.cases[c.id];
        return `<div class="case-row static">
          <span class="case-status ${p?.solved ? 'solved' : p ? 'tried' : ''}">${p?.solved ? ICONS.check : ICONS.flag}</span>
          <span class="case-main"><b>${esc(c.title)}</b><span class="muted small">${esc(c.keyword)} · ${esc(c.category)}</span>
            <span class="role-dots">${roles.map((r) => `<span class="role-pill ${p?.roles?.[r.id]?.solved ? 'solved' : ''}" title="${esc(r.name)}">${esc(r.short)}</span>`).join('')}</span>
          </span>
          <span class="case-side">${p ? `<b>${Math.round(p.bestPct * 100)} %</b><span class="muted small">${p.runs}x</span>` : '<span class="muted small">offen</span>'}</span>
        </div>`;
      }).join('')}</div>
      <h2 class="section">Advancements</h2>
      <div class="card placeholder small-ph">${ICONS.trophy}<div><b>Kommen in Rescue Comes First 2.0</b><p class="muted small">Erfolge für besondere Leistungen, z. B. Reanimationen ohne Unterbrechung oder alle Fälle einer Rolle gelöst.</p></div></div>
    </div>`, 'page');
}

// ---------- Qualifikationen ----------
function qualifications() {
  view(`${topbar('Qualifikationen')}
    <div class="content">
      <p class="muted">Kurse und Ausbildungen, die man in Berlin tatsächlich machen kann, von der Ersten Hilfe bis zum Notfallsanitäter. Daneben steht, welcher Rolle im Spiel sie entsprechen.</p>
      ${QUALIFICATION_GROUPS.map((g) => `<h2 class="section">${esc(g.name)}</h2>
        ${g.intro ? `<p class="muted small group-intro">${esc(g.intro)}</p>` : ''}
        <div class="list">${g.items.map((q) => {
          const role = roleById(q.role);
          return `<a class="list-row" href="#/qualifikationen/${q.id}">
            <span class="case-main"><b>${esc(q.name)}</b><span class="muted small">${esc(q.duration)}</span></span>
            <span class="role-pill" title="Rolle im Spiel: ${esc(role?.name ?? '')}">${esc(role?.short ?? '')}</span>
            ${ICONS.chevron}
          </a>`;
        }).join('')}</div>`).join('')}
      <p class="muted small">Angaben ohne Gewähr, Umfang und Kosten unterscheiden sich je nach Anbieter. Notarzt und weitere ärztliche Qualifikationen sind nicht Teil des Spiels.</p>
    </div>`, 'page');
}

function qualificationDetail(id) {
  const q = QUALIFICATION_GROUPS.flatMap((g) => g.items).find((x) => x.id === id);
  if (!q) return (location.hash = '#/qualifikationen');
  const role = roleById(q.role);
  const row = (label, value) => (value ? `<div class="fact"><span class="muted small">${label}</span><span>${esc(value)}</span></div>` : '');
  view(`${topbar(q.name, { back: '#/qualifikationen' })}
    <div class="content narrow">
      ${q.aka ? `<p class="muted">Auch: ${esc(q.aka)}</p>` : ''}
      <div class="card facts">
        ${row('Umfang', q.duration)}
        ${row('Voraussetzungen', q.requirements)}
        ${row('Für wen', q.target)}
        ${row('Anbieter (Beispiele)', q.providers)}
      </div>
      ${q.note ? `<div class="card highlight small">${ICONS.info}<div>${esc(q.note)}</div></div>` : ''}
      <div class="card"><h3>Inhalte</h3><ul>${q.contents.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <div class="card"><h3>Wofür</h3><p>${esc(q.use)}</p></div>
      ${role ? `<div class="card"><h3>Im Spiel: ${esc(role.name)}</h3>
        <p class="small">${esc(role.summary)}</p>
        <p class="small">${isRoleUnlocked(role) ? 'Freigeschaltet.' : `Wird ab Level ${role.unlockLevel} freigeschaltet.`}</p>
        <details><summary>Ausrüstung</summary>${kitList(role)}</details>
      </div>` : ''}
    </div>`, 'page');
}

// ---------- Einstellungen ----------
function settings() {
  const s = store.settings;
  const li = levelInfo(store.progress.xp);
  const solved = CASES.filter((c) => store.progress.cases[c.id]?.solved).length;
  const seg = (name, options, value) =>
    `<div class="segmented" data-setting="${name}">${options.map(([v, l]) => `<button class="${v === value ? 'active' : ''}" data-value="${v}">${esc(l)}</button>`).join('')}</div>`;
  view(`${topbar('Einstellungen')}
    <div class="content narrow">
      <h2 class="section">Fortschritt</h2>
      <div class="card">
        ${levelBar()}
        <div class="stat-row compact">
          <div class="stat"><b>${store.progress.xp}</b><span>XP gesamt</span></div>
          <div class="stat"><b>${solved}/${CASES.length}</b><span>Fälle gelöst</span></div>
          <div class="stat"><b>${store.progress.runs}</b><span>Einsätze</span></div>
        </div>
        <ul class="unlock-list">${ROLES.map((r) => `<li class="${li.level >= r.unlockLevel ? 'ok' : ''}"><span class="role-pill">${esc(r.short)}</span>${esc(r.name)}<span class="muted small">Level ${r.unlockLevel}</span></li>`).join('')}</ul>
      </div>

      <h2 class="section">Design</h2>
      <div class="card">${seg('theme', [['system', 'System'], ['light', 'Hell'], ['dark', 'Dunkel']], s.theme)}</div>

      <h2 class="section">Maßeinheiten</h2>
      <div class="card">
        <div class="radio-list" data-setting="units">${UNIT_SYSTEMS.map((u) => `<button class="radio-row ${u.id === s.units ? 'active' : ''}" data-value="${u.id}"><span class="radio"></span><span><b>${esc(u.name)}</b><span class="muted small">${esc(u.desc)}</span></span></button>`).join('')}</div>
      </div>

      <h2 class="section">Spiel</h2>
      <div class="card">
        <label class="switch-row"><span>Dauer der Maßnahmen anzeigen</span><input type="checkbox" data-toggle="showDurations" ${s.showDurations ? 'checked' : ''}></label>
        <label class="switch-row"><span>Vibration</span><input type="checkbox" data-toggle="vibration" ${s.vibration ? 'checked' : ''}></label>
        <label class="switch-row"><span>Testmodus: alle Rollen freischalten</span><input type="checkbox" data-toggle="unlockAll" ${s.unlockAll ? 'checked' : ''}></label>
      </div>

      <h2 class="section">Daten</h2>
      <div class="card"><button class="btn danger block" data-reset>Fortschritt zurücksetzen</button></div>
      <p class="footer-note">Rescue Comes First ${VERSION}. Lernspiel ohne Gewähr. Medizinische Inhalte orientieren sich an den ERC-Leitlinien und sind vereinfacht. Im Ernstfall immer 112 anrufen.</p>
    </div>`, 'page');

  app.querySelectorAll('[data-setting] [data-value]').forEach((b) =>
    b.addEventListener('click', () => {
      store.setSetting(b.parentElement.dataset.setting, b.dataset.value);
      applyTheme();
      settings();
    }),
  );
  app.querySelectorAll('[data-toggle]').forEach((i) =>
    i.addEventListener('change', () => {
      store.setSetting(i.dataset.toggle, i.checked);
      if (i.dataset.toggle === 'unlockAll') toast(i.checked ? 'Alle Rollen freigeschaltet' : 'Testmodus aus');
    }),
  );
  app.querySelector('[data-reset]').addEventListener('click', async () => {
    if (await confirmSheet('Fortschritt zurücksetzen?', 'Level, XP und gelöste Fälle werden gelöscht. Einstellungen bleiben erhalten.', 'Zurücksetzen')) {
      const keep = { ...store.settings };
      store.reset();
      Object.entries(keep).forEach(([k, v]) => store.setSetting(k, v));
      toast('Fortschritt zurückgesetzt');
      settings();
    }
  });
}

// ---------- Lexikon ----------
function lexikon() {
  view(`${topbar('Lexikon')}
    <div class="content">
      <div class="search">${ICONS.search}<input type="search" placeholder="Suchen, z. B. AED, GCS, NEF" value="${esc(lexQuery)}" data-q></div>
      <div class="filter-chips">
        <button class="chip ${lexCat === '' ? 'active' : ''}" data-c="">Alle</button>
        ${LEX_CATEGORIES.map((c) => `<button class="chip ${lexCat === c ? 'active' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}
      </div>
      <div class="list" data-results></div>
    </div>`, 'page');
  const renderResults = () => {
    const q = lexQuery.trim().toLowerCase();
    const items = LEXIKON.filter((l) => (!lexCat || l.cat === lexCat) && (!q || `${l.title} ${l.summary} ${l.body.join(' ')}`.toLowerCase().includes(q)));
    app.querySelector('[data-results]').innerHTML = items.length
      ? items.map((l) => `<a class="list-row" href="#/lexikon/${l.id}"><span class="case-main"><b>${esc(l.title)}</b><span class="muted small">${esc(l.summary)}</span></span>${ICONS.chevron}</a>`).join('')
      : '<p class="muted">Keine Einträge gefunden.</p>';
  };
  app.querySelector('[data-q]').addEventListener('input', (e) => {
    lexQuery = e.target.value;
    renderResults();
  });
  app.querySelectorAll('[data-c]').forEach((b) =>
    b.addEventListener('click', () => {
      lexCat = b.dataset.c;
      app.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('active', x === b));
      renderResults();
    }),
  );
  renderResults();
}

function lexikonEntry(id) {
  const l = lexById(id);
  if (!l) return (location.hash = '#/lexikon');
  view(`${topbar(l.title, { back: '#/lexikon' })}
    <div class="content narrow">
      <span class="chip">${esc(l.cat)}</span>
      <p class="lead">${esc(l.summary)}</p>
      <div class="card prose">${richText(l.body)}</div>
    </div>`, 'page');
}

// ---------- Start ----------
applyTheme();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
window.addEventListener('hashchange', router);
router();

if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
