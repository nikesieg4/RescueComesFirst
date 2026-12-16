import { ICONS } from './icons.js';
import { store } from './store.js';

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function topbar(title, { back = '#/', right = '' } = {}) {
  return `<header class="topbar">
    <a class="icon-btn" href="${back}" aria-label="Zurück">${ICONS.back}</a>
    <h1>${esc(title)}</h1>
    <div class="topbar-right">${right}</div>
  </header>`;
}

// Modaler Dialog als Bottom-Sheet (Handy) bzw. zentriert (Tablet).
// content: HTML; die Promise wird mit dem data-value des geklickten [data-close]-Elements aufgelöst.
export function openSheet(content, { onMount, dismissable = true } = {}) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'sheet-backdrop';
    wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${content}</div>`;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('open'));
    const close = (value) => {
      wrap.classList.remove('open');
      setTimeout(() => wrap.remove(), 200);
      resolve(value);
    };
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap && dismissable) return close(null);
      const btn = e.target.closest('[data-close]');
      if (btn) close(btn.dataset.close === '' ? null : btn.dataset.close);
    });
    onMount?.(wrap.querySelector('.sheet'), close);
  });
}

export function confirmSheet(title, text, okLabel = 'OK', cancelLabel = 'Abbrechen') {
  return openSheet(`<h2>${esc(title)}</h2><p>${esc(text)}</p>
    <div class="sheet-actions"><button class="btn ghost" data-close="">${esc(cancelLabel)}</button><button class="btn primary" data-close="ok">${esc(okLabel)}</button></div>`).then((v) => v === 'ok');
}

export function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, 2600);
}

export function vibrate(pattern = 15) {
  if (store.settings.vibration && navigator.vibrate) navigator.vibrate(pattern);
}

export function applyTheme() {
  const theme = store.settings.theme;
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0F141A' : '#F2F4F7');
}

// Fließtext aus dem Lexikon/Fällen: Zeilen mit "- " werden zu Listen
export function richText(paragraphs) {
  let html = '';
  let inList = false;
  for (const p of paragraphs) {
    if (p.startsWith('- ')) {
      if (!inList) html += '<ul>';
      inList = true;
      html += `<li>${esc(p.slice(2))}</li>`;
    } else {
      if (inList) html += '</ul>';
      inList = false;
      html += `<p>${esc(p)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}
