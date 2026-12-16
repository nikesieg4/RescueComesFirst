// Spielbildschirm für einen laufenden Fall.
import { CATEGORIES, actionLabel } from './data/actions.js';
import { UNITS, unitById } from './data/units.js';
import { RHYTHMS } from './engine.js';
import { startEcg } from './ecg.js';
import { ICONS } from './icons.js';
import { formatClock, formatVital, VITAL_NAMES } from './measure.js';
import { patientSvg } from './patient.js';
import { store } from './store.js';
import { confirmSheet, esc, openSheet, vibrate } from './ui.js';

export function mountCase(root, run, { onEnd, onAbort }) {
  let cat = 'einsatz';
  let recent = run.log.slice();
  const sys = () => store.settings.units;
  const sexLabel = { m: 'männlich', w: 'weiblich', d: 'divers' };

  root.innerHTML = `<div class="case-screen">
    <header class="case-bar">
      <button class="icon-btn" data-act="menu" aria-label="Einsatzmenü">${ICONS.close}</button>
      <div class="case-bar-title">
        <span class="role-pill">${esc(run.role.short)}</span>
        <span class="case-bar-name">${esc(run.c.title)}</span>
      </div>
      <div class="clock" aria-label="Einsatzzeit">${ICONS.clock}<span data-ref="clock"></span></div>
      <button class="icon-btn" data-act="log" aria-label="Einsatzprotokoll">${ICONS.doc}</button>
    </header>
    <div class="case-grid">
      <section class="case-left">
        <div class="card patient-card" data-ref="patient"></div>
        <div class="monitor" data-ref="monitor">
          <div class="ecg-wrap" data-ref="ecgwrap" hidden><span class="ecg-label" data-ref="ecglabel"></span><canvas data-ref="ecg"></canvas></div>
          <div class="aed-panel" data-ref="aed" hidden></div>
          <div class="vitals" data-ref="vitals"></div>
        </div>
        <div class="units-strip" data-ref="units"></div>
        <div class="card feed" data-ref="feed" aria-live="polite"></div>
      </section>
      <section class="case-right">
        <button class="last-result" data-act="log" data-ref="last" hidden></button>
        <nav class="cat-tabs" data-ref="tabs"></nav>
        <h2 class="cat-title" data-ref="cattitle"></h2>
        <div class="action-grid" data-ref="actions"></div>
      </section>
    </div>
  </div>`;

  const $ = (r) => root.querySelector(`[data-ref="${r}"]`);
  let stopEcg = null;

  function renderPatient() {
    const p = run.c.patient;
    const chips = [];
    const f = run.flags;
    if (f.has('cpr_running') && run.state.arrest) chips.push(['HLW läuft', 'red']);
    if (f.has('aed_attached')) chips.push([run.role.rank >= 4 ? 'Defi-Pads' : 'AED angeschlossen', 'red']);
    if (f.has('airway_open')) chips.push(['Atemweg frei', '']);
    if (f.has('airway_secured')) chips.push(['Larynxtubus', '']);
    if (f.has('oxygen')) chips.push(['O2 15 l/min', 'blue']);
    if (f.has('access')) chips.push(['Zugang', 'blue']);
    if (f.has('pos_recovery')) chips.push(['Stabile Seitenlage', '']);
    if (f.has('pos_upper')) chips.push(['Oberkörper hoch', '']);
    if (f.has('pos_shock')) chips.push(['Beine hoch', '']);
    if (f.has('warmth')) chips.push(['Wärmeerhalt', '']);
    if (f.has('vomit')) chips.push(['Erbrochenes', 'red']);
    $('patient').innerHTML = `
      <div class="patient-head">
        <div>
          <strong>${esc(p.name)}</strong>
          <span class="muted">${p.age} Jahre, ${sexLabel[p.sex] ?? ''}</span>
        </div>
        <span class="state-pill ${run.state.arrest ? 'bad' : 'ok'}">${esc(run.state.label)}</span>
      </div>
      ${patientSvg(run)}
      <p class="look">${esc(run.state.look)}</p>
      <div class="chips">${chips.map(([t, c]) => `<span class="chip ${c}">${esc(t)}</span>`).join('')}</div>`;
  }

  function liveValue(key) {
    const m = run.monitors;
    const live =
      (key === 'hr' && (m.has('ecg') || m.has('spo2'))) ||
      (key === 'spo2' && m.has('spo2')) ||
      ((key === 'etco2' || key === 'rr') && m.has('etco2'));
    if (live) return { value: run.vitalValue(key), live: true };
    const meas = run.measured[key];
    if (meas) return { value: meas.value, live: false, t: meas.t };
    return null;
  }

  function renderMonitor() {
    const showEcg = run.monitors.has('ecg');
    $('ecgwrap').hidden = !showEcg;
    if (showEcg) {
      $('ecglabel').textContent = `II  ${RHYTHMS[run.state.rhythm] ?? ''}`;
      if (!stopEcg) {
        stopEcg = startEcg($('ecg'), () => ({
          rhythm: run.state.rhythm,
          hr: run.state.vitals?.hr,
          cpr: run.state.arrest && run.flags.has('cpr_running'),
        }));
      }
    }
    const aed = $('aed');
    aed.hidden = !run.flags.has('aed_attached');
    if (!aed.hidden) {
      const adv = run.flags.has('shock_advised');
      aed.className = `aed-panel ${adv ? 'shock' : ''}`;
      aed.innerHTML = `<span class="aed-title">${run.role.rank >= 4 ? 'DEFI' : 'AED'}</span><span>${adv ? 'Schock empfohlen' : 'Bereit. Analyse starten, wenn erforderlich.'}</span><span class="aed-count">Schocks: ${run.tagCount.shock ?? 0}</span>`;
    }
    const keys = ['hr', 'spo2', 'bp', 'rr', 'etco2', 'bz', 'temp', 'gcs'];
    const short = { hr: 'HF', spo2: 'SpO2', bp: 'NIBP', rr: 'AF', etco2: 'etCO2', bz: 'BZ', temp: 'Temp', gcs: 'GCS' };
    const anyVital = keys.some((k) => liveValue(k));
    $('vitals').hidden = !anyVital;
    $('monitor').hidden = !anyVital && aed.hidden && !showEcg;
    $('vitals').innerHTML = keys
      .map((k) => {
        const v = liveValue(k);
        const fv = v ? formatVital(k, v.value, sys()) : null;
        return `<div class="vital v-${k} ${v ? '' : 'empty'}" title="${VITAL_NAMES[k]}">
          <span class="vital-key">${short[k]}${v?.live ? '<i class="live-dot"></i>' : ''}</span>
          <span class="vital-val">${fv ? esc(fv.value) : '--'}</span>
          <span class="vital-unit">${fv ? esc(fv.unit) : ''}${v && !v.live ? ` · ${formatClock(v.t)}` : ''}</span>
        </div>`;
      })
      .join('');
  }

  function renderUnits() {
    if (!run.alarms.length) {
      $('units').innerHTML = `<span class="muted small">${run.role.rank >= 4 ? 'Keine weiteren Einsatzmittel alarmiert.' : 'Noch kein Notruf abgesetzt.'}</span>`;
      return;
    }
    $('units').innerHTML = run.alarms
      .map((a) => {
        const u = unitById(a.unit);
        const txt = a.arrived ? 'vor Ort' : `in ${formatClock(a.arrivesAt - run.clock)}`;
        return `<span class="unit-chip ${a.arrived ? 'arrived' : ''}">${ICONS.truck}<b>${esc(u.name)}</b> ${txt}</span>`;
      })
      .join('');
  }

  function renderFeed() {
    const items = recent.slice().reverse();
    $('feed').innerHTML = `<div class="feed-head"><span>Befunde und Ereignisse</span><button class="link" data-act="log">Protokoll</button></div>` +
      (items.length
        ? items
            .map(
              (e) => `<div class="feed-item ${e.kind} ${e.tone ?? ''}">
          <span class="feed-time">${formatClock(e.t)}</span>
          <div>${e.kind === 'action' ? `<b>${esc(e.text)}</b><br>${esc(e.result ?? '')}` : esc(e.text)}</div>
        </div>`,
            )
            .join('')
        : '<p class="muted">Wähle eine Maßnahme.</p>');
  }

  function renderLast() {
    const e = recent[recent.length - 1];
    const el = $('last');
    el.hidden = !e;
    if (!e) return;
    const important = recent.find((x) => x.tone === 'alert' || x.tone === 'good') ?? e;
    el.className = `last-result ${important.tone ?? ''}`;
    el.innerHTML = `<span class="feed-time">${formatClock(important.t)}</span><span>${important.kind === 'action' ? `<b>${esc(important.text)}:</b> ${esc(important.result ?? '')}` : esc(important.text)}${recent.length > 1 ? ` <span class="more">+${recent.length - 1}</span>` : ''}</span>`;
  }

  function renderActions() {
    const avail = run.availableActions();
    const cats = CATEGORIES.filter((c) => avail.some((a) => a.action.cat === c.id));
    if (!cats.some((c) => c.id === cat)) cat = cats[0]?.id;
    $('tabs').innerHTML = cats
      .map((c) => `<button class="cat-tab ${c.id === cat ? 'active' : ''} cat-${c.id}" data-cat="${c.id}">${esc(c.short)}</button>`)
      .join('');
    $('cattitle').textContent = CATEGORIES.find((c) => c.id === cat)?.name ?? '';
    const showDur = store.settings.showDurations;
    $('actions').innerHTML = avail
      .filter((a) => a.action.cat === cat)
      .map(
        ({ action, enabled, reason }) => `<button class="action-btn" data-action="${action.id}" ${enabled ? '' : 'disabled'}>
          <span class="action-label">${esc(actionLabel(action, run.role))}</span>
          <span class="action-meta">${enabled ? (showDur ? `${action.dur} s` : '') : `${ICONS.lock}${esc(reason ?? '')}`}</span>
        </button>`,
      )
      .join('');
  }

  function renderAll() {
    $('clock').textContent = formatClock(run.clock);
    renderPatient();
    renderMonitor();
    renderUnits();
    renderFeed();
    renderLast();
    renderActions();
  }

  async function doAction(id) {
    const action = run.availableActions().find((a) => a.action.id === id)?.action;
    if (!action) return;
    let opts = { label: actionLabel(action, run.role) };
    if (action.effect === 'alarm') {
      const units = await alarmSheet();
      if (!units) return;
      opts.units = units;
    }
    if (action.effect === 'end') {
      const ok = await confirmSheet(action.endType === 'transport' ? 'Transport beginnen?' : 'Patient übergeben?', 'Damit endet der Fall. Danach wählst du deine Verdachtsdiagnose.', 'Ja, Fall beenden');
      if (!ok) return;
    }
    const entries = run.perform(id, opts);
    recent = entries;
    if (action.tags?.includes('shock')) vibrate([60, 40, 120]);
    else vibrate(10);
    renderAll();
    root.querySelector('.case-left').scrollTo?.({ top: 0 });
    if (run.ended) {
      const dx = await diagnosisSheet();
      cleanup();
      onEnd(dx);
    }
  }

  function alarmSheet() {
    const already = new Set(run.alarms.map((a) => a.unit));
    const list = UNITS.filter((u) => u.id !== run.role.vehicle);
    const title = run.role.rank >= 4 ? 'Nachalarmierung' : 'Notruf 112';
    const intro = run.role.rank >= 4 ? 'Welche Einsatzmittel forderst du über die Leitstelle nach?' : 'Du meldest den Notfall der Leitstelle. Welche Hilfe wird gebraucht?';
    return openSheet(
      `<h2>${title}</h2><p class="muted">${intro}</p>
      <div class="unit-list">${list
        .map(
          (u) => `<label class="unit-option ${already.has(u.id) ? 'disabled' : ''}">
            <input type="checkbox" value="${u.id}" ${already.has(u.id) ? 'disabled checked' : ''}>
            <span><b>${esc(u.name)}</b> ${esc(u.long)}</span>
            <span class="muted small">${already.has(u.id) ? 'bereits alarmiert' : `ca. ${Math.round((run.ctx.eta?.[u.id] ?? u.eta) / 60)} min`}</span>
          </label>`,
        )
        .join('')}</div>
      <div class="sheet-actions"><button class="btn ghost" data-close="">Abbrechen</button><button class="btn primary" data-send>Alarmieren</button></div>`,
      {
        onMount(sheet, close) {
          sheet.querySelector('[data-send]').addEventListener('click', () => {
            const units = [...sheet.querySelectorAll('input:checked:not(:disabled)')].map((i) => i.value);
            close(units.join(','));
          });
        },
      },
    ).then((v) => (v === null ? null : v ? v.split(',') : []));
  }

  function diagnosisSheet() {
    const opts = run.c.diagnosis?.options ?? [];
    return openSheet(
      `<h2>Verdachtsdiagnose</h2><p class="muted">Was ist deiner Meinung nach die Ursache für den Notfall?</p>
      <div class="dx-list">${opts.map((o) => `<button class="dx-option" data-close="${o.id}">${esc(o.label)}</button>`).join('')}</div>`,
      { dismissable: false },
    );
  }

  function showLog() {
    openSheet(`<div class="sheet-head"><h2>Einsatzprotokoll</h2><button class="icon-btn" data-close="">${ICONS.close}</button></div>
      <div class="log-list">${run.log
        .map(
          (e) => `<div class="feed-item ${e.kind} ${e.tone ?? ''}"><span class="feed-time">${formatClock(e.t)}</span>
          <div>${e.kind === 'action' ? `<b>${esc(e.text)}</b><br>${esc(e.result ?? '')}` : esc(e.text)}</div></div>`,
        )
        .join('')}</div>`);
  }

  async function showMenu() {
    const v = await openSheet(`<h2>Einsatz</h2>
      <p><b>${esc(run.c.keyword)}</b><br><span class="muted">${esc(run.ctx.location ?? '')}</span></p>
      <p class="small">${esc(run.ctx.text ?? '')}</p>
      <div class="sheet-actions"><button class="btn danger" data-close="abort">Einsatz abbrechen</button><button class="btn primary" data-close="">Weiter</button></div>`);
    if (v === 'abort' && (await confirmSheet('Einsatz abbrechen?', 'Der Fall wird nicht gewertet.', 'Abbrechen', 'Weiterspielen'))) {
      cleanup();
      onAbort();
    }
  }

  const onClick = (e) => {
    const t = e.target.closest('[data-action],[data-cat],[data-act]');
    if (!t || t.disabled) return;
    if (t.dataset.cat) {
      cat = t.dataset.cat;
      renderActions();
      $('actions').scrollTop = 0;
    } else if (t.dataset.action) doAction(t.dataset.action);
    else if (t.dataset.act === 'log') showLog();
    else if (t.dataset.act === 'menu') showMenu();
  };
  root.addEventListener('click', onClick);

  function cleanup() {
    root.removeEventListener('click', onClick);
    stopEcg?.();
    stopEcg = null;
  }

  renderAll();
  return cleanup;
}
