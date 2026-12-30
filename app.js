'use strict';
/* =========================================================
   RLNEX — music • notes • game cards • clips • profile
   Everything is stored locally (localStorage for data,
   IndexedDB for files like mp3 / images / videos).
   ========================================================= */

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = t => { if (!isFinite(t)) return '0:00'; t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const I = {
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  note: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h4"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11.5" r="1"/><circle cx="18.5" cy="14" r="1"/>',
  clip: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
  next: '<path d="M6 5l10 7-10 7z" fill="currentColor" stroke="none"/><rect x="17" y="5" width="2.6" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  prev: '<path d="M18 5L8 12l10 7z" fill="currentColor" stroke="none"/><rect x="4.4" y="5" width="2.6" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  repeat1: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/><path d="M11 10h1v4"/>',
  heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21.7l8.8-8.7a5.2 5.2 0 0 0 0-7.4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  grip: '<circle cx="9" cy="6" r="1.3" fill="currentColor"/><circle cx="15" cy="6" r="1.3" fill="currentColor"/><circle cx="9" cy="12" r="1.3" fill="currentColor"/><circle cx="15" cy="12" r="1.3" fill="currentColor"/><circle cx="9" cy="18" r="1.3" fill="currentColor"/><circle cx="15" cy="18" r="1.3" fill="currentColor"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  keyi: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  pin: '<path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4z"/>',
  list: '<path d="M4 6h12M4 12h12M4 18h8M19 15v6M16 18h6"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  speed: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  queue: '<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 14l4 3-4 3z" fill="currentColor"/>',
  sort: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',
  discord: '<path d="M8 9.5c2.7-1 5.3-1 8 0M7.5 15.5c3 1.2 6 1.2 9 0M8.5 7L7 5.5A14 14 0 0 0 3.5 7C2 11 2 15 3 18.5c1.5 1 3 1.7 4.5 2l1-2M15.5 7L17 5.5A14 14 0 0 1 20.5 7C22 11 22 15 21 18.5c-1.5 1-3 1.7-4.5 2l-1-2"/>'
};
const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

/* ---------- IndexedDB for big files ---------- */
const idb = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('rlnex', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('files', mode);
      const q = fn(t.objectStore('files'));
      t.oncomplete = () => res(q.result);
      t.onerror = () => rej(t.error);
    });
  };
  return {
    put: (k, v) => tx('readwrite', s => s.put(v, k)),
    get: k => tx('readonly', s => s.get(k)),
    del: k => tx('readwrite', s => s.delete(k))
  };
})();
const urls = new Map();
async function fileUrl(id) {
  if (!id) return null;
  if (urls.has(id)) return urls.get(id);
  const b = await idb.get(id);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  urls.set(id, u);
  return u;
}
async function storeFile(blob) { const id = uid(); await idb.put(id, blob); return id; }
async function dropFile(id) { if (!id) return; urls.delete(id); try { await idb.del(id); } catch { } }

/* ---------- state ---------- */
const KEY = 'rlnex.v1';
const defaults = () => ({
  tab: 'home', theme: 'dark',
  profile: { name: '', avatar: null, accent: '#7c5cff' },
  songs: [], playlists: [], vol: 0.85, boost: 1, npView: 'flow', shuffle: false, repeat: 'all', speed: 1,
  bg: { mode: 'file', fileId: null, blur: 14, dim: 48, glass: 16, auto: true, motion: true },
  notes: [], games: [], clipLists: [],
  vault: { pin: false, salt: null, check: null, items: [] }
});
let S;
try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = defaults(); }
S.bg = Object.assign(defaults().bg, S.bg || {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Storage is full'); } if (typeof cloudChanged === 'function') cloudChanged(); };
/* ---------- app info (edit this block to update the About page) ---------- */
const APP = {
  name: 'RLNEX', version: '2.2.0', codename: 'SPECIAL UPDATE', updated: '2026-12-29',
  dev: 'ETKYOX', discord: 'etk_lohn23',
  platforms: 'Web • PC • Android',
  notes: [
    ['2.2.0', '2026-12-29', ['Video backgrounds: give any song its own looping video in Now Playing, with blur, darken and zoom sliders (optional, can be turned off in Profile)', 'Pick a title font for each song', 'Redesigned Edit song window']],
    ['2.1.0', '2026-12-29', ['Backup codes vault: save recovery codes for Gmail, games and more, tick them off as you use them, and save them as a .txt file', 'Add a song from a direct audio link (it is downloaded and kept on your device)', 'Songs now fade out and in when you switch or close the player', 'Social links on your profile with icons (YouTube, Spotify, TikTok, Roblox and more)', 'Closing the player now makes it disappear cleanly; Now Playing title is centered', 'Updated credits: ETKYOX (add me: etk_lohn23)']],
    ['2.0.0', '2026-12-27', ['Cover-flow player: swipe through your songs in Now Playing, like a record shelf', 'Profile banner, status, bio, 14 name fonts, name effects and 3 layouts', 'Brand-new Notes and Game Card editors with live preview and ANY color you want', 'How-to guide, including legal ways to get mp3 files', 'A centered, tidy Now Playing screen']],
    ['1.2.0', '2026-12-19', ['About & credits page (version, last update, developer + Discord)', 'Sound booster — push the volume up to 300%', 'Close music — fully stop and dismiss the player, not just pause', 'Pick ANY color for the app (color wheel + hex code), plus a custom glow color', 'Check for updates button']],
    ['1.1.0', null, ['Photo background (BG) with blur, dim, glass and auto colors', 'Home dashboard, queue, sleep timer, speed, sorting', 'Cloud accounts — open your saves on any device with your username']],
    ['1.0.0', null, ['Music player with animated waveform', 'Creative notes, game cards with memory photos, replay clip lists', 'Profile with encrypted account vault, dark / light mode']]
  ]
};
const ACCENTS = ['#7c5cff', '#00b8ff', '#00e0a0', '#ffb020', '#ff4f7b', '#ff6a3d', '#b04fff'];
const GRADS = [
  'linear-gradient(135deg,#7c5cff,#4f7cff)', 'linear-gradient(135deg,#ff4f7b,#ff8a4f)', 'linear-gradient(135deg,#00c9a7,#0a84ff)',
  'linear-gradient(135deg,#ffb020,#ff5f6d)', 'linear-gradient(135deg,#b04fff,#ff4fa3)', 'linear-gradient(135deg,#1f2a44,#3b4a7a)',
  'linear-gradient(135deg,#11998e,#38ef7d)', 'linear-gradient(135deg,#232526,#5b5f66)'
];

const BG = { url: null, src: 'none', palette: null, owned: null };
function applyTheme() {
  const sys = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  const t = S.theme === 'system' ? sys : S.theme;
  const root = document.documentElement;
  root.dataset.theme = t;
  let a = S.profile.accent || '#7c5cff', a2 = S.profile.accent2 || '#00e0c6';
  if (BG.url && S.bg.auto && BG.palette) { a = BG.palette.a; a2 = BG.palette.b; }
  root.style.setProperty('--accent', a);
  root.style.setProperty('--accent2', a2);
  root.style.setProperty('--bgblur', S.bg.blur + 'px');
  root.style.setProperty('--glass', S.bg.glass + 'px');
  root.style.setProperty('--dim1', S.bg.dim + '%');
  root.style.setProperty('--dim2', Math.min(96, S.bg.dim + 24) + '%');
  document.body.classList.toggle('has-bg', !!BG.url);
  document.body.classList.toggle('calm', !S.bg.motion);
  $('meta[name=theme-color]').content = t === 'dark' ? '#07060d' : '#f3f2fa';
}
applyTheme();
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyTheme);

/* ---------- ui helpers ---------- */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
function pick(accept, multiple = false) {
  return new Promise(res => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept; i.multiple = multiple;
    i.onchange = () => res([...i.files]);
    i.click();
  });
}
async function shrink(file, max = 1600) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', 0.86));
  } catch { return file; }
}
function hydrate(root = document) {
  $$('[data-fid]', root).forEach(el => {
    fileUrl(el.dataset.fid).then(u => { if (u) { el.style.backgroundImage = `url("${u}")`; el.classList.add('has'); } });
  });
  $$('[data-vfid]', root).forEach(v => {
    fileUrl(v.dataset.vfid).then(u => { if (u) v.src = v.dataset.thumb ? u + '#t=0.6' : u; });
  });
}
function modal(html, opts = {}) {
  const bg = document.createElement('div');
  bg.className = 'mbg ' + (opts.cls || '');
  bg.innerHTML = `<div class="modal">${html}</div>`;
  $('#modals').append(bg);
  requestAnimationFrame(() => bg.classList.add('on'));
  const close = () => { bg.classList.remove('on'); setTimeout(() => bg.remove(), 320); opts.onClose?.(); };
  bg._close = close;
  bg.addEventListener('pointerdown', e => { if (e.target === bg) close(); });
  hydrate(bg);
  return { bg, el: bg.firstElementChild, close };
}
const askConfirm = (msg, yes = 'Delete') => new Promise(res => {
  const m = modal(`<h3>${esc(msg)}</h3><div class="mfoot"><button class="btn" data-x="0">Cancel</button><button class="btn prime" data-x="1">${yes}</button></div>`);
  m.el.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { m.close(); res(b.dataset.x === '1'); } });
  m.bg.addEventListener('pointerdown', e => { if (e.target === m.bg) res(false); });
});

/* drag-to-reorder (works with mouse + touch) */
function sortable(box, handle, done) {
  box.onpointerdown = e => {
    const h = e.target.closest(handle); if (!h) return;
    const it = h.closest('[data-id]'); if (!it) return;
    e.preventDefault(); h.setPointerCapture(e.pointerId);
    const grab = e.clientY - it.getBoundingClientRect().top;
    it.classList.add('drag');
    const move = ev => {
      it.style.transform = 'none';
      const nat = it.getBoundingClientRect();
      const want = ev.clientY - grab;
      it.style.transform = `translateY(${want - nat.top}px) scale(1.02)`;
      const mid = want + nat.height / 2;
      const prev = it.previousElementSibling, next = it.nextElementSibling;
      if (prev) { const r = prev.getBoundingClientRect(); if (mid < r.top + r.height / 2) { box.insertBefore(it, prev); } }
      if (next) { const r = next.getBoundingClientRect(); if (mid > r.top + r.height / 2) { box.insertBefore(next, it); } }
      it.style.transform = 'none';
      const n2 = it.getBoundingClientRect();
      it.style.transform = `translateY(${want - n2.top}px) scale(1.02)`;
    };
    const up = () => {
      h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
      it.classList.remove('drag'); it.style.transform = '';
      done([...box.children].map(c => c.dataset.id));
    };
    h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  };
}

/* =========================================================
   MUSIC PLAYER
   ========================================================= */
const audio = new Audio();
audio.preload = 'auto';
audio.volume = S.vol;
const P = { view: 'all', order: [], idx: -1, cur: null, wavePeaks: null, tok: 0 };
/* v2.1 — smooth fade when a song ends early (switch / close) and when the next one starts */
let fadeI = 0;
function fadeTo(to, ms) {
  return new Promise(res => {
    clearInterval(fadeI);
    const from = audio.volume, t0 = performance.now();
    if (ms <= 0 || Math.abs(from - to) < .01) { audio.volume = to; return res(); }
    fadeI = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * e));
      if (k >= 1) { clearInterval(fadeI); res(); }
    }, 25);
  });
}

/* ---------- v1.2 sound booster ----------
   Web Audio gain + limiter. The graph is only built the first time the booster is used,
   so with boost at 100% the player behaves exactly like before. */
const BOOST = { ctx: null, gain: null, comp: null };
function ensureBoost() {
  const b = Math.min(3, Math.max(1, +S.boost || 1));
  if (b <= 1 && !BOOST.ctx) return;
  try {
    if (!BOOST.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = new AC(), src = ctx.createMediaElementSource(audio), gain = ctx.createGain(), comp = ctx.createDynamicsCompressor();
      comp.knee.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
      src.connect(gain); gain.connect(comp); comp.connect(ctx.destination);
      Object.assign(BOOST, { ctx, gain, comp });
    }
    BOOST.gain.gain.value = b;
    BOOST.comp.threshold.value = b > 1 ? -10 : 0;   // limiter only works while boosting
    BOOST.comp.ratio.value = b > 1 ? 12 : 1;
    if (BOOST.ctx.state === 'suspended') BOOST.ctx.resume();
  } catch (e) { console.warn('booster', e); }
}
document.addEventListener('visibilitychange', () => { if (BOOST.ctx && !audio.paused && BOOST.ctx.state !== 'running') BOOST.ctx.resume().catch(() => { }); });

const songById = id => S.songs.find(s => s.id === id);
const listIds = v => v === 'all' ? S.songs.map(s => s.id)
  : v === 'fav' ? S.songs.filter(s => s.fav).map(s => s.id)
    : (S.playlists.find(p => p.id === v)?.ids || []).filter(i => songById(i));

function coverStyle(s) {
  const h = hash(s.title + s.id) % 360;
  return `background-image:linear-gradient(135deg,hsl(${h} 80% 58%),hsl(${(h + 50) % 360} 80% 38%))`;
}
const coverHTML = (s, cls = '') => `<div class="cover ${cls}" style="${coverStyle(s)}" ${s.coverId ? `data-fid="${s.coverId}"` : ''}><span>${esc((s.title || '?')[0].toUpperCase())}</span></div>`;

function buildOrder(startId) {
  const ids = listIds(P.view);
  if (S.shuffle) {
    const rest = ids.filter(i => i !== startId);
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[rest[i], rest[j]] = [rest[j], rest[i]]; }
    P.order = startId ? [startId, ...rest] : rest;
    P.idx = startId ? 0 : -1;
  } else { P.order = ids; P.idx = ids.indexOf(startId); }
}
async function playSong(id, fromList = true) {
  const s = songById(id); if (!s) return;
  if (fromList || !P.order.includes(id)) buildOrder(id);
  else P.idx = P.order.indexOf(id);
  P.cur = id;
  const tok = ++P.tok;
  const wasPlaying = !audio.paused && !!audio.src;
  if (wasPlaying) { updateAll(true); await fadeTo(0, 240); if (tok !== P.tok) return; }
  const u = await fileUrl(s.fileId);
  if (!u) { audio.volume = S.vol; toast('Audio file missing — replace it'); return; }
  if (tok !== P.tok) return;
  audio.src = u;
  audio.playbackRate = S.speed || 1;
  ensureBoost();
  audio.volume = 0;
  try { await audio.play(); } catch (e) { console.warn(e); }
  fadeTo(S.vol, 320);
  updateAll(true);
  loadPeaks(s);
  setMedia(s);
}
function next(auto = false) {
  if (!P.order.length) return;
  if (auto && S.repeat === 'one') { audio.currentTime = 0; audio.play(); return; }
  let i = P.idx + 1;
  if (i >= P.order.length) { if (S.repeat === 'all' || !auto) i = 0; else { audio.pause(); audio.currentTime = 0; updateAll(); return; } }
  playSong(P.order[i], false);
}
function prev() {
  if (!P.order.length) return;
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  let i = P.idx - 1; if (i < 0) i = P.order.length - 1;
  playSong(P.order[i], false);
}
function toggle() {
  if (!P.cur) { const ids = listIds(P.view); if (ids.length) playSong(ids[0]); return; }
  if (audio.paused) ensureBoost();
  audio.paused ? audio.play() : audio.pause();
}
audio.addEventListener('ended', () => { if (P.sleepEnd) { P.sleepEnd = false; syncPills(); toast('Good night 🌙'); return; } next(true); });
audio.addEventListener('play', () => { document.body.classList.remove('paused'); ensureBoost(); updateAll(); });
audio.addEventListener('pause', () => { document.body.classList.add('paused'); updateAll(); });
audio.addEventListener('error', () => { if (P.cur) { toast('Could not play that file'); } });
document.body.classList.add('paused');

function setMedia(s) {
  if (!('mediaSession' in navigator)) return;
  const set = art => {
    navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist || 'RLNEX', album: 'RLNEX', artwork: art ? [{ src: art, sizes: '512x512' }] : [{ src: 'logo.svg', sizes: '512x512', type: 'image/svg+xml' }] });
  };
  s.coverId ? fileUrl(s.coverId).then(set) : set(null);
  const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch { } };
  h('play', () => audio.play()); h('pause', () => audio.pause()); h('stop', () => closePlayer());
  h('nexttrack', () => next()); h('previoustrack', prev);
  h('seekto', d => { audio.currentTime = d.seekTime; });
}

/* v1.2 — fully close the music player (stop + dismiss), not just pause */
function closePlayer() {
  clearTimeout(P.sleepT); clearInterval(P.sleepI); P.sleepAt = 0; P.sleepEnd = false;
  const had = P.cur, tok = ++P.tok;
  P.cur = null; P.order = []; P.idx = -1; P.wavePeaks = null;
  /* the player disappears at once; the sound fades out underneath */
  fadeTo(0, had && !audio.paused ? 320 : 0).then(() => {
    if (tok !== P.tok) return;
    try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch { }
    audio.volume = S.vol;
  });
  if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } catch { } }
  const sh = $('#sheet'); sh.dataset.sid = ''; sh.innerHTML = '';
  document.body.classList.add('paused');
  updateAll();
  $$('.song').forEach(r => r.classList.remove('playing'));
  if (S.tab === 'home') quiet(renderHome);
  syncPills();
  if (had) toast('Music closed');
}

/* waveform */
async function loadPeaks(s) {
  P.wavePeaks = s.peaks || null;
  if (s.peaks) return;
  let p;
  try {
    const blob = await idb.get(s.fileId);
    if (!blob || blob.size > 90e6) throw 0;
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close();
    const d = buf.getChannelData(0), n = 96, step = Math.floor(d.length / n); p = [];
    for (let i = 0; i < n; i++) { let m = 0; const st = Math.max(1, Math.floor(step / 240)); for (let j = 0; j < step; j += st) m = Math.max(m, Math.abs(d[i * step + j] || 0)); p.push(m); }
    const mx = Math.max(...p) || 1; p = p.map(v => +Math.max(0.08, v / mx).toFixed(2));
  } catch {
    let h = hash(s.id); p = Array.from({ length: 96 }, (_, i) => { h = (h * 1664525 + 1013904223) >>> 0; return +(0.2 + 0.8 * Math.abs(Math.sin(i / 5)) * ((h % 100) / 100)).toFixed(2); });
  }
  s.peaks = p; save();
  if (P.cur === s.id) P.wavePeaks = p;
}
function drawWave() {
  const cv = $('#wave'); if (!cv) return;
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const peaks = P.wavePeaks || Array(96).fill(0.15), n = peaks.length;
  const pos = audio.duration ? audio.currentTime / audio.duration : 0;
  const cs = getComputedStyle(document.documentElement);
  const a1 = cs.getPropertyValue('--accent').trim(), a2 = cs.getPropertyValue('--accent2').trim();
  const mut = document.documentElement.dataset.theme === 'light' ? 'rgba(20,17,31,.22)' : 'rgba(255,255,255,.22)';
  const bw = cv.width / n, t = performance.now() / 1000, playing = !audio.paused;
  const grad = g.createLinearGradient(0, 0, cv.width, 0); grad.addColorStop(0, a1); grad.addColorStop(1, a2);
  for (let i = 0; i < n; i++) {
    const x = i * bw, d = Math.abs(i / n - pos);
    const pulse = playing ? 1 + 0.35 * Math.sin(t * 7 + i * .6) * Math.exp(-d * 14) : 1;
    const h = Math.max(4 * dpr, peaks[i] * cv.height * .92 * pulse);
    g.fillStyle = i / n <= pos ? grad : mut;
    g.beginPath(); g.roundRect(x + bw * .2, (cv.height - h) / 2, bw * .6, h, bw * .3); g.fill();
  }
  // playhead
  g.fillStyle = a2; g.beginPath(); g.arc(pos * cv.width, cv.height / 2, 5 * dpr, 0, 7); g.fill();
}
function loop() {
  if (P.cur) {
    const pos = audio.duration ? audio.currentTime / audio.duration : 0;
    const b = $('.mini .bar'); if (b) b.style.width = pos * 100 + '%';
    if ($('#sheet').classList.contains('on')) {
      drawWave();
      const a = $('#t-cur'); if (a) a.textContent = fmt(audio.currentTime);
      const z = $('#t-dur'); if (z) z.textContent = fmt(audio.duration);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* mini + sheet rendering */
function updateAll(full) {
  const s = songById(P.cur);
  const mini = $('#mini');
  if (!s) { mini.classList.remove('on'); closeSheet(); return; }
  mini.classList.add('on');
  mini.innerHTML = `<div class="mini" data-act="open-np">${coverHTML(s)}<div class="meta"><b>${esc(s.title)}</b><span>${esc(s.artist || 'Unknown artist')}</span></div>
    <button class="hb ${s.fav ? 'on' : ''}" data-act="fav" data-id="${s.id}">${ic('heart', 20)}</button>
    <button class="pp" data-act="toggle">${ic(audio.paused ? 'play' : 'pause', 20)}</button><button class="hb xb" data-act="close-player" aria-label="Close music">${ic('close', 18)}</button><div class="bar"></div></div>`;
  hydrate(mini);
  renderSheet();
  $$('.song').forEach(r => r.classList.toggle('playing', r.dataset.id === P.cur));
  if (S.tab === 'home') quiet(renderHome);
}
function renderSheet() {
  const s = songById(P.cur); const sh = $('#sheet'); if (!s) return;
  const prevId = sh.dataset.sid;
  const soft = () => {
    $('.ctrls .play', sh).innerHTML = ic(audio.paused ? 'play' : 'pause', 30);
    $('[data-act=shuffle]', sh).classList.toggle('on', S.shuffle);
    const r = $('[data-act=repeat]', sh); r.classList.toggle('on', S.repeat !== 'off'); r.innerHTML = ic(S.repeat === 'one' ? 'repeat1' : 'repeat');
    $('.np-title button', sh).classList.toggle('on', !!s.fav);
  };
  if (flowOn() && prevId && prevId !== s.id && sh.firstChild && $('.flow', sh)) { patchSheet(s); soft(); }
  else if (prevId !== s.id || !sh.firstChild) {
    sh.dataset.sid = s.id;
    sh.innerHTML = `<div class="np-bg" style="${coverStyle(s)}" ${s.coverId ? `data-fid="${s.coverId}"` : ''}></div>${vidHTML(s)}
    <div class="np ${flowOn() ? 'flowmode' : ''}"><div class="np-top"><button data-act="close-np">${ic('down')}</button><span>Now Playing</span><button data-act="song-menu" data-id="${s.id}">${ic('more')}</button></div>
      ${flowOn() ? flowHTML() : coverHTML(s, 'art')}
      <div class="np-title"><div><h3 style="${songFont(s)}">${esc(s.title)}</h3><p>${esc(s.artist || 'Unknown artist')}</p></div><span class="fl-cnt"></span><button data-act="fav" data-id="${s.id}" class="${s.fav ? 'on' : ''}">${ic('heart', 26)}</button></div>
      <div class="wave"><canvas id="wave"></canvas></div>
      <div class="times"><span id="t-cur">0:00</span><span id="t-dur">0:00</span></div>
      <div class="ctrls"><button data-act="shuffle" class="${S.shuffle ? 'on' : ''}">${ic('shuffle')}</button><button class="skip" data-act="prev">${ic('prev', 28)}</button>
        <button class="play" data-act="toggle">${ic(audio.paused ? 'play' : 'pause', 30)}</button><button class="skip" data-act="next">${ic('next', 28)}</button>
        <button data-act="repeat" class="${S.repeat !== 'off' ? 'on' : ''}">${ic(S.repeat === 'one' ? 'repeat1' : 'repeat')}</button></div>
      <div class="vol">${ic(S.vol === 0 ? 'mute' : 'vol', 20)}<input id="vol" type="range" min="0" max="1" step="0.01" value="${S.vol}" style="--v:${S.vol * 100}%"></div>
      <div class="pills"><button class="pill" data-act="speed">${ic('speed', 16)}<span id="p-speed"></span></button><button class="pill" data-act="sleep">${ic('moon', 16)}<span id="p-sleep"></span></button><button class="pill" data-act="queue">${ic('queue', 16)}Up next</button><button class="pill" data-act="boost">${ic('bolt', 16)}<span id="p-boost"></span></button><button class="pill" data-act="npview-toggle">${ic('swap', 16)}<span id="p-view"></span></button><button class="pill" data-act="close-player">${ic('close', 16)}Close</button></div>
    </div>`;
    hydrate(sh); bindWave(); bindVol(); mountVid(s);
    if (flowOn()) flowMount();
  } else soft();
  if (flowOn()) flowSync();
  syncPills();
}
/* v2: swap song info in place so the cover flow keeps its position */
function patchSheet(s) {
  const sh = $('#sheet'); sh.dataset.sid = s.id;
  const bg = $('.np-bg', sh); bg.style.cssText = coverStyle(s); bg.classList.remove('has');
  if (s.coverId) { bg.dataset.fid = s.coverId; hydrate(sh); } else delete bg.dataset.fid;
  $('.np-vid', sh)?.remove(); $('.np-bg', sh).insertAdjacentHTML('afterend', vidHTML(s)); mountVid(s);
  $('.np-title h3', sh).style.cssText = songFont(s);
  $('.np-title h3', sh).textContent = s.title; $('.np-title p', sh).textContent = s.artist || 'Unknown artist';
  const hb = $('.np-title button', sh); hb.dataset.id = s.id;
  $('[data-act=song-menu]', sh).dataset.id = s.id;
}
function bindWave() {
  const w = $('.wave'); if (!w) return;
  const seek = e => { const r = w.getBoundingClientRect(); if (audio.duration) audio.currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * audio.duration; };
  w.addEventListener('pointerdown', e => { w.setPointerCapture(e.pointerId); seek(e); w.onpointermove = seek; });
  w.addEventListener('pointerup', () => { w.onpointermove = null; });
}
function bindVol() {
  const v = $('#vol'); if (!v) return;
  v.addEventListener('input', () => { S.vol = +v.value; audio.volume = S.vol; v.style.setProperty('--v', S.vol * 100 + '%'); save(); });
}
const openSheet = () => { $('#sheet').classList.add('on'); drawWave(); };
const closeSheet = () => $('#sheet').classList.remove('on');

/* ---------- Music view ---------- */
function renderMusic() {
  const all = listIds(P.view), q = (P.q || '').toLowerCase();
  const ids = q ? all.filter(id => { const s = songById(id); return (s.title + ' ' + s.artist).toLowerCase().includes(q); }) : all;
  const name = S.profile.name ? S.profile.name : 'Gamer';
  const chips = [['all', 'All songs'], ['fav', '♥ Favorites'], ...S.playlists.map(p => [p.id, p.name])]
    .map(([id, n]) => `<button class="chip ${P.view === id ? 'on' : ''}" data-act="view" data-id="${id}">${esc(n)}</button>`).join('')
    + `<button class="chip" data-act="new-playlist">+ Playlist</button>`;
  const rows = ids.map((id, i) => {
    const s = songById(id);
    return `<div class="song ${P.cur === id ? 'playing' : ''}" data-id="${id}" data-act="play" style="--i:${Math.min(i, 14)}">
      ${(P.view === 'fav' || q) ? '' : `<div class="grip" data-act="noop">${ic('grip', 18)}</div>`}${coverHTML(s)}
      <div class="meta"><b>${esc(s.title)}</b><span>${esc(s.artist || 'Unknown artist')}</span></div>
      <div class="eq"><i></i><i></i><i></i></div><span class="dur">${fmt(s.duration)}</span>
      <button class="iconbtn" style="width:36px;height:36px;border:0;background:none" data-act="song-menu" data-id="${id}">${ic('more', 20)}</button></div>`;
  }).join('');
  const plName = P.view !== 'all' && P.view !== 'fav' ? S.playlists.find(p => p.id === P.view) : null;
  $('#views').innerHTML = `<section class="view">
    <div class="head"><div><small>Hey ${esc(name)} 👋</small><h2>Your <span class="grad">Music</span></h2></div>
      <div class="row2">${plName ? `<button class="iconbtn" data-act="playlist-menu">${ic('more')}</button>` : ''}<button class="iconbtn" data-act="add-link" aria-label="Add from a link">${ic('link')}</button><button class="iconbtn prime" data-act="add-songs">${ic('plus')}</button></div></div>
    <div class="chips">${chips}</div>
    ${all.length ? `<input class="search" id="sq" placeholder="Search your songs…" value="${esc(P.q || '')}">` : ''}
    ${ids.length ? `<div class="hero-btns"><button class="btn dark" data-act="play-all">${ic('play', 18)} Play</button><button class="btn" data-act="shuffle-all">${ic('shuffle', 18)} Shuffle</button><button class="btn" style="flex:none;padding:14px" data-act="sort" aria-label="Sort">${ic('sort', 18)}</button></div>
      <div class="songs" id="songs">${rows}</div>`
      : `<div class="empty"><div class="big">🎧</div><b>${q ? 'No matches' : P.view === 'fav' ? 'No favorites yet' : 'No songs here yet'}</b><p>Add your mp3 files and build your own vibe. <button class="linkbtn" data-act="guide" data-id="music">Where do I get mp3s?</button></p><div class="row2" style="justify-content:center"><button class="btn prime" data-act="add-songs">${ic('plus', 18)} Add music</button><button class="btn" data-act="add-link">${ic('link', 18)} From a link</button></div></div>`}
  </section>`;
  hydrate($('#views'));
  const sq = $('#sq'); if (sq) sq.oninput = () => { P.q = sq.value; const pos = sq.selectionStart; quiet(renderMusic); const x = $('#sq'); x.focus(); x.setSelectionRange(pos, pos); };
  const box = $('#songs');
  if (box && P.view !== 'fav' && !q) sortable(box, '.grip', order => {
    if (P.view === 'all') S.songs = order.map(songById);
    else { const pl = S.playlists.find(p => p.id === P.view); const hidden = pl.ids.filter(i => !order.includes(i)); pl.ids = [...order, ...hidden]; }
    save(); if (P.cur) { const c = P.cur; buildOrder(c); }
  });
}
async function addSongs(files) {
  if (!files.length) return;
  let n = 0;
  for (const f of files) {
    if (!f.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|flac|aac|opus)$/i.test(f.name)) continue;
    const fileId = await storeFile(f);
    const name = f.name.replace(/\.[^.]+$/, '');
    let title = name, artist = '';
    const m = name.match(/^(.+?)\s[-–]\s(.+)$/); if (m) { artist = m[1]; title = m[2]; }
    const s = { id: uid(), title, artist, fileId, duration: await probeDuration(f), fav: false, added: Date.now() };
    S.songs.push(s);
    if (P.view !== 'all' && P.view !== 'fav') S.playlists.find(p => p.id === P.view)?.ids.push(s.id);
    n++;
  }
  save(); renderMusic(); toast(n ? `Added ${n} song${n > 1 ? 's' : ''} 🎶` : 'No audio files found');
}
/* v2.1 — add a song from a direct audio link (.mp3 / .m4a / .ogg / .wav). The file is downloaded and saved on the device. */
function addFromLink() {
  const m = modal(`<h3>Add from a link<button data-act="close">${ic('close')}</button></h3>
    <p class="note-small" style="margin:0 0 12px">Paste a <b>direct link to an audio file</b> (it usually ends in .mp3, .m4a, .ogg or .wav). RLNEX downloads it and keeps it on your device so it works offline.</p>
    <label class="field"><span>Link</span><input id="lk" inputmode="url" placeholder="https://example.com/song.mp3" autocomplete="off"></label>
    <label class="field"><span>Title (optional)</span><input id="lt" placeholder="Song name"></label>
    <p class="note-small" id="lm" style="min-height:18px;margin:0 0 6px"></p>
    <div class="vbar" id="lbar" hidden><i></i></div>
    <p class="note-small">Links to YouTube, Spotify or other streaming pages are not audio files and can’t be added this way. Only add music you own or have the right to use.</p>
    <div class="mfoot"><button class="btn prime" id="lgo">${ic('download', 18)} Download &amp; add</button></div>`);
  const msg = (t, bad) => { const e = $('#lm', m.el); e.textContent = t; e.style.color = bad ? '#ff6b86' : ''; };
  $('#lgo', m.el).onclick = async () => {
    let url = $('#lk', m.el).value.trim(); if (!url) return msg('Paste a link first.', 1);
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    let u; try { u = new URL(url); } catch { return msg('That doesn’t look like a link.', 1); }
    if (/(^|\.)(youtube\.com|youtu\.be|spotify\.com|soundcloud\.com|tiktok\.com|music\.apple\.com|deezer\.com)$/i.test(u.hostname)) return msg('That is a streaming page, not an audio file. Use a direct link to a file you own.', 1);
    const go = $('#lgo', m.el), bar = $('#lbar', m.el); go.disabled = true; bar.hidden = false; msg('Downloading…');
    try {
      const r = await fetch(u.href, { mode: 'cors' });
      if (!r.ok) throw new Error('http ' + r.status);
      const type = (r.headers.get('content-type') || '').split(';')[0];
      if (type && !/^(audio|video)\//.test(type) && !/octet-stream/.test(type)) throw new Error('type');
      const total = +r.headers.get('content-length') || 0, rd = r.body?.getReader(), chunks = []; let got = 0;
      if (rd) { for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; if (total) bar.firstChild.style.width = Math.round(got / total * 100) + '%'; msg('Downloading… ' + (got / 1048576).toFixed(1) + ' MB'); } }
      const blob = rd ? new Blob(chunks, { type: type || 'audio/mpeg' }) : await r.blob();
      if (blob.size < 2048) throw new Error('small');
      const file = new File([blob], decodeURIComponent((u.pathname.split('/').pop() || 'song')).replace(/\?.*$/, '') || 'song.mp3', { type: blob.type });
      const t = $('#lt', m.el).value.trim();
      const fileId = await storeFile(file);
      let title = t || file.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' '), artist = '';
      if (!t) { const mm = title.match(/^(.+?)\s[-–]\s(.+)$/); if (mm) { artist = mm[1]; title = mm[2]; } }
      const s = { id: uid(), title, artist, fileId, duration: await probeDuration(blob), fav: false, added: Date.now() };
      S.songs.push(s);
      if (P.view !== 'all' && P.view !== 'fav') S.playlists.find(pl => pl.id === P.view)?.ids.push(s.id);
      save(); m.close(); renderMusic(); toast('Song added 🎶');
    } catch (e) {
      go.disabled = false; bar.hidden = true;
      msg(e.message === 'type' || e.message === 'small' ? 'That link isn’t an audio file.' : 'Couldn’t download it. The website may block apps from downloading, or the link is wrong. Download the file yourself and use Add songs.', 1);
    }
  };
}
function probeDuration(blob) {
  return new Promise(res => {
    const a = new Audio(), u = URL.createObjectURL(blob);
    a.preload = 'metadata'; a.src = u;
    a.onloadedmetadata = () => { res(a.duration || 0); URL.revokeObjectURL(u); };
    a.onerror = () => { res(0); URL.revokeObjectURL(u); };
  });
}
function songMenu(id) {
  const s = songById(id); if (!s) return;
  const inPl = P.view !== 'all' && P.view !== 'fav';
  const m = modal(`<h3>${esc(s.title)}<button data-act="close">${ic('close')}</button></h3><div class="menu">
    <button data-m="edit">${ic('edit', 20)} Edit title, artist & cover</button>
    <button data-m="addpl">${ic('list', 20)} Add to playlist</button>
    <button data-m="replace">${ic('swap', 20)} Replace audio file</button>
    ${inPl ? `<button data-m="rmpl">${ic('close', 20)} Remove from this playlist</button>` : ''}
    <button class="danger" data-m="del">${ic('trash', 20)} Delete from library</button></div>`);
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return; const k = b.dataset.m; m.close();
    if (k === 'edit') editSong(id);
    if (k === 'addpl') addToPlaylist(id);
    if (k === 'replace') {
      const [f] = await pick('audio/*'); if (!f) return;
      const old = s.fileId; s.fileId = await storeFile(f); s.duration = await probeDuration(f); s.peaks = null; await dropFile(old);
      save(); renderMusic(); if (P.cur === id) playSong(id, false); toast('Song replaced');
    }
    if (k === 'rmpl') { const pl = S.playlists.find(p => p.id === P.view); pl.ids = pl.ids.filter(i => i !== id); save(); renderMusic(); }
    if (k === 'del' && await askConfirm('Delete this song?')) {
      if (P.cur === id) { audio.pause(); audio.removeAttribute('src'); P.cur = null; $('#sheet').dataset.sid = ''; $('#sheet').innerHTML = ''; }
      S.songs = S.songs.filter(x => x.id !== id); S.playlists.forEach(p => p.ids = p.ids.filter(i => i !== id));
      await dropFile(s.fileId); await dropFile(s.coverId); await dropFile(s.vidId); save(); updateAll(); renderMusic();
    }
  });
}
const songFont = s => { const f = FONTS.find(x => x[0] === s.font); return f && f[0] !== 'default' ? `font-family:${f[2]};font-weight:${f[3]}` : ''; };
/* v2.2 — optional looping video behind a song in Now Playing */
const vidOn = s => !!(s && s.vidId) && S.vidbg !== false;
const vidHTML = s => vidOn(s) ? `<div class="np-vid" style="--vb:${s.vb ?? 10}px;--vd:${(s.vd ?? 40) / 100};--vz:${(s.vz ?? 100) / 100 + (s.vb ?? 10) / 220}"><video muted loop playsinline preload="auto" disablepictureinpicture></video><i></i></div>` : '';
async function mountVid(s) {
  const sh = $('#sheet'); sh.classList.toggle('has-vid', vidOn(s));
  const v = $('.np-vid video', sh); if (!v || !s) return;
  const u = await fileUrl(s.vidId);
  if (!u) { v.closest('.np-vid').remove(); sh.classList.remove('has-vid'); return; }
  v.src = u; v.muted = true; v.onloadedmetadata = () => vidSync(true);
  vidSync(true);
}
function vidSync(force) {
  const v = $('#sheet .np-vid video'); if (!v) return;
  if (audio.paused || !P.cur) { v.pause(); return; }
  const d = v.duration;
  if (isFinite(d) && d > 0) { const t = audio.currentTime % d; if (force || Math.abs(v.currentTime - t) > 1.2) { try { v.currentTime = t; } catch { } } }
  v.play().catch(() => { });
}
['play', 'playing', 'pause', 'seeked'].forEach(ev => audio.addEventListener(ev, () => vidSync(ev === 'seeked')));
let vidTick = 0; audio.addEventListener('timeupdate', () => { const n = performance.now(); if (n - vidTick > 2500) { vidTick = n; vidSync(false); } });
function editSong(id) {
  const s = songById(id);
  const d = { font: s.font || 'default', vb: s.vb ?? 10, vd: s.vd ?? 40, vz: s.vz ?? 100 };
  let coverFile, vidFile, vidTmp = null, vidRm = false;
  const hasVid = () => vidRm ? !!vidTmp : !!(vidTmp || s.vidId);
  const m = modal(`<h3>Edit song<button data-act="close">${ic('close')}</button></h3>
    <label class="field"><span>Title</span><input id="e-t" value="${esc(s.title)}"></label>
    <label class="field"><span>Artist</span><input id="e-a" value="${esc(s.artist)}"></label>
    <div class="field"><span>Title font</span><div class="fonts sm" id="e-f">${FONTS.map(f => `<button data-f="${f[0]}" style="font-family:${f[2]};font-weight:${f[3]}">${f[1]}</button>`).join('')}</div></div>
    <div class="field"><span>Cover</span><div class="row2">${coverHTML(s).replace('class="cover', 'style="width:64px;height:64px" class="cover')}<button class="btn" id="e-c">${ic('image', 18)} Choose image</button>${s.coverId ? '<button class="btn" id="e-rc">Remove</button>' : ''}</div></div>
    <div class="field"><span>Video background <em class="opt">optional</em></span>
      <p class="note-small" style="margin:0 0 10px">A muted video that loops behind this song in Now Playing and plays along with the music. Short clips (10–30 s) work best.</p>
      <div class="vprev" id="e-vp"><video muted loop playsinline></video><i></i><b>No video yet</b></div>
      <div class="row2" style="margin:10px 0"><button class="btn" id="e-v">${ic('clip', 18)} <span id="e-vl">Choose video</span></button><button class="btn" id="e-rv">Remove</button></div>
      <div id="e-vs"><label class="rg"><span>Blur <b id="o-vb"></b></span><input type="range" id="r-vb" min="0" max="40" step="1"></label>
      <label class="rg"><span>Darken <b id="o-vd"></b></span><input type="range" id="r-vd" min="0" max="85" step="1"></label>
      <label class="rg"><span>Zoom <b id="o-vz"></b></span><input type="range" id="r-vz" min="100" max="160" step="1"></label></div></div>
    <div class="mfoot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" id="e-s">Save</button></div>`);
  const pv = $('#e-vp', m.el), pvv = $('video', pv);
  const paint = () => {
    pv.style.setProperty('--vb', d.vb * .5 + 'px'); pv.style.setProperty('--vd', d.vd / 100); pv.style.setProperty('--vz', d.vz / 100 + d.vb / 220);
    $('#o-vb', m.el).textContent = d.vb; $('#o-vd', m.el).textContent = d.vd + '%'; $('#o-vz', m.el).textContent = d.vz + '%';
    $$('#e-f button', m.el).forEach(b => b.classList.toggle('on', b.dataset.f === d.font));
    const h = hasVid(); pv.classList.toggle('on', h); $('#e-vs', m.el).style.display = h ? '' : 'none'; $('#e-rv', m.el).style.display = h ? '' : 'none'; $('#e-vl', m.el).textContent = h ? 'Change video' : 'Choose video';
  };
  const showVid = async () => { const id = vidTmp || (!vidRm && s.vidId); if (!id) { pvv.removeAttribute('src'); pvv.load(); return; } const u = await fileUrl(id); if (u) { pvv.src = u; pvv.play().catch(() => { }); } };
  for (const k of ['vb', 'vd', 'vz']) { const r = $('#r-' + k, m.el); r.value = d[k]; r.oninput = () => { d[k] = +r.value; paint(); }; }
  $('#e-f', m.el).onclick = e => { const b = e.target.closest('[data-f]'); if (b) { d.font = b.dataset.f; paint(); } };
  paint(); showVid();
  $('#e-c', m.el).onclick = async () => { const [f] = await pick('image/*'); if (f) { coverFile = f; toast('Cover selected'); } };
  const rc = $('#e-rc', m.el); if (rc) rc.onclick = () => { coverFile = 'remove'; toast('Cover will be removed'); };
  $('#e-v', m.el).onclick = async () => {
    const [f] = await pick('video/*'); if (!f) return;
    if (f.size > 250 * 1048576) return toast('That video is over 250 MB. Pick a shorter clip.');
    vidFile = f; vidRm = false; vidTmp = 'tmp' + uid(); urls.set(vidTmp, URL.createObjectURL(f)); paint(); showVid();
  };
  $('#e-rv', m.el).onclick = () => { vidFile = null; vidTmp = null; vidRm = true; paint(); showVid(); };
  $('#e-s', m.el).onclick = async () => {
    s.title = $('#e-t', m.el).value.trim() || 'Untitled'; s.artist = $('#e-a', m.el).value.trim();
    if (coverFile === 'remove') { await dropFile(s.coverId); s.coverId = null; }
    else if (coverFile) { await dropFile(s.coverId); s.coverId = await storeFile(await shrink(coverFile, 800)); }
    if (vidRm && s.vidId) { await dropFile(s.vidId); s.vidId = null; }
    if (vidFile) { if (s.vidId) await dropFile(s.vidId); s.vidId = await storeFile(vidFile); }
    if (d.font === 'default') delete s.font; else s.font = d.font;
    s.vb = d.vb; s.vd = d.vd; s.vz = d.vz;
    save(); m.close(); $('#sheet').dataset.sid = ''; renderMusic(); if (P.cur) updateAll(true); toast('Saved');
  };
}
function addToPlaylist(id) {
  if (!S.playlists.length) { toast('Create a playlist first'); return newPlaylist(id); }
  const m = modal(`<h3>Add to playlist<button data-act="close">${ic('close')}</button></h3><div class="menu">${S.playlists.map(p => `<button data-p="${p.id}">${ic('list', 20)} ${esc(p.name)} ${p.ids.includes(id) ? '✓' : ''}</button>`).join('')}<button data-p="new">${ic('plus', 20)} New playlist</button></div>`);
  m.el.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return; m.close();
    if (b.dataset.p === 'new') return newPlaylist(id);
    const pl = S.playlists.find(p => p.id === b.dataset.p); if (!pl.ids.includes(id)) pl.ids.push(id); save(); toast('Added to ' + pl.name);
  });
}
function newPlaylist(addId) {
  const m = modal(`<h3>New playlist<button data-act="close">${ic('close')}</button></h3><label class="field"><span>Name</span><input id="pl-n" placeholder="Rocket League grind 🔥" autofocus></label><div class="mfoot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" id="pl-s">Create</button></div>`);
  $('#pl-s', m.el).onclick = () => {
    const n = $('#pl-n', m.el).value.trim(); if (!n) return;
    const pl = { id: uid(), name: n, ids: addId ? [addId] : [] }; S.playlists.push(pl); P.view = pl.id; save(); m.close(); renderMusic();
  };
}
function playlistMenu() {
  const pl = S.playlists.find(p => p.id === P.view); if (!pl) return;
  const m = modal(`<h3>${esc(pl.name)}<button data-act="close">${ic('close')}</button></h3><div class="menu"><button data-m="ren">${ic('edit', 20)} Rename</button><button class="danger" data-m="del">${ic('trash', 20)} Delete playlist</button></div>`);
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return; m.close();
    if (b.dataset.m === 'ren') {
      const r = modal(`<h3>Rename</h3><label class="field"><input id="rn" value="${esc(pl.name)}"></label><div class="mfoot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" id="rs">Save</button></div>`);
      $('#rs', r.el).onclick = () => { pl.name = $('#rn', r.el).value.trim() || pl.name; save(); r.close(); renderMusic(); };
    } else if (await askConfirm('Delete this playlist? (songs stay in your library)')) { S.playlists = S.playlists.filter(p => p.id !== pl.id); P.view = 'all'; save(); renderMusic(); }
  });
}

/* =========================================================
   NOTES
   ========================================================= */
const EMOJIS = ['📝', '💡', '🎯', '🔥', '🏆', '🎮', '⚡', '🚀', '🧠', '⭐', '📌', '🎵'];
let noteQ = '';
function renderNotes() {
  const q = noteQ.toLowerCase();
  const list = S.notes.filter(n => !q || (n.title + n.body + n.tags.join(' ') + n.items.map(i => i.t).join(' ')).toLowerCase().includes(q))
    .sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated));
  $('#views').innerHTML = `<section class="view"><div class="head"><div><small>Ideas, plans, strats</small><h2>Creative <span class="grad">Notes</span></h2></div><button class="iconbtn prime" data-act="new-note">${ic('plus')}</button></div>
    <input class="search" id="nq" placeholder="Search notes or #tags…" value="${esc(noteQ)}">
    ${list.length ? `<div class="masonry">${list.map((n, i) => noteCard(n, i)).join('')}</div>` : `<div class="empty"><div class="big">✨</div><b>${S.notes.length ? 'Nothing matches' : 'Your canvas is empty'}</b><p>Make checklists, strats, ideas — with colors, emojis and tags.</p><button class="btn prime" data-act="new-note">${ic('plus', 18)} New note</button></div>`}</section>`;
  const nq = $('#nq'); nq.oninput = () => { noteQ = nq.value; const pos = nq.selectionStart; quiet(renderNotes); const x = $('#nq'); x.focus(); x.setSelectionRange(pos, pos); };
  hydrate($('#views'));
}
function noteCard(n, i) {
  const body = n.mode === 'list'
    ? n.items.slice(0, 6).map((it, k) => `<button class="ck ${it.done ? 'done' : ''}" data-act="ck" data-id="${n.id}" data-k="${k}"><i>${it.done ? ic('check', 12) : ''}</i><span>${esc(it.t)}</span></button>`).join('') + (n.items.length > 6 ? `<small>+${n.items.length - 6} more</small>` : '')
    : `<p>${esc(n.body)}</p>`;
  return `<div class="note ${n.ink === 'dark' && !n.coverId ? 'ink-d' : ''}" data-act="edit-note" data-id="${n.id}" style="--i:${Math.min(i, 12)};background-image:${n.coverId ? 'none' : n.color}" ${n.coverId ? `data-fid="${n.coverId}"` : ''}>
    ${n.coverId ? '<div style="position:absolute;inset:0;background:rgba(0,0,0,.45)"></div>' : ''}
    <div style="position:relative;z-index:1">${n.pinned ? `<span class="pin">${ic('pin', 16)}</span>` : ''}<div class="em">${n.emoji}</div><h4>${esc(n.title || 'Untitled')}</h4>${body}
    ${n.tags.length ? `<div class="tags">${n.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}</div></div>`;
}
/* =========================================================
   GAME CARDS
   ========================================================= */
function renderGames() {
  $('#views').innerHTML = `<section class="view"><div class="head"><div><small>Your accounts & memories</small><h2>Game <span class="grad">Cards</span></h2></div><button class="iconbtn prime" data-act="new-game">${ic('plus')}</button></div>
  ${S.games.length ? `<div class="cards">${S.games.map((g, i) => gameCard(g, i)).join('')}</div>` : `<div class="empty"><div class="big">🎮</div><b>No game cards yet</b><p>Add Rocket League, Fortnite… with your IDs, club, rank and favorite memories.</p><button class="btn prime" data-act="new-game">${ic('plus', 18)} Create card</button></div>`}</section>`;
  hydrate($('#views'));
  $$('.gcard').forEach(c => {
    c.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transform = `rotateY(${(x - .5) * 12}deg) rotateX(${(.5 - y) * 12}deg) translateZ(8px)`;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}
function gameCard(g, i) {
  const mem = g.memories.slice(0, 4).map((id, k) => `<div class="ph" data-fid="${id}" data-act="lightbox" data-id="${id}" style="--rot:${[-6, 4, -3, 7][k]}deg"></div>`).join('') + (g.memories.length > 4 ? `<div class="more">+${g.memories.length - 4}</div>` : '');
  return `<div class="gcard" style="--ac:${g.accent};--ac2:${g.ac2 || 'var(--accent2)'};--i:${i}" data-act="edit-game" data-id="${g.id}">
    <div class="banner" ${g.coverId ? `data-fid="${g.coverId}"` : ''}></div><div class="shine"></div>
    <div class="body"><h3><em>${esc(g.name)}</em></h3>
    <div class="facts">${g.fields.filter(f => f.k || f.v).map(f => `<div class="fact" data-act="copy-fact" data-v="${esc(f.v)}" title="Tap to copy"><small>${esc(f.k)}</small><b>${esc(f.v)}</b></div>`).join('')}</div>
    ${g.memories.length ? `<div class="mem">${mem}</div>` : `<div class="mem-empty">📸 Tap to add memory photos</div>`}</div></div>`;
}
async function lightbox(id) {
  const u = await fileUrl(id); if (!u) return;
  const m = modal(`<img src="${u}" alt="">`, { cls: 'lightbox' });
  m.el.style.cssText = 'background:none;border:0;padding:0;max-width:96vw;transform:none;display:grid;place-items:center';
}

/* =========================================================
   CLIPS
   ========================================================= */
let clipView = null, clipQ = '', clipFavOnly = false;
function renderClips() {
  if (!S.clipLists.find(l => l.id === clipView)) clipView = S.clipLists[0]?.id || null;
  const L = S.clipLists.find(l => l.id === clipView), q = clipQ.toLowerCase();
  const shown = L ? L.clips.filter(c => (!q || c.title.toLowerCase().includes(q)) && (!clipFavOnly || c.fav)) : [];
  $('#views').innerHTML = `<section class="view"><div class="head"><div><small>Your best moments</small><h2>Replay <span class="grad">Clips</span></h2></div>
    <div class="row2">${L ? `<button class="iconbtn" data-act="list-menu">${ic('more')}</button><button class="iconbtn prime" data-act="add-clips">${ic('plus')}</button>` : ''}</div></div>
    <div class="chips">${S.clipLists.map(l => `<button class="chip ${l.id === clipView ? 'on' : ''}" data-act="clip-view" data-id="${l.id}">${l.emoji} ${esc(l.name)}</button>`).join('')}<button class="chip" data-act="new-list">+ New list</button></div>
    ${L && L.clips.length ? `<div class="toolbar"><input class="search" id="cq" placeholder="Search clips…" value="${esc(clipQ)}"><button class="chip ${clipFavOnly ? 'on' : ''}" data-act="clip-favs">★ Favorites</button></div>` : ''}
    ${!S.clipLists.length ? `<div class="empty"><div class="big">🎬</div><b>Make your first list</b><p>Create lists like “Rocket League goals” or “Fortnite wins”, then drop your replays in.</p><button class="btn prime" data-act="new-list">${ic('plus', 18)} Create list</button></div>`
      : shown.length ? `<div class="vgrid">${shown.map((c, i) => `<div class="vid" data-act="open-clip" data-id="${c.id}" style="--i:${Math.min(i, 12)}"><video muted playsinline preload="metadata" data-vfid="${c.fileId}" data-thumb="1"></video><div class="play">${ic('play', 22)}</div><span class="d" ${c.duration ? '' : 'hidden'}>${fmt(c.duration)}</span><button class="starb ${c.fav ? 'on' : ''}" data-act="clip-fav" data-id="${c.id}" aria-label="Favorite">${ic('star', 16)}</button><div class="t">${esc(c.title)}</div></div>`).join('')}</div>`
        : L.clips.length ? `<div class="empty"><div class="big">🔎</div><b>No clips match</b><p>Try another search${clipFavOnly ? ' or turn off ★ Favorites' : ''}.</p></div>`
          : `<div class="empty"><div class="big">📼</div><b>${esc(L.name)} is empty</b><p>Add your replay videos to this list.</p><button class="btn prime" data-act="add-clips">${ic('plus', 18)} Add videos</button></div>`}</section>`;
  hydrate($('#views'));
  const cq = $('#cq'); if (cq) cq.oninput = () => { clipQ = cq.value; const pos = cq.selectionStart; quiet(renderClips); const x = $('#cq'); x.focus(); x.setSelectionRange(pos, pos); };
  $$('.vid').forEach(v => {
    const vid = $('video', v);
    vid.addEventListener('loadedmetadata', () => {
      const c = L.clips.find(x => x.id === v.dataset.id);
      if (c && !c.duration && isFinite(vid.duration)) { c.duration = vid.duration; save(); const d = $('.d', v); d.textContent = fmt(c.duration); d.hidden = false; }
    });
    v.addEventListener('mouseenter', () => { vid.currentTime = 0; vid.play().catch(() => { }); });
    v.addEventListener('mouseleave', () => { vid.pause(); });
  });
}
function newList() {
  const em = ['🎮', '🚀', '🏆', '⚽', '🔫', '🔥', '😂', '🎯'];
  let pickE = em[0];
  const m = modal(`<h3>New clip list<button data-act="close">${ic('close')}</button></h3><label class="field"><span>Name</span><input id="ln" placeholder="Rocket League goals"></label>
    <div class="field"><span>Icon</span><div class="emojis">${em.map(e => `<button data-e="${e}" class="${e === pickE ? 'on' : ''}">${e}</button>`).join('')}</div></div><div class="mfoot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" id="ls">Create</button></div>`);
  m.el.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) { pickE = b.dataset.e; $$('[data-e]', m.el).forEach(x => x.classList.toggle('on', x === b)); } });
  $('#ls', m.el).onclick = () => { const n = $('#ln', m.el).value.trim(); if (!n) return; const l = { id: uid(), name: n, emoji: pickE, clips: [] }; S.clipLists.push(l); clipView = l.id; save(); m.close(); renderClips(); };
}
async function addClips() {
  const L = S.clipLists.find(l => l.id === clipView); if (!L) return;
  const fs = await pick('video/*', true); if (!fs.length) return;
  toast('Saving clips…');
  for (const f of fs) L.clips.push({ id: uid(), fileId: await storeFile(f), title: f.name.replace(/\.[^.]+$/, '') });
  save(); renderClips(); toast(`Added ${fs.length} clip${fs.length > 1 ? 's' : ''} 🎬`);
}
function openClip(id) {
  const L = S.clipLists.find(l => l.id === clipView); const c = L.clips.find(x => x.id === id); if (!c) return;
  const m = modal(`<div class="player"><h3><span>${esc(c.title)}</span><button data-act="close">${ic('close')}</button></h3><video controls autoplay playsinline data-vfid="${c.fileId}"></video>
    <div class="mfoot" style="flex-wrap:wrap"><button class="btn" data-m="spd">${ic('speed', 18)} <span id="cs">1x</span></button><button class="btn" data-m="ren">${ic('edit', 18)} Rename</button><button class="btn" data-m="mv">${ic('list', 18)} Move</button><button class="btn" data-m="rp">${ic('swap', 18)} Replace</button><button class="btn danger" data-m="del">${ic('trash', 18)}</button></div></div>`, { onClose: () => { const v = $('video', m.el); v && v.pause(); } });
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return; const k = b.dataset.m;
    if (k === 'spd') { const v = $('video', m.el), sp = [0.5, 1, 1.5, 2]; v.playbackRate = sp[(sp.indexOf(v.playbackRate) + 1) % sp.length] || 1; $('#cs', m.el).textContent = v.playbackRate + 'x'; return; }
    if (k === 'ren') { m.close(); const r = modal(`<h3>Rename clip</h3><label class="field"><input id="rn" value="${esc(c.title)}"></label><div class="mfoot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" id="rs">Save</button></div>`); $('#rs', r.el).onclick = () => { c.title = $('#rn', r.el).value.trim() || c.title; save(); r.close(); renderClips(); }; }
    if (k === 'mv') {
      const others = S.clipLists.filter(l => l.id !== L.id); if (!others.length) return toast('Create another list first');
      m.close(); const r = modal(`<h3>Move to…</h3><div class="menu">${others.map(l => `<button data-l="${l.id}">${l.emoji} ${esc(l.name)}</button>`).join('')}</div>`);
      r.el.addEventListener('click', ev => { const x = ev.target.closest('[data-l]'); if (!x) return; L.clips = L.clips.filter(z => z !== c); S.clipLists.find(l => l.id === x.dataset.l).clips.push(c); save(); r.close(); renderClips(); toast('Moved'); });
    }
    if (k === 'rp') { const [f] = await pick('video/*'); if (!f) return; const old = c.fileId; c.fileId = await storeFile(f); await dropFile(old); save(); m.close(); renderClips(); toast('Clip replaced'); }
    if (k === 'del' && await askConfirm('Delete this clip?')) { await dropFile(c.fileId); L.clips = L.clips.filter(z => z !== c); save(); m.close(); renderClips(); }
  });
}
function listMenu() {
  const L = S.clipLists.find(l => l.id === clipView); if (!L) return;
  const m = modal(`<h3>${L.emoji} ${esc(L.name)}<button data-act="close">${ic('close')}</button></h3><div class="menu"><button data-m="ren">${ic('edit', 20)} Rename list</button><button class="danger" data-m="del">${ic('trash', 20)} Delete list & its clips</button></div>`);
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return; m.close();
    if (b.dataset.m === 'ren') { const r = modal(`<h3>Rename list</h3><label class="field"><input id="rn" value="${esc(L.name)}"></label><div class="mfoot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" id="rs">Save</button></div>`); $('#rs', r.el).onclick = () => { L.name = $('#rn', r.el).value.trim() || L.name; save(); r.close(); renderClips(); }; }
    else if (await askConfirm('Delete this list and all its clips?')) { for (const c of L.clips) await dropFile(c.fileId); S.clipLists = S.clipLists.filter(l => l !== L); save(); renderClips(); }
  });
}

/* =========================================================
   PROFILE + VAULT
   ========================================================= */
const hueOf = s => { let h = 0; for (const ch of String(s || '?')) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
let vaultKey = null;
const b64 = u8 => btoa(String.fromCharCode(...u8)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pin, salt) {
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function enc(text) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, vaultKey, new TextEncoder().encode(text))); return b64(new Uint8Array([...iv, ...ct])); }
async function dec(str) { const a = unb64(str); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.slice(0, 12) }, vaultKey, a.slice(12))); }
const vaultLocked = () => S.vault.pin && !vaultKey;

/* ---------- v1.2 any-color picker ---------- */
const hex6 = c => { c = String(c || '').trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase(); const m = c.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i); return m ? ('#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3]).toLowerCase() : '#7c5cff'; };
const normHex = v => { v = String(v || '').trim().replace(/^#?/, '#'); return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? hex6(v) : null; };
let colorSaveT;
function bindColors() {
  const set = (key, v, final) => {
    S.profile[key] = v; S.bg.auto = false; applyTheme();
    clearTimeout(colorSaveT);
    if (final) { save(); setTimeout(renderProfile, 0); } else colorSaveT = setTimeout(save, 400);
  };
  const wire = (key, pickers, hexId) => {
    const hx = $('#' + hexId);
    pickers.forEach(id => { const el = $('#' + id); if (!el) return;
      el.oninput = () => { if (hx) hx.value = el.value; pickers.forEach(o => { const x = $('#' + o); if (x && x !== el) x.value = el.value; }); set(key, el.value, false); };
      el.onchange = () => set(key, el.value, true); });
    if (hx) hx.onchange = () => { const v = normHex(hx.value); if (!v) { toast('Use a color code like #ff3366'); hx.value = hex6(S.profile[key]); return; } set(key, v, true); };
  };
  wire('accent', ['cpick', 'cpick-b'], 'hex');
  wire('accent2', ['cpick2'], 'hex2');
}

function renderProfile() {
  const p = S.profile, V = S.vault;
  $('#views').innerHTML = `<section class="view"><div class="head"><div><small>Make it yours</small><h2>Your <span class="grad">Profile</span></h2></div></div>
  ${pfHTML(p)}
  <div class="pf-actions"><button class="btn prime" data-act="edit-profile">${ic('edit', 18)} Customize profile</button><span class="note-small" style="margin:0">Tap your picture to change it • stored on this device</span></div>
  <div class="sec"><h4>Appearance</h4><div class="seg" style="margin-bottom:16px">${['dark', 'light', 'system'].map(t => `<button data-act="theme" data-id="${t}" class="${S.theme === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <div class="note-small" style="margin:0 0 8px;font-weight:650">Player style</div><div class="seg" style="margin-bottom:16px"><button data-act="npview" data-id="flow" class="${S.npView !== 'classic' ? 'on' : ''}">Cover flow</button><button data-act="npview" data-id="classic" class="${S.npView === 'classic' ? 'on' : ''}">Classic</button></div>
    <div class="note-small" style="margin:0 0 8px;font-weight:650">Song video backgrounds</div><div class="seg" style="margin-bottom:16px"><button data-act="vidbg" data-id="1" class="${S.vidbg !== false ? 'on' : ''}">On</button><button data-act="vidbg" data-id="0" class="${S.vidbg === false ? 'on' : ''}">Off</button></div>
    <div class="swatches">${ACCENTS.map(a => `<button class="sw ${p.accent === a && !(BG.palette && S.bg.auto) ? 'on' : ''}" data-act="accent" data-id="${a}" style="background:${a}"></button>`).join('')}<label class="sw rainbow ${!ACCENTS.includes(p.accent) && !(BG.palette && S.bg.auto) ? 'on' : ''}" title="Pick any color" ${!ACCENTS.includes(p.accent) ? `style="background:${p.accent}"` : ''}><input type="color" id="cpick" value="${hex6(p.accent)}" aria-label="Pick any color"></label></div>
    <div class="colrow"><label class="cdot"><input type="color" id="cpick-b" value="${hex6(p.accent)}"></label><div class="cmeta"><b>Main color</b><span>Any color — tap the dot or type a hex code</span></div><input class="hexin" id="hex" value="${hex6(p.accent)}" maxlength="7" spellcheck="false" autocapitalize="off" aria-label="Main color hex code"></div>
    <div class="colrow"><label class="cdot"><input type="color" id="cpick2" value="${hex6(p.accent2 || '#00e0c6')}"></label><div class="cmeta"><b>Glow color</b><span>The second color in gradients</span></div><input class="hexin" id="hex2" value="${hex6(p.accent2 || '#00e0c6')}" maxlength="7" spellcheck="false" autocapitalize="off" aria-label="Glow color hex code"><button class="mini-btn" data-act="color-reset" title="Reset colors">${ic('refresh', 18)}</button></div></div>
  <div id="cloudsec"></div>
  <div class="sec"><h4>Background</h4>
    <div class="bgprev" style="${BG.url ? `background-image:url('${BG.url}')` : ''}">${BG.url ? '' : 'No photo'}</div>
    <div class="row2"><button class="btn" data-act="bg-pick">${ic('image', 18)} Choose photo</button><button class="btn" data-act="bg-file">Use BG file</button><button class="btn" data-act="bg-none">No photo</button></div>
    <p class="note-small">${S.bg.mode === 'file' && !BG.url ? 'No BG file found. Put your photo in the www folder named BG.jpg (or .png / .webp), or choose one here.' : BG.src === 'file' ? 'Using the BG file from the app folder.' : BG.src === 'custom' ? 'Using the photo you chose.' : 'Background photo is off.'}</p>
    <label class="slide"><span>Blur</span><input type="range" id="bg-blur" min="0" max="40" value="${S.bg.blur}"></label>
    <label class="slide"><span>Dim</span><input type="range" id="bg-dim" min="0" max="90" value="${S.bg.dim}"></label>
    <label class="slide"><span>Glass</span><input type="range" id="bg-glass" min="0" max="30" value="${S.bg.glass}"></label>
    <div class="sw2row"><div><b>Colors from photo</b><p class="note-small" style="margin:2px 0 0">Accent colors follow your background</p></div><button class="sw2 ${S.bg.auto ? 'on' : ''}" data-act="bg-auto" aria-label="Colors from photo"></button></div>
    <div class="sw2row"><div><b>Motion</b><p class="note-small" style="margin:2px 0 0">Slow drift and mouse parallax</p></div><button class="sw2 ${S.bg.motion ? 'on' : ''}" data-act="bg-motion" aria-label="Motion"></button></div></div>
  <div class="sec"><h4>Storage</h4><p class="note-small" id="stor" style="margin:0">Calculating…</p></div>
  <div class="sec vault"><div class="v-head"><div class="v-ic">${ic('lock', 22)}</div><div><h4>Account vault</h4><p>${V.items.length} saved ${V.items.length === 1 ? 'account' : 'accounts'}</p></div><span class="v-state ${V.pin ? 'safe' : 'warn'}">${V.pin ? 'Encrypted' : 'No PIN'}</span></div>
    ${vaultLocked() ? `<div class="v-lock"><div class="v-big">${ic('lock', 34)}</div><b>Vault is locked</b><p>Enter your PIN to see your accounts.</p><button class="btn prime" data-act="unlock">${ic('lock', 18)} Unlock vault</button></div>` : `${V.items.length ? `<div class="v-list">${V.items.map((it, n) => `<div class="vitem" style="--i:${n};--vh:${hueOf(it.label)}"><div class="v-av">${esc((it.label || '?').trim().charAt(0).toUpperCase())}</div><div class="meta"><b>${esc(it.label)}</b><button class="v-user" data-act="v-copyu" data-id="${it.id}" title="Copy username">${esc(it.user || 'No username')}</button><span class="pw" data-id="${it.id}">••••••••</span></div>
      <div class="v-btns"><button class="mini-btn" data-act="v-show" data-id="${it.id}" aria-label="Show password">${ic('eye', 18)}</button><button class="mini-btn" data-act="v-copy" data-id="${it.id}" aria-label="Copy password">${ic('copy', 18)}</button><button class="mini-btn" data-act="v-edit" data-id="${it.id}" aria-label="Edit">${ic('edit', 18)}</button></div></div>`).join('')}</div>` : `<div class="v-empty"><div class="v-big">${ic('game', 30)}</div><b>No accounts yet</b><p>Keep emails and passwords for your gaming accounts in one safe place.</p></div>`}
      <button class="btn prime full" data-act="v-add">${ic('plus', 18)} Add account</button>`}
    <p class="v-note">${V.pin ? '🔒 Passwords are encrypted with your PIN (AES-256). Keep the PIN safe, it cannot be recovered.' : '⚠️ Without a PIN, passwords are saved as plain text on this device. Set a PIN to encrypt them.'}</p>
    <button class="btn full" data-act="v-pin">${ic('lock', 18)} ${V.pin ? 'Remove PIN' : 'Set vault PIN'}</button></div>
  <div class="sec codes"><div class="v-head"><div class="v-ic k">${ic('keyi', 22)}</div><div><h4>Backup codes</h4><p>${(V.codes || []).length} saved ${(V.codes || []).length === 1 ? 'set' : 'sets'}</p></div><span class="v-state ${V.pin ? 'safe' : 'warn'}">${V.pin ? 'Encrypted' : 'No PIN'}</span></div>
    ${vaultLocked() ? `<div class="v-lock"><div class="v-big">${ic('lock', 30)}</div><b>Locked</b><p>Unlock the vault with your PIN to see your backup codes.</p><button class="btn prime" data-act="unlock">${ic('lock', 18)} Unlock vault</button></div>` : `${(V.codes || []).length ? `<div class="v-list">${V.codes.map((it, n) => `<div class="vitem cdi" style="--i:${n};--vh:${hueOf(it.label)}" data-act="c-open" data-id="${it.id}"><div class="v-av">${esc((it.label || '?').trim().charAt(0).toUpperCase())}</div><div class="meta"><b>${esc(it.label)}</b><span class="cmeta">${it.n || 0} codes${it.u ? ` • ${it.u} used` : ''}</span></div><div class="v-btns"><button class="mini-btn" data-act="c-dl" data-id="${it.id}" aria-label="Download as file">${ic('download', 18)}</button><button class="mini-btn" data-act="c-edit" data-id="${it.id}" aria-label="Edit">${ic('edit', 18)}</button></div></div>`).join('')}</div>` : `<div class="v-empty"><div class="v-big">${ic('keyi', 28)}</div><b>No backup codes yet</b><p>Save the recovery codes from Gmail, games, Discord and more, so you never get locked out.</p></div>`}
      <div class="row2"><button class="btn prime" data-act="c-add">${ic('plus', 18)} Add codes</button>${(V.codes || []).length ? `<button class="btn" data-act="c-dlall">${ic('download', 18)} Save all as file</button>` : ''}</div>`}
    <p class="v-note">${V.pin ? '🔒 Codes are encrypted with the same PIN as your vault.' : '⚠️ Without a PIN these are stored as plain text on this device only and are never uploaded to the cloud. Set a vault PIN to encrypt them.'}</p></div>
  <div class="sec abt"><img src="logo.svg" width="72" height="72"><b>RLNEX</b><p class="note-small">v${APP.version} • ${APP.codename} • made for gamers</p><div class="abt-btns"><button class="btn" data-act="guide">${ic('info', 18)} How to use</button><button class="btn" data-act="about">${ic('info', 18)} About &amp; what's new</button></div></div></section>`;
  hydrate($('#views'));
  bindBgControls();
  bindColors();
  if (typeof renderCloudSec === 'function') renderCloudSec();
}
function pinPrompt(title, cb) {
  const m = modal(`<h3>${title}<button data-act="close">${ic('close')}</button></h3><label class="field"><span>PIN / passphrase</span><input id="pp" type="password" autofocus></label><div class="mfoot"><button class="btn prime" id="po">OK</button></div>`);
  const go = async () => { const v = $('#pp', m.el).value; if (!v) return; if (await cb(v) !== false) m.close(); };
  $('#po', m.el).onclick = go; $('#pp', m.el).onkeydown = e => e.key === 'Enter' && go();
}
/* ---------- v2.1 backup codes (stored in the vault, encrypted when a PIN is set) ---------- */
const parseCodes = t => { const parts = /\n/.test(t) ? t.split(/\r?\n/) : t.split(/[,;\s]+/); return [...new Set(parts.map(x => x.trim()).filter(Boolean))]; };
async function codeRead(it) { const t = S.vault.pin ? await dec(it.data) : it.data; try { return JSON.parse(t); } catch { return { codes: [], used: [], note: '' }; } }
async function codeWrite(it, o) { const t = JSON.stringify(o); it.data = S.vault.pin ? await enc(t) : t; it.n = o.codes.length; it.u = o.used.filter(c => o.codes.includes(c)).length; }
function saveTextFile(name, text) {
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.href = u; a.download = name.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.txt'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
const codeText = (label, o) => `${label}\nBackup codes — saved with RLNEX\n${'-'.repeat(32)}\n${o.codes.map((c, i) => `${String(i + 1).padStart(2, '0')}. ${c}${o.used.includes(c) ? '   (used)' : ''}`).join('\n')}${o.note ? `\n\nNote: ${o.note}` : ''}\n`;
async function codeView(id) {
  const V = S.vault; const it = (V.codes || []).find(i => i.id === id); if (!it) return;
  const o = await codeRead(it);
  const m = modal('', { cls: 'studio' });
  const draw = () => {
    m.el.innerHTML = `<div class="st-top"><b>${esc(it.label)}</b><button class="st-ib" data-act="close" aria-label="Close">${ic('close', 20)}</button></div>
    <div class="st-scroll"><p class="note-small" style="margin:0 0 12px">Tap a code to copy it. Tap the check when you have used it.${o.note ? `<br><b>Note:</b> ${esc(o.note)}` : ''}</p>
    <div class="codegrid">${o.codes.map((c, i) => `<div class="cd ${o.used.includes(c) ? 'used' : ''}" style="--i:${i}"><button class="ct" data-a="cp" data-v="${esc(c)}">${esc(c)}</button><button class="cu" data-a="use" data-v="${esc(c)}" aria-label="Mark used">${ic('check', 16)}</button></div>`).join('')}</div></div>
    <div class="st-foot"><button class="btn" data-a="edit">${ic('edit', 18)} Edit</button><button class="btn" data-a="copyall">${ic('copy', 18)} Copy all</button><button class="btn prime" data-a="dl">${ic('download', 18)} Save file</button></div>`;
  };
  draw();
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const v = b.dataset.v;
    if (b.dataset.a === 'cp') { try { await navigator.clipboard.writeText(v); toast('Code copied'); } catch { toast('Copy failed'); } }
    else if (b.dataset.a === 'use') { o.used = o.used.includes(v) ? o.used.filter(x => x !== v) : [...o.used, v]; await codeWrite(it, o); save(); draw(); if (S.tab === 'profile') quiet(renderProfile); }
    else if (b.dataset.a === 'copyall') { try { await navigator.clipboard.writeText(o.codes.join('\n')); toast('All codes copied'); } catch { toast('Copy failed'); } }
    else if (b.dataset.a === 'dl') { saveTextFile('Backup codes - ' + it.label, codeText(it.label, o)); toast('Saved as a file 📄'); }
    else if (b.dataset.a === 'edit') { m.close(); codeEdit(id); }
  });
}
async function codeEdit(id) {
  const V = S.vault; V.codes = V.codes || [];
  const ex = V.codes.find(i => i.id === id), o = ex ? await codeRead(ex) : { codes: [], used: [], note: '' };
  const m = modal(`<h3>${ex ? 'Edit backup codes' : 'New backup codes'}<button data-act="close">${ic('close')}</button></h3>
    <label class="field"><span>For what?</span><input id="cl" value="${esc(ex?.label)}" placeholder="Gmail, Epic Games, Discord…" maxlength="40"></label>
    <label class="field"><span>Codes — paste them all, one per line or separated by spaces</span><textarea id="cb" style="min-height:140px;font-family:ui-monospace,Menlo,Consolas,monospace" placeholder="1234 5678&#10;2345 6789">${esc(o.codes.join('\n'))}</textarea></label>
    <button class="btn full" id="cf" style="margin-bottom:10px">${ic('download', 18)} Import from a .txt file</button>
    <label class="field"><span>Note (optional)</span><input id="cn" value="${esc(o.note)}" placeholder="Where you got them, when they expire…" maxlength="80"></label>
    <div class="mfoot">${ex ? `<button class="btn danger" id="cd">${ic('trash', 18)}</button>` : ''}<button class="btn prime" id="cs">Save</button></div>`);
  $('#cf', m.el).onclick = async () => { const [f] = await pick('.txt,text/plain'); if (f) { const t = await f.text(); const ta = $('#cb', m.el); ta.value = (ta.value ? ta.value + '\n' : '') + t.replace(/\r/g, '').trim(); if (!$('#cl', m.el).value) $('#cl', m.el).value = f.name.replace(/\.[^.]+$/, ''); } };
  $('#cs', m.el).onclick = async () => {
    const label = $('#cl', m.el).value.trim(), codes = parseCodes($('#cb', m.el).value);
    if (!label) return toast('Add a name first'); if (!codes.length) return toast('Add at least one code');
    const it = ex || { id: uid(), label };
    it.label = label; await codeWrite(it, { codes, used: o.used.filter(c => codes.includes(c)), note: $('#cn', m.el).value.trim() });
    if (!ex) V.codes.push(it);
    save(); m.close(); renderProfile(); toast('Codes saved 🔑');
  };
  const cd = $('#cd', m.el); if (cd) cd.onclick = async () => { if (await askConfirm('Delete these backup codes?')) { V.codes = V.codes.filter(i => i !== ex); save(); m.close(); renderProfile(); } };
}
async function vaultEdit(id) {
  const ex = S.vault.items.find(i => i.id === id);
  let pw = ex ? (S.vault.pin ? await dec(ex.pass) : ex.pass) : '';
  const m = modal(`<h3>${ex ? 'Edit account' : 'New account'}<button data-act="close">${ic('close')}</button></h3>
    <label class="field"><span>Label</span><input id="vl" value="${esc(ex?.label)}" placeholder="Epic Games"></label>
    <label class="field"><span>Email / username</span><input id="vu" value="${esc(ex?.user)}"></label>
    <label class="field"><span>Password</span><input id="vp" type="password" value="${esc(pw)}" autocomplete="off"></label><label class="v-see"><input type="checkbox" id="vsee"> Show password</label>
    <div class="mfoot">${ex ? `<button class="btn danger" id="vd">${ic('trash', 18)}</button>` : ''}<button class="btn prime" id="vs">Save</button></div>`);
  $('#vsee', m.el).onchange = e => { $('#vp', m.el).type = e.target.checked ? 'text' : 'password'; };
  $('#vs', m.el).onclick = async () => {
    const label = $('#vl', m.el).value.trim(); if (!label) return;
    const pass = S.vault.pin ? await enc($('#vp', m.el).value) : $('#vp', m.el).value;
    const it = { id: ex?.id || uid(), label, user: $('#vu', m.el).value.trim(), pass };
    if (ex) S.vault.items[S.vault.items.indexOf(ex)] = it; else S.vault.items.push(it);
    save(); m.close(); renderProfile();
  };
  const vd = $('#vd', m.el); if (vd) vd.onclick = async () => { if (await askConfirm('Delete this entry?')) { S.vault.items = S.vault.items.filter(i => i !== ex); save(); m.close(); renderProfile(); } };
}

/* =========================================================
   NAV (animated notch bar)
   ========================================================= */
const TABS = [['home', 'home', 'Home'], ['music', 'music', 'Music'], ['notes', 'note', 'Notes'], ['games', 'game', 'Games'], ['clips', 'clip', 'Clips'], ['profile', 'user', 'Profile']];
const NAVPAD = 40;
const nav = { cx: 0, v: 0, target: 0, w: 0 };
function buildNav() {
  const el = $('#nav');
  el.innerHTML = `<svg class="bar"><path id="navp"/></svg>${TABS.map(([k, i, l], n) => `<button class="tab" data-act="tab" data-id="${k}" aria-label="${l}" style="width:calc((100% - ${NAVPAD * 2}px)/${TABS.length});left:calc(${NAVPAD}px + ${n} * (100% - ${NAVPAD * 2}px)/${TABS.length})">${ic(i, 24)}</button>`).join('')}<div class="orb"></div>`;
  layoutNav(true);
}
function layoutNav(snap) {
  const el = $('#nav'); nav.w = el.clientWidth;
  const i = TABS.findIndex(t => t[0] === S.tab);
  nav.target = NAVPAD + (i + .5) * (nav.w - NAVPAD * 2) / TABS.length;
  if (snap) { nav.cx = nav.target; nav.v = 0; }
  $$('.tab', el).forEach(t => t.classList.toggle('on', t.dataset.id === S.tab));
  const orb = $('.orb', el); orb.innerHTML = ic(TABS[i][1], 24); orb.classList.remove('bump'); void orb.offsetWidth; orb.classList.add('bump');
  paintNav();
}
function paintNav() {
  const W = nav.w, H = 68, c = nav.cx, w = 38, d = 46, r = 24;
  const L = Math.max(r, c - w - 16), R = Math.min(W - r, c + w + 16);
  const p = `M0,${r} Q0,0 ${r},0 L${L},0 C${c - w + 8},0 ${c - w + 8},${d} ${c},${d} C${c + w - 8},${d} ${c + w - 8},0 ${R},0 L${W - r},0 Q${W},0 ${W},${r} L${W},${H - r} Q${W},${H} ${W - r},${H} L${r},${H} Q0,${H} 0,${H - r} Z`;
  $('#navp').setAttribute('d', p);
  $('.orb').style.transform = `translateX(${c - 25}px)`;
}
(function navLoop() { // spring animation
  const dx = nav.target - nav.cx; nav.v += dx * 0.12; nav.v *= 0.72; nav.cx += nav.v;
  if (Math.abs(dx) > .05 || Math.abs(nav.v) > .05) { if ($('#navp')) paintNav(); }
  requestAnimationFrame(navLoop);
})();
addEventListener('resize', () => { if ($('#nav')) { layoutNav(true); } });

function go(tab) {
  if (S.tab === tab && $('#views').firstChild) return;
  S.tab = tab; save(); layoutNav(); render();
  $('#views').scrollTo({ top: 0 });
}
function render() {
  ({ home: renderHome, music: renderMusic, notes: renderNotes, games: renderGames, clips: renderClips, profile: renderProfile })[S.tab]();
}

/* =========================================================
   EVENTS
   ========================================================= */
const A = {
  noop() { },
  tab: el => go(el.dataset.id),
  close: el => el.closest('.mbg')?._close(),
  'open-np': () => openSheet(),
  'close-np': () => closeSheet(),
  toggle: () => toggle(), next: () => next(), prev: () => prev(),
  shuffle: () => { S.shuffle = !S.shuffle; save(); if (P.cur) buildOrder(P.cur); renderSheet(); toast(S.shuffle ? 'Shuffle on' : 'Shuffle off'); },
  repeat: () => { S.repeat = { all: 'one', one: 'off', off: 'all' }[S.repeat]; save(); renderSheet(); toast({ all: 'Repeat all (cycle)', one: 'Repeat this song', off: 'Repeat off' }[S.repeat]); },
  fav: el => { const s = songById(el.dataset.id); s.fav = !s.fav; save(); updateAll(); if (S.tab === 'music') renderMusic(); },
  view: el => { P.view = el.dataset.id; renderMusic(); },
  play: el => { const id = el.dataset.id; if (id === P.cur) { toggle(); openSheet(); } else playSong(id); },
  'play-all': () => { S.shuffle = false; save(); const ids = listIds(P.view); if (ids.length) playSong(ids[0]); },
  'shuffle-all': () => { S.shuffle = true; save(); const ids = listIds(P.view); if (ids.length) playSong(ids[Math.floor(Math.random() * ids.length)]); },
  'add-songs': async () => addSongs(await pick('audio/*,.mp3,.m4a,.wav,.ogg,.flac', true)),
  'add-link': () => addFromLink(),
  vidbg: el => { S.vidbg = el.dataset.id === '1'; save(); renderProfile(); const sh = $('#sheet'); if (P.cur) { sh.dataset.sid = ''; updateAll(true); } },
  'song-menu': el => songMenu(el.dataset.id),
  'new-playlist': () => newPlaylist(), 'playlist-menu': () => playlistMenu(),
  'new-note': () => editNote(), 'edit-note': el => editNote(el.dataset.id),
  ck: el => { const n = S.notes.find(x => x.id === el.dataset.id); n.items[+el.dataset.k].done = !n.items[+el.dataset.k].done; save(); quiet(render); },
  'new-game': () => editGame(), 'edit-game': el => editGame(el.dataset.id), lightbox: el => lightbox(el.dataset.id),
  'new-list': () => newList(), 'clip-view': el => { clipView = el.dataset.id; renderClips(); }, 'add-clips': () => addClips(), 'open-clip': el => openClip(el.dataset.id), 'list-menu': () => listMenu(),
  avatar: async () => { const [f] = await pick('image/*'); if (!f) return; await dropFile(S.profile.avatar); S.profile.avatar = await storeFile(await shrink(f, 512)); save(); renderProfile(); },
  theme: el => { S.theme = el.dataset.id; save(); applyTheme(); renderProfile(); },
  'color-reset': () => { S.profile.accent = '#7c5cff'; delete S.profile.accent2; save(); applyTheme(); renderProfile(); toast('Colors reset'); },
  accent: el => { S.profile.accent = el.dataset.id; S.bg.auto = false; save(); applyTheme(); renderProfile(); },
  unlock: () => pinPrompt('Unlock vault', async pin => { try { const k = await deriveKey(pin, unb64(S.vault.salt)); vaultKey = k; await dec(S.vault.check); renderProfile(); } catch { vaultKey = null; toast('Wrong PIN'); return false; } }),
  'c-add': () => { if (vaultLocked()) return toast('Unlock the vault first'); codeEdit(); },
  'c-open': el => { if (!el.closest('.v-btns') || el.classList.contains('vitem')) codeView(el.dataset.id); },
  'c-edit': el => codeEdit(el.dataset.id),
  'c-dl': async el => { const it = S.vault.codes.find(i => i.id === el.dataset.id); const o = await codeRead(it); saveTextFile('Backup codes - ' + it.label, codeText(it.label, o)); toast('Saved as a file 📄'); },
  'c-dlall': async () => { let t = `RLNEX backup codes\n${'='.repeat(32)}\n\n`; for (const it of S.vault.codes) t += codeText(it.label, await codeRead(it)) + '\n'; saveTextFile('RLNEX backup codes', t); toast('Saved as a file 📄'); },
  'soc-copy': async el => { try { await navigator.clipboard.writeText(el.dataset.v); toast('Copied ' + el.dataset.v); } catch { toast(el.dataset.v); } },
  'v-add': () => vaultEdit(), 'v-edit': el => vaultEdit(el.dataset.id),
  'v-show': async el => { const it = S.vault.items.find(i => i.id === el.dataset.id); const t = $(`.pw[data-id="${it.id}"]`); if (t.dataset.on) { t.textContent = '••••••••'; delete t.dataset.on; } else { t.textContent = S.vault.pin ? await dec(it.pass) : it.pass; t.dataset.on = 1; } },
  'v-copyu': async el => { const it = S.vault.items.find(i => i.id === el.dataset.id); try { await navigator.clipboard.writeText(it.user || ''); toast('Username copied'); } catch { toast('Copy failed'); } },
  'v-copy': async el => { const it = S.vault.items.find(i => i.id === el.dataset.id); try { await navigator.clipboard.writeText(S.vault.pin ? await dec(it.pass) : it.pass); toast('Password copied'); } catch { toast('Copy failed'); } },
  'v-pin': async () => {
    const V = S.vault;
    if (!crypto?.subtle) return toast('Encryption not available here');
    if (!V.pin) return pinPrompt('Choose a PIN', async pin => {
      V.salt = b64(crypto.getRandomValues(new Uint8Array(16))); vaultKey = await deriveKey(pin, unb64(V.salt));
      for (const it of V.items) it.pass = await enc(it.pass); for (const it of (V.codes || [])) it.data = await enc(it.data); V.check = await enc('ok'); V.pin = true; save(); renderProfile(); toast('Vault encrypted 🔒');
    });
    if (vaultLocked()) return toast('Unlock the vault first');
    if (await askConfirm('Remove PIN? Passwords will be stored as plain text.', 'Remove')) { for (const it of V.items) it.pass = await dec(it.pass); for (const it of (V.codes || [])) it.data = await dec(it.data); V.pin = false; V.salt = V.check = null; vaultKey = null; save(); renderProfile(); }
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (!fn) return;
  if (el.dataset.act !== 'play' && el.dataset.act !== 'edit-note' && el.dataset.act !== 'edit-game' && el.dataset.act !== 'open-np' && el.dataset.act !== 'open-clip') e.stopPropagation();
  fn(el, e);
});
// keyboard shortcuts (PC)
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
  if (e.code === 'ArrowRight' && e.ctrlKey) next();
  if (e.code === 'ArrowLeft' && e.ctrlKey) prev();
  if (e.key === 'Escape') { const m = $$('.mbg').pop(); m ? m._close() : closeSheet(); }
});

/* =========================================================
   v1.1 — BACKGROUND (BG), HOME, QUEUE, SLEEP, SORT, SPEED …
   ========================================================= */
const quiet = fn => { const v = $('#views'); v.classList.add('quiet'); fn(); setTimeout(() => v.classList.remove('quiet'), 90); };
const buzz = (n = 8) => { try { navigator.vibrate?.(n); } catch { } };

/* ---------- background photo ---------- */
const BG_NAMES = ['BG.jpg', 'BG.jpeg', 'BG.png', 'BG.webp', 'bg.jpg', 'bg.jpeg', 'bg.png', 'bg.webp'];
async function findBgBlob() {
  try {
    if (window.rlnexNative?.readBg) { const r = await window.rlnexNative.readBg(); return r ? new Blob([r.data], { type: r.type }) : null; }
    for (const n of BG_NAMES) {
      try {
        const r = await fetch(n, { cache: 'no-store' });
        if (r.ok && (r.headers.get('content-type') || '').startsWith('image')) return await r.blob();
      } catch { }
    }
  } catch { }
  return null;
}
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, s, l];
}
function hsl2hex(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const x = v => Math.round(v * 255).toString(16).padStart(2, '0');
  return '#' + x(f(0)) + x(f(8)) + x(f(4));
}
function paletteFrom(im) {
  const N = 40, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N).data, bins = Array.from({ length: 18 }, () => ({ w: 0, x: 0, y: 0 }));
  for (let i = 0; i < d.length; i += 4) {
    const [h, s, l] = rgb2hsl(d[i], d[i + 1], d[i + 2]);
    if (s < .22 || l < .15 || l > .9) continue;
    const w = s * (1 - Math.abs(l - .5) * 1.4), k = Math.floor(h / 20) % 18;
    bins[k].w += w; bins[k].x += Math.cos(h * Math.PI / 180) * w; bins[k].y += Math.sin(h * Math.PI / 180) * w;
  }
  const ranked = bins.filter(b => b.w > 0).map(b => ({ w: b.w, h: (Math.atan2(b.y, b.x) * 180 / Math.PI + 360) % 360 })).sort((p, q) => q.w - p.w);
  if (!ranked.length || ranked[0].w < 2) return null;
  const hd = (a, b) => { const x = Math.abs(a - b) % 360; return Math.min(x, 360 - x); };
  const h1 = ranked[0].h, second = ranked.find(r => hd(r.h, h1) >= 45), h2 = second ? second.h : (h1 + 40) % 360;
  return { a: hsl2hex(h1, .82, .62), b: hsl2hex(h2, .78, .6) };
}
const getPalette = url => new Promise((res, rej) => { const im = new Image(); im.onload = () => { try { res(paletteFrom(im)); } catch (e) { rej(e); } }; im.onerror = rej; im.src = url; });

async function loadBg() {
  if (BG.owned) { URL.revokeObjectURL(BG.owned); BG.owned = null; }
  let url = null, src = 'none';
  if (S.bg.mode === 'custom' && S.bg.fileId) { url = await fileUrl(S.bg.fileId); if (url) src = 'custom'; }
  if (!url && S.bg.mode !== 'none') { const b = await findBgBlob(); if (b) { url = BG.owned = URL.createObjectURL(b); src = 'file'; } }
  BG.url = url; BG.src = src; BG.palette = null;
  const img = $('.bg-img');
  if (url) {
    BG.palette = await getPalette(url).catch(() => null);
    img.style.backgroundImage = `url("${url}")`;
  } else img.style.backgroundImage = 'none';
  applyTheme();
}
let _px = 0, _py = 0, _raf = 0;
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || !S.bg.motion || !BG.url) return;
  _px = (e.clientX / innerWidth - .5) * -26; _py = (e.clientY / innerHeight - .5) * -18;
  if (!_raf) _raf = requestAnimationFrame(() => { _raf = 0; $('.bg-par').style.transform = `translate3d(${_px}px,${_py}px,0)`; });
});
function bindBgControls() {
  const wire = (id, key) => {
    const el = $(id); if (!el) return;
    const paint = () => el.style.setProperty('--v', (el.value - el.min) / (el.max - el.min) * 100 + '%');
    paint();
    el.oninput = () => { S.bg[key] = +el.value; paint(); applyTheme(); };
    el.onchange = () => save();
  };
  wire('#bg-blur', 'blur'); wire('#bg-dim', 'dim'); wire('#bg-glass', 'glass');
  navigator.storage?.estimate?.().then(e => {
    const el = $('#stor'); if (!el) return;
    el.textContent = `${(e.usage / 1048576).toFixed(1)} MB used by RLNEX on this device` + (e.quota ? ` • about ${Math.round(e.quota / 1073741824)} GB available` : '');
  }).catch(() => { });
}

/* ---------- music extras: speed, sleep, queue, sort ---------- */
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
function syncPills() {
  const a = $('#p-speed'); if (a) a.textContent = (S.speed || 1) + 'x';
  const b = $('#p-sleep'); if (b) b.textContent = P.sleepEnd ? 'End of song' : P.sleepAt ? Math.max(1, Math.ceil((P.sleepAt - Date.now()) / 60000)) + ' min' : 'Sleep';
  const c = $('#p-sleep')?.closest('.pill'); if (c) c.classList.toggle('lit', !!(P.sleepEnd || P.sleepAt));
  const pv = $('#p-view'); if (pv) pv.textContent = flowOn() ? 'Flow' : 'Classic';
  const bo = $('#p-boost'); if (bo) { const on = (+S.boost || 1) > 1; bo.textContent = on ? Math.round(S.boost * 100) + '%' : 'Boost'; bo.closest('.pill').classList.toggle('lit', on); }
}
function setSleep(kind) {
  clearTimeout(P.sleepT); clearInterval(P.sleepI); P.sleepAt = 0; P.sleepEnd = false;
  if (kind === 'end') { P.sleepEnd = true; toast('Will stop after this song 🌙'); }
  else if (kind > 0) { P.sleepAt = Date.now() + kind * 60000; P.sleepT = setTimeout(fadeStop, kind * 60000); P.sleepI = setInterval(syncPills, 15000); toast(`Music stops in ${kind} min 🌙`); }
  else toast('Sleep timer off');
  syncPills();
}
function fadeStop() {
  clearInterval(P.sleepI); P.sleepAt = 0; let k = 0;
  const f = setInterval(() => { k++; audio.volume = Math.max(0, S.vol * (1 - k / 20)); if (k >= 20) { clearInterval(f); audio.pause(); audio.volume = S.vol; syncPills(); } }, 150);
}
function boostMenu() {
  const val = () => Math.round((+S.boost || 1) * 100);
  const m = modal(`<h3>Sound booster<button data-act="close">${ic('close')}</button></h3>
    <p class="note-small" style="margin-top:0">Need it louder than the normal maximum? Boost your music up to 3×. Your volume slider still works on top of this, and a limiter helps stop crackling.</p>
    <div class="boostval"><b id="bv">${val()}%</b><span id="bl"></span></div>
    <label class="slide"><span>Boost</span><input type="range" id="bs" min="100" max="300" step="5" value="${val()}"></label>
    <div class="seg" style="margin-top:16px">${[100, 150, 200, 250, 300].map(n => `<button data-b="${n}">${n}%</button>`).join('')}</div>
    <p class="note-small">⚠️ Above 200% some songs can sound harsh or distorted, and it can be hard on speakers and ears. Start low.</p>
    <div class="mfoot"><button class="btn" data-b="100">Reset to normal</button><button class="btn prime" data-act="close">Done</button></div>`);
  const sl = $('#bs', m.el), show = () => {
    const v = +sl.value; $('#bv', m.el).textContent = v + '%';
    $('#bl', m.el).textContent = v <= 100 ? 'Normal' : v <= 150 ? 'Louder' : v <= 200 ? 'Loud' : 'Max — careful!';
    $$('.seg button', m.el).forEach(b => b.classList.toggle('on', +b.dataset.b === v));
  };
  const apply = v => { S.boost = v / 100; ensureBoost(); save(); syncPills(); show(); };
  show();
  sl.addEventListener('input', () => apply(+sl.value));
  m.el.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; sl.value = b.dataset.b; apply(+b.dataset.b); });
}
function sleepMenu() {
  const m = modal(`<h3>Sleep timer<button data-act="close">${ic('close')}</button></h3><div class="menu">
    ${[15, 30, 45, 60].map(n => `<button data-s="${n}">${ic('moon', 20)} ${n} minutes</button>`).join('')}
    <button data-s="end">${ic('moon', 20)} After this song</button><button data-s="0">${ic('close', 20)} Off</button></div>`);
  m.el.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; m.close(); setSleep(b.dataset.s === 'end' ? 'end' : +b.dataset.s); });
}
function queueMenu() {
  const up = P.order.slice(P.idx + 1).map(songById).filter(Boolean);
  const m = modal(`<h3>Up next<button data-act="close">${ic('close')}</button></h3>
    ${up.length ? `<div class="menu">${up.map(s => `<button data-q="${s.id}">${coverHTML(s)}<span style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.title)}</b><small>${esc(s.artist || 'Unknown artist')}</small></span><small>${fmt(s.duration)}</small></button>`).join('')}</div>`
      : `<p class="note-small">That's the last song in the queue.</p>`}
    ${S.repeat === 'all' ? `<p class="note-small">🔁 Then it cycles back to the first song.</p>` : S.repeat === 'one' ? `<p class="note-small">🔂 Repeating this song.</p>` : ''}`);
  hydrate(m.el);
  m.el.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; m.close(); playSong(b.dataset.q, false); });
}
function sortMenu() {
  if (P.view === 'fav') return toast('Sort from All songs or a playlist');
  const cmp = {
    title: (a, b) => a.title.localeCompare(b.title), artist: (a, b) => (a.artist || '').localeCompare(b.artist || '') || a.title.localeCompare(b.title),
    new: (a, b) => (b.added || 0) - (a.added || 0), short: (a, b) => (a.duration || 0) - (b.duration || 0), long: (a, b) => (b.duration || 0) - (a.duration || 0)
  };
  const m = modal(`<h3>Sort songs<button data-act="close">${ic('close')}</button></h3><div class="menu">
    <button data-k="title">${ic('sort', 20)} Title A → Z</button><button data-k="artist">${ic('sort', 20)} Artist A → Z</button>
    <button data-k="new">${ic('sort', 20)} Recently added</button><button data-k="short">${ic('sort', 20)} Shortest first</button><button data-k="long">${ic('sort', 20)} Longest first</button></div>
    <p class="note-small">You can still drag songs by the ⋮⋮ handle after sorting.</p>`);
  m.el.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return; m.close();
    if (P.view === 'all') S.songs.sort(cmp[b.dataset.k]);
    else { const pl = S.playlists.find(p => p.id === P.view); pl.ids = pl.ids.map(songById).filter(Boolean).sort(cmp[b.dataset.k]).map(s => s.id); }
    save(); if (P.cur) buildOrder(P.cur); renderMusic(); toast('Sorted ✨');
  });
}
function setVol(v) {
  S.vol = clamp(v, 0, 1); audio.volume = S.vol; save();
  const el = $('#vol'); if (el) { el.value = S.vol; el.style.setProperty('--v', S.vol * 100 + '%'); }
}

/* ---------- v1.2 ABOUT / CREDITS ---------- */
const prettyDate = d => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('Copy failed — long-press to copy it'); } }
async function refreshApp() {
  toast('Checking for updates…');
  try {
    const rs = (await navigator.serviceWorker?.getRegistrations?.()) || [];
    for (const r of rs) { try { await r.update(); } catch { } }
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
  } catch { }
  location.reload();
}
function aboutMenu() {
  const m = modal(`<h3>About<button data-act="close">${ic('close')}</button></h3>
    <div class="abouthead"><img src="logo.svg" width="76" height="76" alt=""><div><b>${APP.name}</b><span>The all-in-one hub for gamers</span><div class="achips"><i>v${APP.version}</i><i class="sp">${APP.codename}</i><i>Updated ${esc(prettyDate(APP.updated))}</i></div></div></div>
    <div class="ainfo">
      <div><small>Version</small><b>${APP.version}</b></div>
      <div><small>Last updated</small><b>${esc(prettyDate(APP.updated))}</b></div>
      <div><small>Works on</small><b>${esc(APP.platforms)}</b></div>
      <div><small>Your data</small><b>On your device${(window.RLNEX_CLOUD || {}).url ? ' + cloud' : ''}</b></div>
    </div>
    <div class="devcard"><div class="dav">${esc(APP.dev[0].toUpperCase())}</div><div style="flex:1;min-width:0"><small>Owner &amp; developer</small><b>${esc(APP.dev)}</b><span>${ic('discord', 14)} Add / message me: <u>${esc(APP.discord)}</u></span></div><button class="mini-btn" data-a="copy-dc" aria-label="Copy Discord username">${ic('copy', 18)}</button></div>
    <p class="note-small" style="margin:8px 2px 14px">Found a bug, need help, or have an idea for RLNEX? Message <b>${esc(APP.dev)}</b> on Discord (username <b>${esc(APP.discord)}</b>). Tap “Copy app info” and paste it in your message so the dev can see your version.</p>
    <h4 class="ah">What's new</h4>
    ${APP.notes.map(([v, d, items], i) => `<details class="rel" ${i === 0 ? 'open' : ''}><summary><b>v${v}</b>${d ? `<small>${esc(prettyDate(d))}</small>` : ''}</summary><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}
    <h4 class="ah">Credits</h4>
    <p class="note-small" style="margin-top:0">Designed &amp; built by <b>${esc(APP.dev)}</b> for gamers and friends. Optional cloud accounts run on Supabase. Everything you save stays yours.</p>
    <div class="row2" style="margin-top:12px"><button class="btn" data-a="copy-dc">${ic('discord', 18)} Copy Discord</button><button class="btn" data-a="copy-info">${ic('copy', 18)} Copy app info</button><button class="btn" data-a="update">${ic('refresh', 18)} Check for updates</button><button class="btn" data-a="guide">${ic('info', 18)} How to use</button></div>
    <p class="note-small">Update check reloads the app with the newest files. Your songs, notes and saves are not touched.</p>`);
  m.el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'copy-dc') copyText(APP.discord, 'Discord username copied');
    if (b.dataset.a === 'copy-info') copyText(`${APP.name} v${APP.version} (updated ${APP.updated}) • ${navigator.userAgent}`, 'App info copied');
    if (b.dataset.a === 'update') refreshApp();
    if (b.dataset.a === 'guide') { m.close(); setTimeout(() => guideMenu(), 250); }
  });
}

/* ---------- HOME ---------- */
const TIPS = [
  'Tap any info chip on a game card to copy your ID in one tap.',
  'Drag the ⋮⋮ handle on a song to reorder your playlist.',
  'Press Space to play / pause on PC. Arrow keys seek and change volume.',
  'Use the sleep timer in the player to fall asleep to your playlist.',
  'Star your best clips, then filter by ★ Favorites in Replay Clips.',
  'Make your own background: drop a photo named BG.jpg in the www folder.'
];
function renderHome() {
  const h = new Date().getHours(), p = S.profile, cur = songById(P.cur);
  const greet = h < 5 ? 'Still up?' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const secs = S.songs.reduce((a, s) => a + (s.duration || 0), 0);
  const dur = S.songs.length ? (secs >= 3600 ? `${Math.floor(secs / 3600)}h ${Math.round(secs % 3600 / 60)}m of music` : (secs >= 60 ? `${Math.round(secs / 60)} min of music` : `${Math.round(secs)} sec of music`)) : 'Add your tracks';
  const nClips = S.clipLists.reduce((a, l) => a + l.clips.length, 0), nMem = S.games.reduce((a, g) => a + g.memories.length, 0);
  const notes = [...S.notes].sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated)).slice(0, 8);
  const recent = S.clipLists.flatMap(l => l.clips.slice(-6).map(c => ({ c, l: l.id }))).reverse().slice(0, 8);
  const tile = (tab, icon, n, label, sub) => `<button class="tile" data-act="tab" data-id="${tab}"><span class="ti">${ic(icon, 22)}</span><b>${n}</b><span class="tl">${label}</span><small>${sub}</small></button>`;
  $('#views').innerHTML = `<section class="view home">
    <div class="head"><div><small>${greet}</small><h2><span class="nm fx-${p.fx || 'gradient'}" style="${nameStyle(p)}">${esc(p.name || 'Gamer')}</span> <span class="grad">✦</span></h2></div>
      <div class="avatar sm" data-act="tab" data-id="profile" ${p.avatar ? `data-fid="${p.avatar}"` : ''}><span>${esc((p.name || 'G')[0].toUpperCase())}</span></div></div>
    ${cur ? `<div class="hero" data-act="open-np">${coverHTML(cur)}<div class="meta"><small>${audio.paused ? 'Paused' : 'Now playing'}</small><b>${esc(cur.title)}</b><span>${esc(cur.artist || 'Unknown artist')}</span></div><button class="pp" data-act="toggle">${ic(audio.paused ? 'play' : 'pause', 22)}</button></div>`
      : `<div class="hero" data-act="tab" data-id="music"><div class="cover" style="background-image:linear-gradient(135deg,var(--accent),var(--accent2))">${ic('music', 30)}</div><div class="meta"><small>Your soundtrack</small><b>Pick something to play</b><span>${S.songs.length ? 'Open your library' : 'Add your first songs'}</span></div><span class="pp">${ic('play', 22)}</span></div>`}
    <div class="qa">
      <button data-act="quick" data-id="song"><i>${ic('music', 22)}</i>Add music</button>
      <button data-act="quick" data-id="note"><i>${ic('note', 22)}</i>New note</button>
      <button data-act="quick" data-id="game"><i>${ic('game', 22)}</i>Game card</button>
      <button data-act="quick" data-id="list"><i>${ic('clip', 22)}</i>Clip list</button></div>
    <div class="tiles">
      ${tile('music', 'music', S.songs.length, 'Songs', dur)}
      ${tile('notes', 'note', S.notes.length, 'Notes', S.notes.filter(n => n.pinned).length + ' pinned')}
      ${tile('games', 'game', S.games.length, 'Game cards', nMem + ' memories')}
      ${tile('clips', 'clip', nClips, 'Clips', S.clipLists.length + (S.clipLists.length === 1 ? ' list' : ' lists'))}</div>
    ${notes.length ? `<div class="sech"><h3>Recent notes</h3><button data-act="tab" data-id="notes">See all</button></div><div class="strip">${notes.map((n, i) => noteCard(n, i)).join('')}</div>` : ''}
    ${S.games.length ? `<div class="sech"><h3>Your games</h3><button data-act="tab" data-id="games">See all</button></div><div class="strip">${S.games.map(g => `<div class="gmini" style="--ac:${g.accent}" data-act="edit-game" data-id="${g.id}"><div class="bn" ${g.coverId ? `data-fid="${g.coverId}"` : ''}></div><div class="bd"><b>${esc(g.name)}</b><span>${esc((g.fields.find(f => f.v) || {}).v || 'Tap to edit')}</span></div></div>`).join('')}</div>` : ''}
    ${recent.length ? `<div class="sech"><h3>Latest clips</h3><button data-act="tab" data-id="clips">See all</button></div><div class="strip">${recent.map(({ c, l }, i) => `<div class="vid" data-act="home-clip" data-id="${c.id}" data-l="${l}" style="--i:${i}"><video muted playsinline preload="metadata" data-vfid="${c.fileId}" data-thumb="1"></video><div class="play">${ic('play', 22)}</div><div class="t">${esc(c.title)}</div></div>`).join('')}</div>` : ''}
    ${typeof cloudHomeCard === 'function' ? cloudHomeCard() : ''}
    <div class="tip"><span style="font-size:22px">💡</span><span>${TIPS[new Date().getDate() % TIPS.length]}</span></div>
  </section>`;
  hydrate($('#views'));
}

/* ---------- new actions ---------- */
Object.assign(A, {
  boost: () => boostMenu(),
  'close-player': () => closePlayer(),
  about: () => aboutMenu(),
  speed: () => { const i = SPEEDS.indexOf(S.speed || 1); S.speed = SPEEDS[(i + 1) % SPEEDS.length]; audio.playbackRate = S.speed; save(); syncPills(); toast('Speed ' + S.speed + 'x'); },
  sleep: () => sleepMenu(), queue: () => queueMenu(), sort: () => sortMenu(),
  quick: el => {
    const k = el.dataset.id;
    if (k === 'song') { go('music'); A['add-songs'](); }
    if (k === 'note') { go('notes'); editNote(); }
    if (k === 'game') { go('games'); editGame(); }
    if (k === 'list') { go('clips'); newList(); }
  },
  'home-clip': el => { clipView = el.dataset.l; go('clips'); openClip(el.dataset.id); },
  'copy-fact': async el => { const v = el.dataset.v; if (!v) return; try { await navigator.clipboard.writeText(v); toast('Copied “' + v + '”'); buzz(); } catch { toast('Copy failed'); } },
  'clip-fav': el => { const L = S.clipLists.find(l => l.id === clipView); const c = L?.clips.find(x => x.id === el.dataset.id); if (!c) return; c.fav = !c.fav; save(); buzz(); quiet(renderClips); },
  'clip-favs': () => { clipFavOnly = !clipFavOnly; quiet(renderClips); },
  'bg-pick': async () => {
    const [f] = await pick('image/*'); if (!f) return;
    const old = S.bg.fileId; S.bg.fileId = await storeFile(await shrink(f, 2400)); S.bg.mode = 'custom'; await dropFile(old);
    save(); await loadBg(); renderProfile(); toast('Background set ✨');
  },
  'bg-file': async () => { await dropFile(S.bg.fileId); S.bg.fileId = null; S.bg.mode = 'file'; save(); await loadBg(); renderProfile(); toast(BG.src === 'file' ? 'Using your BG file' : 'No BG file found in the app folder'); },
  'bg-none': async () => { S.bg.mode = 'none'; save(); await loadBg(); renderProfile(); },
  'bg-auto': () => { S.bg.auto = !S.bg.auto; save(); applyTheme(); renderProfile(); },
  'bg-motion': () => { S.bg.motion = !S.bg.motion; save(); applyTheme(); if (!S.bg.motion) $('.bg-par').style.transform = ''; renderProfile(); }
});

/* more keyboard shortcuts (PC) */
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || !P.cur) return;
  if (e.shiftKey && flowOn() && $('#sheet.on') && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) { e.preventDefault(); flowGo(FLOW.target + (e.code === 'ArrowRight' ? 1 : -1)); return; }
  if (e.code === 'ArrowRight' && audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
  if (e.code === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
  if (e.code === 'ArrowUp') { e.preventDefault(); setVol(S.vol + .05); }
  if (e.code === 'ArrowDown') { e.preventDefault(); setVol(S.vol - .05); }
  if (e.code === 'KeyM') { if (S.vol > 0) { P.lastVol = S.vol; setVol(0); } else setVol(P.lastVol || .8); }
  if (e.code === 'KeyS') A.shuffle();
  if (e.code === 'KeyR') A.repeat();
});
try { navigator.storage?.persist?.(); } catch { }

/* =========================================================
   v2 SPECIAL UPDATE — shared color tools
   ========================================================= */
const hexRgb = h => [1, 3, 5].map(i => parseInt(hex6(h).slice(i, i + 2), 16));
const hexLum = h => { const [r, g, b] = hexRgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const autoPair = c => { const [h, s, l] = rgb2hsl(...hexRgb(c)); return hsl2hex((h + 32) % 360, Math.min(1, s * 1.05 + .05), Math.max(.2, Math.min(.68, l - .1))); };
const gradOf = (c1, c2) => `linear-gradient(135deg,${c1},${c2 || autoPair(c1)})`;
const inkOf = (c1, c2) => ((hexLum(c1) + hexLum(c2 || autoPair(c1))) / 2) > .42 ? 'dark' : 'light';
const firstHex = s => (String(s || '').match(/#[0-9a-f]{6}/i) || ['#7c5cff'])[0];
const colorRow = (id, title, sub, val, extra = '') => `<div class="colrow"><label class="cdot"><input type="color" id="${id}" value="${hex6(val)}"></label><div class="cmeta"><b>${title}</b><span>${sub}</span></div><input class="hexin" id="${id}-h" value="${hex6(val)}" maxlength="7" spellcheck="false" autocapitalize="off" aria-label="${title} hex code">${extra}</div>`;
/* live color input + hex box; returns a setter so other code can move the picker */
function bindColor(root, id, cb) {
  const c = $('#' + id, root), h = $('#' + id + '-h', root);
  c.addEventListener('input', () => { h.value = c.value; cb(c.value, false); });
  c.addEventListener('change', () => cb(c.value, true));
  h.addEventListener('change', () => { const v = normHex(h.value); if (!v) { toast('Use a color code like #ff3366'); h.value = c.value; return; } c.value = v; h.value = v; cb(v, true); });
  return v => { c.value = hex6(v); h.value = hex6(v); };
}
const noStatic = html => html.replace(/\sdata-act="[^"]*"/g, '').replace(/\sdata-id="[^"]*"/g, '');
const raf1 = fn => { let q = 0; return (...a) => { if (q) return; q = requestAnimationFrame(() => { q = 0; fn(...a); }); }; };

/* =========================================================
   NOTES — studio editor (v2)
   ========================================================= */
function editNote(id) {
  const ex = S.notes.find(n => n.id === id);
  const d = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid(), title: '', emoji: '📝', color: GRADS[0], mode: 'text', body: '', items: [{ t: '', done: false }], tags: [], pinned: false, coverId: null, updated: Date.now() };
  d.tags = d.tags || []; if (!d.items || !d.items.length) d.items = [{ t: '', done: false }];
  let newCover = null, rmCover = false, tmpCover = null, c2manual = !!(d.c1 && d.c2 && d.c2 !== autoPair(d.c1));
  const m = modal('', { cls: 'studio' });
  m.el.innerHTML = `<div class="st-top"><b>${ex ? 'Edit note' : 'New note'}</b><span class="row2"><button class="st-ib" data-a="pin" aria-label="Pin note">${ic('pin', 20)}</button><button class="st-ib" data-act="close" aria-label="Close">${ic('close', 20)}</button></span></div>
  <div class="st-scroll">
    <div class="st-prev"><div id="pv"></div></div>
    <label class="field st-s" style="--d:1"><span>Title</span><input data-k="title" class="bigin" value="${esc(d.title)}" placeholder="Big idea…" maxlength="80"></label>
    <div class="field st-s" style="--d:2"><span>Color</span>
      <div class="st-sw" id="nsw">${GRADS.map((g, i) => `<button class="sw" data-a="color" data-v="${i}" style="background:${g}" aria-label="Color ${i + 1}"></button>`).join('')}<button class="sw rainbow" data-a="anycolor" title="Any color" aria-label="Any color"></button></div>
      <div class="st-cust" id="ncust"><div>${colorRow('ncA', 'Color 1', 'Pick any color you like', d.c1 || '#7c5cff')}${colorRow('ncB', 'Color 2', 'The color it blends into', d.c2 || autoPair(d.c1 || '#7c5cff'), `<button class="mini-btn" data-a="autopair" title="Match automatically" aria-label="Match automatically">${ic('refresh', 18)}</button>`)}</div></div></div>
    <div class="field st-s" style="--d:3"><span>Mood</span><div class="emojis hs" id="nem">${EMOJIS.map(e => `<button data-a="emoji" data-v="${e}">${e}</button>`).join('')}<input id="nemo" class="emo-in" maxlength="4" placeholder="＋" aria-label="Type any emoji"></div></div>
    <div class="field st-s" style="--d:4"><span>Type</span><div class="seg2" id="nmode" data-v="${d.mode}"><i></i><button data-a="mode" data-v="text">Text</button><button data-a="mode" data-v="list">Checklist</button></div></div>
    <div class="st-s" style="--d:5"><label class="field" id="pane-text"><span>Write</span><textarea data-k="body" id="nbody" placeholder="Strats, ideas, anything…">${esc(d.body)}</textarea></label>
      <div class="field cklist" id="pane-list"><span>Items</span><div id="nitems"></div><button class="btn" data-a="additem" style="width:100%;margin-top:4px">${ic('plus', 18)} Add item</button></div></div>
    <div class="field st-s" style="--d:6"><span>Tags</span><div class="tagbox" id="ntagbox"><div id="ntags"></div><input id="ntag" placeholder="Add a tag, press Enter" maxlength="24"></div></div>
    <div class="field st-s" style="--d:7"><span>Cover image (optional)</span><div class="row2"><button class="btn" data-a="cover">${ic('image', 18)} <span id="ncl"></span></button><button class="btn" data-a="rmcover" id="nrm">Remove</button></div></div>
  </div>
  <div class="st-foot">${ex ? `<button class="btn danger" data-a="del" aria-label="Delete">${ic('trash', 18)}</button>` : ''}<button class="btn" data-a="copy" aria-label="Copy as text" style="flex:none">${ic('copy', 18)}</button>${ex ? `<button class="btn" data-a="dup" style="flex:none">Duplicate</button>` : ''}<button class="btn prime" data-a="save">Save note</button></div>`;
  const $$$ = s => $(s, m.el);
  const setA = bindColor(m.el, 'ncA', v => { d.c1 = v; if (!c2manual) { d.c2 = autoPair(v); setB(d.c2); } paint(); });
  const setB = bindColor(m.el, 'ncB', v => { d.c1 = d.c1 || '#7c5cff'; d.c2 = v; c2manual = true; paint(); });
  const paint = () => { if (d.c1) { d.color = gradOf(d.c1, d.c2); d.ink = inkOf(d.c1, d.c2); } else delete d.ink; up(true); marks(); };
  const marks = () => {
    $$('#nsw .sw[data-v]', m.el).forEach((b, i) => b.classList.toggle('on', !d.c1 && d.color === GRADS[i]));
    $$$('#nsw .rainbow').classList.toggle('on', !!d.c1);
    $$$('#nsw .rainbow').style.background = d.c1 ? gradOf(d.c1, d.c2) : '';
    $$$('#ncust').classList.toggle('open', !!d.c1 || $$$('#ncust').classList.contains('open'));
    $$('#nem button', m.el).forEach(b => b.classList.toggle('on', b.dataset.v === d.emoji));
    $$$('#nmode').dataset.v = d.mode;
    $$$('#pane-text').hidden = d.mode !== 'text'; $$$('#pane-list').hidden = d.mode !== 'list';
    $$$('[data-a=pin]').style.color = d.pinned ? 'var(--accent2)' : '';
    const has = rmCover ? !!tmpCover : !!(tmpCover || d.coverId);
    $$$('#ncl').textContent = has ? 'Change image' : 'Add image'; $$$('#nrm').style.display = has ? '' : 'none';
  };
  const up = (pulse) => {
    const pv = $$$('#pv'), cv = rmCover ? tmpCover : (tmpCover || d.coverId);
    pv.innerHTML = noStatic(noteCard({ ...d, coverId: cv }, 0)); hydrate(pv);
    m.el.style.setProperty('--tint', d.c1 || firstHex(d.color));
    if (pulse) { pv.classList.remove('pulse'); void pv.offsetWidth; pv.classList.add('pulse'); }
  };
  const upSoon = raf1(() => up(false));
  const itemRow = (it, k) => `<div class="frow it" data-ix="${k}"><i class="${it.done ? 'done' : ''}" data-a="tick" data-v="${k}">${it.done ? ic('check', 14) : ''}</i><input data-ik="${k}" value="${esc(it.t)}" placeholder="To do…"><button data-a="rmitem" data-v="${k}" aria-label="Remove item">${ic('close', 18)}</button></div>`;
  const drawItems = focus => {
    const box = $$$('#nitems'); box.innerHTML = d.items.map(itemRow).join('');
    if (focus != null) { const row = box.children[focus]; if (row) { row.classList.add('new'); $('input', row).focus(); } }
  };
  const drawTags = () => { $$$('#ntags').innerHTML = d.tags.map(t => `<span class="tg" data-a="rmtag" data-v="${esc(t)}">#${esc(t)} <b>×</b></span>`).join(''); };
  drawItems(); drawTags(); marks(); up(false);
  m.el.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.k) { d[t.dataset.k] = t.value; upSoon(); }
    if (t.dataset.ik !== undefined) { d.items[+t.dataset.ik].t = t.value; upSoon(); }
    if (t.id === 'nemo') { const g = [...t.value.trim()][0]; if (g) { d.emoji = g; marks(); upSoon(); } }
  });
  m.el.addEventListener('keydown', e => {
    const t = e.target;
    if (t.dataset.ik !== undefined) {
      const k = +t.dataset.ik;
      if (e.key === 'Enter') { e.preventDefault(); d.items.splice(k + 1, 0, { t: '', done: false }); drawItems(k + 1); }
      if (e.key === 'Backspace' && !t.value && d.items.length > 1) { e.preventDefault(); d.items.splice(k, 1); drawItems(Math.max(0, k - 1)); up(false); }
    }
    if (t.id === 'ntag' && (e.key === 'Enter' || e.key === ',')) {
      e.preventDefault(); const v = t.value.trim().replace(/^#/, '').replace(/,/g, ''); if (v && !d.tags.includes(v)) { d.tags.push(v); drawTags(); up(false); } t.value = '';
    }
  });
  m.el.addEventListener('blur', e => { if (e.target.id === 'ntag') { const v = e.target.value.trim().replace(/^#/, '').replace(/,/g, ''); if (v && !d.tags.includes(v)) { d.tags.push(v); e.target.value = ''; drawTags(); up(false); } } }, true);
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const v = b.dataset.v;
    switch (b.dataset.a) {
      case 'pin': d.pinned = !d.pinned; marks(); up(true); buzz(); return;
      case 'emoji': d.emoji = v; marks(); up(true); return;
      case 'color': d.color = GRADS[+v]; delete d.c1; delete d.c2; c2manual = false; paint(); return;
      case 'anycolor': { const open = $$$('#ncust'); if (!d.c1) { d.c1 = firstHex(d.color); d.c2 = autoPair(d.c1); c2manual = false; setA(d.c1); setB(d.c2); open.classList.add('open'); paint(); } else open.classList.toggle('open'); return; }
      case 'autopair': c2manual = false; d.c1 = d.c1 || '#7c5cff'; d.c2 = autoPair(d.c1); setB(d.c2); paint(); return;
      case 'mode': d.mode = v; marks(); if (v === 'list') { const f = d.items.findIndex(i => !i.t); drawItems(f >= 0 ? f : null); } return;
      case 'tick': d.items[+v].done = !d.items[+v].done; b.classList.toggle('done', d.items[+v].done); b.innerHTML = d.items[+v].done ? ic('check', 14) : ''; up(false); return;
      case 'rmitem': { const row = b.closest('.frow'); row.classList.add('out'); setTimeout(() => { d.items.splice(+v, 1); if (!d.items.length) d.items.push({ t: '', done: false }); drawItems(); up(false); }, 180); return; }
      case 'additem': d.items.push({ t: '', done: false }); drawItems(d.items.length - 1); return;
      case 'rmtag': d.tags = d.tags.filter(x => x !== v); drawTags(); up(false); return;
      case 'cover': { const [f] = await pick('image/*'); if (f) { newCover = await shrink(f, 1200); rmCover = false; tmpCover = 'tmp' + uid(); urls.set(tmpCover, URL.createObjectURL(newCover)); marks(); up(true); } return; }
      case 'rmcover': newCover = null; tmpCover = null; rmCover = true; marks(); up(true); return;
      case 'copy': { const t = (d.title || 'Untitled') + '\n' + (d.mode === 'list' ? d.items.map(i => (i.done ? '[x] ' : '[ ] ') + i.t).join('\n') : d.body); try { await navigator.clipboard.writeText(t); toast('Note copied'); } catch { toast('Copy failed'); } return; }
      case 'dup': { const c = JSON.parse(JSON.stringify(d)); c.id = uid(); c.title = (c.title || 'Untitled') + ' copy'; c.coverId = null; c.pinned = false; c.updated = Date.now(); S.notes.unshift(c); save(); m.close(); render(); toast('Duplicated'); return; }
      case 'del': if (await askConfirm('Delete this note?')) { await dropFile(ex.coverId); S.notes = S.notes.filter(n => n.id !== ex.id); save(); m.close(); render(); } return;
      case 'save': {
        d.items = d.items.filter(i => i.t.trim());
        if (rmCover && ex?.coverId) { await dropFile(ex.coverId); d.coverId = null; }
        if (newCover) { if (d.coverId) await dropFile(d.coverId); d.coverId = await storeFile(newCover); }
        d.updated = Date.now();
        if (ex) S.notes[S.notes.indexOf(ex)] = d; else S.notes.unshift(d);
        save(); m.close(); render(); toast('Note saved ✨'); return;
      }
    }
  });
  if (!ex) setTimeout(() => $('[data-k=title]', m.el)?.focus(), 350);
}

/* =========================================================
   GAME CARDS — studio editor (v2)
   ========================================================= */
const QUICK_FIELDS = ['Platform', 'Username / ID', 'Club', 'Rank', 'Hours played', 'Region', 'Main'];
function editGame(id) {
  const ex = S.games.find(g => g.id === id);
  const d = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid(), name: '', accent: ACCENTS[0], coverId: null, memories: [], fields: [{ k: 'Platform', v: '' }, { k: 'Username / ID', v: '' }, { k: 'Club', v: '' }, { k: 'Rank', v: '' }] };
  const newFiles = new Map(), removed = new Set(); let newCover = null, rmCover = false, tmpCover = null;
  const m = modal('', { cls: 'studio' });
  m.el.innerHTML = `<div class="st-top"><b>${ex ? 'Edit card' : 'New game card'}</b><button class="st-ib" data-act="close" aria-label="Close">${ic('close', 20)}</button></div>
  <div class="st-scroll">
    <div class="st-prev"><div id="gpv"></div></div>
    <label class="field st-s" style="--d:1"><span>Game</span><input data-k="name" class="bigin" value="${esc(d.name)}" placeholder="Rocket League" maxlength="40"></label>
    <div class="field st-s" style="--d:2"><span>Card color</span>
      <div class="st-sw" id="gsw">${ACCENTS.map(a => `<button class="sw" data-a="accent" data-v="${a}" style="background:${a}" aria-label="${a}"></button>`).join('')}<button class="sw rainbow" data-a="anycolor" title="Any color" aria-label="Any color"></button></div>
      <div class="st-cust" id="gcust"><div>${colorRow('gcA', 'Main color', 'Any color — tap the dot or type a hex code', d.accent)}${colorRow('gcB', 'Second color', 'Optional, for the title glow', d.ac2 || '#00e0c6', `<button class="mini-btn" data-a="rmac2" title="Use the app color" aria-label="Reset second color">${ic('refresh', 18)}</button>`)}</div></div></div>
    <div class="field st-s" style="--d:3"><span>Game photo / banner</span><div class="row2"><button class="btn" data-a="cover">${ic('image', 18)} <span id="gcl"></span></button><button class="btn" data-a="rmcover" id="grm">Remove</button></div></div>
    <div class="field st-s" style="--d:4"><span>Info (account, club, rank…)</span><div class="qchips" id="gq">${QUICK_FIELDS.map(q => `<button data-a="qadd" data-v="${q}">+ ${q}</button>`).join('')}</div><div id="gfields"></div><button class="btn" data-a="addfield" style="width:100%">${ic('plus', 18)} Add custom info</button></div>
    <div class="field st-s" style="--d:5"><span>Memory photos</span><div class="thumbs" id="gmem"></div></div>
  </div>
  <div class="st-foot">${ex ? `<button class="btn danger" data-a="del" aria-label="Delete">${ic('trash', 18)}</button>` : ''}<button class="btn prime" data-a="save">Save card</button></div>`;
  const $$$ = s => $(s, m.el);
  const setA = bindColor(m.el, 'gcA', v => { d.accent = v; marks(); up(true); });
  const setB = bindColor(m.el, 'gcB', v => { d.ac2 = v; up(true); });
  const marks = () => {
    $$('#gsw .sw[data-v]', m.el).forEach(b => b.classList.toggle('on', b.dataset.v === d.accent));
    const custom = !ACCENTS.includes(d.accent); const rb = $$$('#gsw .rainbow');
    rb.classList.toggle('on', custom); rb.style.background = custom ? d.accent : '';
    if (custom) $$$('#gcust').classList.add('open');
    const has = rmCover ? !!tmpCover : !!(tmpCover || d.coverId);
    $$$('#gcl').textContent = has ? 'Replace photo' : 'Add photo'; $$$('#grm').style.display = has ? '' : 'none';
    $$('#gq button', m.el).forEach(b => b.classList.toggle('used', d.fields.some(f => f.k === b.dataset.v)));
  };
  const up = pulse => {
    const pv = $$$('#gpv'), cv = rmCover ? tmpCover : (tmpCover || d.coverId);
    pv.innerHTML = noStatic(gameCard({ ...d, name: d.name || 'Your game', coverId: cv }, 0)); hydrate(pv);
    m.el.style.setProperty('--tint', d.accent);
    if (pulse) { pv.classList.remove('pulse'); void pv.offsetWidth; pv.classList.add('pulse'); }
  };
  const upSoon = raf1(() => up(false));
  const frow = (f, k) => `<div class="frow it" data-ix="${k}"><input data-fk="${k}" value="${esc(f.k)}" placeholder="Label" style="max-width:38%"><input data-fv="${k}" value="${esc(f.v)}" placeholder="Value"><button data-a="rmfield" data-v="${k}" aria-label="Remove">${ic('close', 18)}</button></div>`;
  const drawFields = focus => { const box = $$$('#gfields'); box.innerHTML = d.fields.map(frow).join(''); if (focus != null) { const r = box.children[focus]; if (r) { r.classList.add('new'); $('[data-fv]', r).focus(); } } marks(); };
  const drawMem = () => { $$$('#gmem').innerHTML = d.memories.map(fid => `<div class="th" data-fid="${fid}"><button data-a="rmmem" data-v="${fid}" aria-label="Remove photo">×</button></div>`).join('') + `<div class="th add" data-a="addmem">${ic('plus')}</div>`; hydrate($$$('#gmem')); };
  drawFields(); drawMem(); marks(); up(false);
  if (d.ac2) setB(d.ac2);
  m.el.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.k) { d[t.dataset.k] = t.value; upSoon(); }
    if (t.dataset.fk !== undefined) { d.fields[+t.dataset.fk].k = t.value; upSoon(); }
    if (t.dataset.fv !== undefined) { d.fields[+t.dataset.fv].v = t.value; upSoon(); }
  });
  m.el.addEventListener('keydown', e => { const t = e.target; if (e.key === 'Enter' && t.dataset.fv !== undefined) { e.preventDefault(); d.fields.splice(+t.dataset.fv + 1, 0, { k: '', v: '' }); drawFields(+t.dataset.fv + 1); const r = $$$('#gfields').children[+t.dataset.fv + 1]; $('[data-fk]', r)?.focus(); } });
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const v = b.dataset.v;
    switch (b.dataset.a) {
      case 'accent': d.accent = v; setA(v); marks(); up(true); return;
      case 'anycolor': { const o = $$$('#gcust'); if (ACCENTS.includes(d.accent)) { setA(d.accent); o.classList.add('open'); } else o.classList.toggle('open'); return; }
      case 'rmac2': delete d.ac2; setB('#00e0c6'); up(true); return;
      case 'cover': { const [f] = await pick('image/*'); if (f) { newCover = await shrink(f, 1400); rmCover = false; tmpCover = 'tmp' + uid(); urls.set(tmpCover, URL.createObjectURL(newCover)); marks(); up(true); } return; }
      case 'rmcover': newCover = null; tmpCover = null; rmCover = true; marks(); up(true); return;
      case 'qadd': { if (d.fields.some(f => f.k === v)) { const k = d.fields.findIndex(f => f.k === v); $('[data-fv="' + k + '"]', m.el)?.focus(); return; } const blank = d.fields.findIndex(f => !f.k && !f.v); if (blank >= 0) d.fields[blank].k = v; else d.fields.push({ k: v, v: '' }); drawFields(blank >= 0 ? blank : d.fields.length - 1); up(false); return; }
      case 'addfield': d.fields.push({ k: '', v: '' }); drawFields(d.fields.length - 1); $('[data-fk]:last-of-type', $$$('#gfields').lastElementChild)?.focus(); return;
      case 'rmfield': { const row = b.closest('.frow'); row.classList.add('out'); setTimeout(() => { d.fields.splice(+v, 1); drawFields(); up(false); }, 180); return; }
      case 'addmem': { const fs = await pick('image/*', true); for (const f of fs) { const fid = uid(), bl = await shrink(f); newFiles.set(fid, bl); urls.set(fid, URL.createObjectURL(bl)); d.memories.push(fid); } drawMem(); up(false); return; }
      case 'rmmem': { const th = b.closest('.th'); th.classList.add('out'); setTimeout(() => { d.memories = d.memories.filter(x => x !== v); newFiles.delete(v); if (ex?.memories.includes(v)) removed.add(v); drawMem(); up(false); }, 200); return; }
      case 'del': if (await askConfirm('Delete this game card?')) { for (const x of [ex.coverId, ...ex.memories]) await dropFile(x); S.games = S.games.filter(g => g.id !== ex.id); save(); m.close(); render(); } return;
      case 'save': {
        if (!d.name.trim()) { toast('Give the game a name'); $('[data-k=name]', m.el).focus(); return; }
        d.fields = d.fields.filter(f => f.k.trim() || f.v.trim());
        if (rmCover && ex?.coverId) { await dropFile(ex.coverId); d.coverId = null; }
        if (newCover) { if (d.coverId) await dropFile(d.coverId); d.coverId = await storeFile(newCover); }
        for (const [fid, blob] of newFiles) await idb.put(fid, blob);
        for (const r of removed) await dropFile(r);
        if (ex) S.games[S.games.indexOf(ex)] = d; else S.games.unshift(d);
        save(); m.close(); render(); toast('Card saved 🎮'); return;
      }
    }
  });
  if (!ex) setTimeout(() => $('[data-k=name]', m.el)?.focus(), 350);
}

/* =========================================================
   PROFILE v2 — banner, status, name fonts, layouts
   ========================================================= */
/* [id, label, css family, weight, size multiplier] — fonts are bundled in /fonts (SIL Open Font License) */
const FONTS = [
  ['default', 'Default', 'inherit', 800, 1], ['orbitron', 'Orbitron', "'RL Orbitron',sans-serif", 700, .82], ['audiowide', 'Audiowide', "'RL Audiowide',sans-serif", 400, .86],
  ['russo', 'Russo One', "'RL Russo',sans-serif", 400, .94], ['rajdhani', 'Rajdhani', "'RL Rajdhani',sans-serif", 700, 1.1], ['bebas', 'Bebas Neue', "'RL Bebas',sans-serif", 400, 1.2],
  ['righteous', 'Righteous', "'RL Righteous',sans-serif", 400, .96], ['grotesk', 'Space Grotesk', "'RL Grotesk',sans-serif", 700, .98], ['playfair', 'Playfair', "'RL Playfair',serif", 700, .98],
  ['pacifico', 'Pacifico', "'RL Pacifico',cursive", 400, .9], ['caveat', 'Caveat', "'RL Caveat',cursive", 700, 1.2], ['marker', 'Marker', "'RL Marker',cursive", 400, .92],
  ['pixel', 'Pixel', "'RL Pixel',monospace", 400, .58], ['monoton', 'Monoton', "'RL Monoton',cursive", 400, .8]
];
const fontOf = id => FONTS.find(f => f[0] === id) || FONTS[0];
const nameStyle = p => { const f = fontOf(p.font); return `font-family:${f[2]};font-weight:${f[3]};font-size:${f[4]}em;${p.nc ? '--nc:' + p.nc + ';' : ''}`; };
const NAMEFX = [['solid', 'Solid'], ['gradient', 'Gradient'], ['neon', 'Neon'], ['shimmer', 'Shimmer']];
const LAYOUTS = [['cover', 'Cover'], ['center', 'Centered'], ['card', 'Compact']];
/* v2.1 — social links: generic, original glyphs on colored badges (shown by name, not as links) */
const SOCIALS = {
  youtube: ['YouTube', '#ff2d2d', '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'],
  spotify: ['Spotify', '#1db954', '<path d="M6 9.5c4-1.2 8-.9 12 1M7 13c3.2-.9 6.3-.6 9.5.9M8 16.3c2.5-.6 5-.3 7 .8"/>'],
  tiktok: ['TikTok', '#16151d', '<circle cx="8" cy="17" r="3"/><path d="M11 17V5c.4 2.4 2.2 4 5 4"/>'],
  roblox: ['Roblox', '#e2231a', '<rect x="6" y="6" width="12" height="12" rx="2" transform="rotate(15 12 12)"/><rect x="10.5" y="10.5" width="3" height="3" transform="rotate(15 12 12)" fill="currentColor"/>'],
  discord: ['Discord', '#5865f2', I.discord],
  twitch: ['Twitch', '#9146ff', '<path d="M4 4h16v11l-4 4h-4l-3 3v-3H4z"/><path d="M10 8v4M14 8v4"/>'],
  instagram: ['Instagram', '#e1306c', '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="17" cy="7" r=".8" fill="currentColor"/>'],
  x: ['X', '#15141b', '<path d="M5 5l14 14M19 5L5 19"/>'],
  steam: ['Steam', '#2a475e', '<circle cx="12" cy="12" r="8"/><circle cx="15" cy="10" r="2.2"/><path d="M5 14l4 1.5"/>'],
  github: ['GitHub', '#30363d', '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'],
  other: ['Other', '#7c5cff', I.link]
};
const socBadge = id => { const s = SOCIALS[id] || SOCIALS.other; return `<i class="soc" style="--sc:${s[1]}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s[2]}</svg></i>`; };
const PRES = { online: ['Online', '#3ddc84'], playing: ['Listening', '#b04fff'], away: ['Away', '#ffb020'], busy: ['Do not disturb', '#ff4f6d'], invisible: ['Invisible', '#8a86a3'] };
const STATUS_EMOJIS = ['🎮', '🎧', '🔥', '😴', '💤', '🏆', '⚡', '🍕', '📚', '🚀'];
function pfStatus(p) {
  const st = p.status || {}, mode = st.mode || 'online', cur = songById(P.cur);
  if (mode === 'playing' && cur && !audio.paused) return '🎧 Listening to ' + cur.title;
  return ((st.emoji ? st.emoji + ' ' : '') + (st.text || '')).trim();
}
function pfHTML(p, preview) {
  const st = p.status || {}, mode = PRES[st.mode] ? st.mode : 'online', pr = PRES[mode];
  const b1 = p.b1 || p.accent || '#7c5cff', b2 = p.b2 || p.accent2 || '#00e0c6';
  const txt = pfStatus(p), nm = n => ({ songs: S.songs.length, notes: S.notes.length, games: S.games.length, clips: S.clipLists.reduce((a, l) => a + l.clips.length, 0) })[n];
  return `<div class="pf pf-${p.layout || 'cover'}" style="--b1:${b1};--b2:${b2}">
    <div class="pf-banner ${p.banner ? 'img' : ''}"><div class="pf-bimg" ${p.banner ? `data-fid="${p.banner}"` : ''}></div><i class="pf-orb o1"></i><i class="pf-orb o2"></i></div>
    <div class="pf-main">
      <div class="avatar pf-av ${p.avatar ? 'has' : ''}" data-act="avatar" title="Change picture" ${p.avatar ? `data-fid="${p.avatar}"` : ''}><span>${esc((p.name || 'G')[0].toUpperCase())}</span><i class="pres" style="--pc:${pr[1]}"></i></div>
      <div class="pf-id"><h2 class="pf-name nm fx-${p.fx || 'gradient'}" style="${nameStyle(p)}">${esc(p.name || 'Gamer')}</h2>
        <div class="pf-status ${txt ? '' : 'dim'}"><i style="--pc:${pr[1]}"></i><span>${esc(txt || pr[0])}</span></div>
        ${p.bio ? `<p class="pf-bio">${esc(p.bio)}</p>` : ''}
        ${(p.links || []).filter(l => l.n).length ? `<div class="pf-links">${p.links.filter(l => l.n).map(l => `<button class="pl" ${preview ? '' : `data-act="soc-copy" data-v="${esc(l.n)}"`} title="${esc((SOCIALS[l.p] || SOCIALS.other)[0])}">${socBadge(l.p)}<span>${esc(l.n)}</span></button>`).join('')}</div>` : ''}</div>
    </div>
    <div class="pf-stats"><span>🎵 <b>${nm('songs')}</b> songs</span><span>📝 <b>${nm('notes')}</b> notes</span><span>🎮 <b>${nm('games')}</b> games</span><span>🎬 <b>${nm('clips')}</b> clips</span></div>
  </div>`;
}
function profileStudio() {
  const d = JSON.parse(JSON.stringify(S.profile)); d.status = d.status || { mode: 'online', emoji: '', text: '' };
  let newBanner = null, rmBanner = false, tmpBanner = null;
  const m = modal('', { cls: 'studio' });
  m.el.innerHTML = `<div class="st-top"><b>Customize profile</b><button class="st-ib" data-act="close" aria-label="Close">${ic('close', 20)}</button></div>
  <div class="st-scroll">
    <div class="st-prev"><div id="ppv"></div></div>
    <div class="field st-s" style="--d:1"><span>Banner</span><div class="row2"><button class="btn" data-a="banner">${ic('image', 18)} <span id="pbl"></span></button><button class="btn" data-a="rmbanner" id="pbr">Remove photo</button></div>
      <p class="note-small" style="margin:10px 0 0">No photo? Your banner is an animated blend of these two colors:</p>
      ${colorRow('pb1', 'Banner color 1', 'Any color', d.b1 || d.accent || '#7c5cff')}${colorRow('pb2', 'Banner color 2', 'Any color', d.b2 || d.accent2 || '#00e0c6')}</div>
    <label class="field st-s" style="--d:2"><span>Name</span><input data-k="name" class="bigin" value="${esc(d.name || '')}" placeholder="Your gamer name" maxlength="24"></label>
    <div class="field st-s" style="--d:3"><span>Name font</span><div class="fonts" id="pfonts">${FONTS.map(f => `<button data-a="font" data-v="${f[0]}" style="font-family:${f[2]};font-weight:${f[3]}"><em>${esc(d.name || 'Gamer')}</em><small>${f[1]}</small></button>`).join('')}</div></div>
    <div class="field st-s" style="--d:4"><span>Name style</span><div class="seg2 n4" id="pfx" data-v="${NAMEFX.findIndex(x => x[0] === (d.fx || 'gradient'))}"><i></i>${NAMEFX.map(x => `<button data-a="fx" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
      ${colorRow('pnc', 'Name color', 'Any color — or leave it on auto', d.nc || d.accent || '#7c5cff', `<button class="mini-btn" data-a="rmnc" title="Auto color" aria-label="Auto color">${ic('refresh', 18)}</button>`)}</div>
    <div class="field st-s" style="--d:5"><span>Status</span><div class="qchips" id="pst">${Object.entries(PRES).map(([k, v]) => `<button data-a="pres" data-v="${k}"><i style="--pc:${v[1]}"></i>${v[0]}</button>`).join('')}</div>
      <div class="emojis hs" id="pse">${STATUS_EMOJIS.map(e => `<button data-a="semoji" data-v="${e}">${e}</button>`).join('')}<input id="psemo" class="emo-in" maxlength="4" placeholder="＋" aria-label="Type any emoji"></div>
      <input data-sk="text" id="ptext" placeholder="What are you up to? (e.g. grinding ranked)" maxlength="42" value="${esc(d.status.text || '')}" style="margin-top:10px"></div>
    <label class="field st-s" style="--d:6"><span>Bio</span><textarea data-k="bio" id="pbio" maxlength="120" placeholder="A short line about you…" style="min-height:84px">${esc(d.bio || '')}</textarea></label>
    <div class="field st-s" style="--d:7"><span>Social links</span><p class="note-small" style="margin:0 0 10px">Show your channel or account names with their icon. They appear as names, not links.</p><div id="plinks"></div><button class="btn full" data-a="addlink" id="pal">${ic('plus', 18)} Add a link</button></div>
    <div class="field st-s" style="--d:8"><span>Layout</span><div class="lays" id="play">${LAYOUTS.map(l => `<button data-a="layout" data-v="${l[0]}"><span class="lt lt-${l[0]}"><i></i><u></u><b></b></span>${l[1]}</button>`).join('')}</div></div>
  </div>
  <div class="st-foot"><button class="btn" data-act="close">Cancel</button><button class="btn prime" data-a="save">Save profile</button></div>`;
  const $$$ = s => $(s, m.el);
  const up = () => { const pv = $$$('#ppv'); pv.innerHTML = noStatic(pfHTML({ ...d, banner: rmBanner ? tmpBanner : (tmpBanner || d.banner) }, true)); hydrate(pv); $$('#pfonts em', m.el).forEach(e => e.textContent = d.name || 'Gamer'); m.el.style.setProperty('--tint', d.b1 || d.accent); };
  const upSoon = raf1(up);
  const marks = () => {
    $$('#pfonts button', m.el).forEach(b => b.classList.toggle('on', b.dataset.v === (d.font || 'default')));
    $$$('#pfx').dataset.v = NAMEFX.findIndex(x => x[0] === (d.fx || 'gradient'));
    $$('#pst button', m.el).forEach(b => b.classList.toggle('on', b.dataset.v === (d.status.mode || 'online')));
    $$('#pse button', m.el).forEach(b => b.classList.toggle('on', b.dataset.v === d.status.emoji));
    $$('#play button', m.el).forEach(b => b.classList.toggle('on', b.dataset.v === (d.layout || 'cover')));
    const has = rmBanner ? !!tmpBanner : !!(tmpBanner || d.banner);
    $$$('#pbl').textContent = has ? 'Change photo' : 'Choose photo'; $$$('#pbr').style.display = has ? '' : 'none';
  };
  d.links = d.links || [];
  const drawLinks = () => {
    $$$('#plinks').innerHTML = d.links.map((l, i) => `<div class="lkrow" data-i="${i}">${socBadge(l.p)}<select data-lk="p">${Object.entries(SOCIALS).map(([k, v]) => `<option value="${k}" ${k === l.p ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><input data-lk="n" value="${esc(l.n)}" placeholder="Channel / username" maxlength="30"><button class="mini-btn" data-a="rmlink" data-v="${i}" aria-label="Remove">${ic('close', 18)}</button></div>`).join('');
    $$$('#pal').style.display = d.links.length >= 8 ? 'none' : '';
  };
  drawLinks();
  m.el.addEventListener('change', e => { const t = e.target, row = t.closest('.lkrow'); if (row && t.dataset.lk === 'p') { d.links[+row.dataset.i].p = t.value; drawLinks(); up(); } });
  m.el.addEventListener('input', e => { const t = e.target, row = t.closest('.lkrow'); if (row && t.dataset.lk === 'n') { d.links[+row.dataset.i].n = t.value; upSoon(); } });
  bindColor(m.el, 'pb1', v => { d.b1 = v; up(); });
  bindColor(m.el, 'pb2', v => { d.b2 = v; up(); });
  const setNc = bindColor(m.el, 'pnc', v => { d.nc = v; up(); });
  marks(); up();
  m.el.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.k) { d[t.dataset.k] = t.value; upSoon(); }
    if (t.dataset.sk) { d.status[t.dataset.sk] = t.value; upSoon(); }
    if (t.id === 'psemo') { const g = [...t.value.trim()][0]; if (g) { d.status.emoji = g; marks(); upSoon(); } }
  });
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const v = b.dataset.v;
    switch (b.dataset.a) {
      case 'banner': { const [f] = await pick('image/*'); if (f) { newBanner = await shrink(f, 1800); rmBanner = false; tmpBanner = 'tmp' + uid(); urls.set(tmpBanner, URL.createObjectURL(newBanner)); marks(); up(); } return; }
      case 'rmbanner': newBanner = null; tmpBanner = null; rmBanner = true; marks(); up(); return;
      case 'font': d.font = v; marks(); up(); return;
      case 'fx': d.fx = v; marks(); up(); return;
      case 'rmnc': delete d.nc; setNc(d.accent || '#7c5cff'); up(); return;
      case 'pres': d.status.mode = v; marks(); up(); return;
      case 'semoji': d.status.emoji = d.status.emoji === v ? '' : v; marks(); up(); return;
      case 'layout': d.layout = v; marks(); up(); return;
      case 'addlink': if (d.links.length < 8) { d.links.push({ p: 'youtube', n: '' }); drawLinks(); const ins = $$('#plinks input', m.el); ins[ins.length - 1]?.focus(); } return;
      case 'rmlink': d.links.splice(+v, 1); drawLinks(); up(); return;
      case 'save': {
        const p = S.profile;
        d.name = (d.name || '').trim(); d.links = (d.links || []).map(l => ({ p: l.p, n: (l.n || '').trim() })).filter(l => l.n);
        if (rmBanner && p.banner) { await dropFile(p.banner); d.banner = null; }
        if (newBanner) { if (p.banner) await dropFile(p.banner); d.banner = await storeFile(newBanner); }
        for (const k of ['name', 'banner', 'b1', 'b2', 'bio', 'font', 'fx', 'nc', 'layout', 'status', 'links']) { if (d[k] === undefined || d[k] === null || d[k] === '' || (Array.isArray(d[k]) && !d[k].length)) delete p[k]; else p[k] = d[k]; }
        if (!d.banner) delete p.banner;
        save(); m.close(); if (S.tab === 'profile') renderProfile(); else render(); toast('Profile saved ✨'); return;
      }
    }
  });
}

/* =========================================================
   GUIDE — how to use RLNEX (+ legal ways to get mp3 files)
   ========================================================= */
const GUIDE = [
  ['start', '🚀 Start', `<h4>Welcome to RLNEX</h4><p>RLNEX is your gaming hub: <b>music</b>, <b>notes</b>, <b>game cards</b> and <b>replay clips</b> in one place. Everything you add is saved on your device, and you can open it on other devices with a cloud username.</p>
    <ol class="gsteps"><li><b>Use the bottom bar</b> to switch between Home, Music, Notes, Games, Clips and Profile.</li><li><b>Tap the + button</b> at the top of a page to add something new.</li><li><b>Make it yours</b> in Profile: pick any color, add a banner and a status, change your name font and set a background photo.</li><li><b>Keep your saves safe</b> with a cloud username in Profile → Cloud account.</li></ol>
    <div class="gtip">💡 On a phone, open the site menu and choose <b>Add to Home Screen</b> to install it like an app. On PC, click the install icon in the address bar.</div>`],
  ['music', '🎧 Music', `<h4>Add and play your songs</h4><ol class="gsteps"><li>Go to <b>Music</b> and tap <b>+</b>, then pick audio files from your device (mp3, m4a, wav, ogg, flac).</li><li>Tap a song to play it. Tap the player at the bottom to open the big <b>Now Playing</b> screen.</li><li>In Now Playing, <b>swipe the cover cards</b> left and right (or use the mouse wheel on PC) to browse songs fast. When you stop on a card it starts playing. Tap the middle card to pause.</li><li>Use <b>Boost</b> for extra volume, <b>Sleep</b> for a timer, <b>Up next</b> to see the queue and <b>Close</b> to fully stop the music.</li></ol>
    <h4>Where do I get mp3 files? (legal ways)</h4>
    <details open><summary>🎵 Songs you already own</summary><p>If you have CDs, rip them to mp3 with VLC, Windows Media Player, Apple Music/iTunes or Exact Audio Copy. Files you bought before (mp3, m4a) can be copied straight from your computer to your phone.</p></details>
    <details><summary>🛒 Buy and download</summary><p>Stores like <b>Bandcamp</b>, the <b>Amazon Music store</b>, <b>Apple's iTunes Store</b> and <b>Beatport</b> let you buy tracks and download the files. They are yours to keep and play in RLNEX.</p></details>
    <details><summary>🆓 Free and legal music</summary><p>Look at the <b>YouTube Audio Library</b>, <b>Free Music Archive</b>, <b>Jamendo</b>, <b>Pixabay Music</b> and artists on Bandcamp who offer free or name-your-price downloads. Always read each track's license, some need credit.</p></details>
    <details><summary>🎙️ Your own recordings and gameplay</summary><p>Voice memos, your own beats, or audio from clips <b>you</b> recorded. To turn your own video into an mp3, open it in <b>VLC</b> → <i>Media → Convert/Save</i> → choose an Audio-MP3 profile. Or with ffmpeg: <code>ffmpeg -i video.mp4 -vn song.mp3</code></p></details>
    <details><summary>🔄 Converting a file to mp3</summary><p>RLNEX already plays mp3, m4a, wav, ogg and flac, so you usually do not need to convert. If you do, <b>VLC</b>, <b>Audacity</b> or <b>ffmpeg</b> can save any audio file as mp3.</p></details>
    <details><summary>📲 Getting files onto your phone</summary><p>Plug your phone into your computer with a cable and copy the files, or send them to yourself with Google Drive, iCloud, a messaging app or AirDrop. Then in RLNEX tap <b>+</b> in Music and pick them from your Files app.</p></details>
    <div class="gtip">⚠️ Downloading songs from streaming sites (YouTube, Spotify and similar) usually breaks their rules and copyright law, so this guide only covers legal ways.</div>`],
  ['notes', '📝 Notes', `<h4>Notes that look like you</h4><ol class="gsteps"><li>Go to <b>Notes</b> and tap <b>+</b>. You see your note live as you type.</li><li>Choose a color, or tap the rainbow circle for <b>any color</b> you want. Pick two colors to blend them.</li><li>Switch between <b>Text</b> and <b>Checklist</b>. In a checklist press <b>Enter</b> for a new item.</li><li>Add tags, an emoji and a cover image. Pin a note to keep it at the top.</li></ol><div class="gtip">Tap a checkbox on a note card to tick it without opening the note.</div>`],
  ['games', '🎮 Games', `<h4>Game cards</h4><ol class="gsteps"><li>Go to <b>Games</b> and tap <b>+</b>.</li><li>Type the game name and choose any <b>card color</b>.</li><li>Add a banner photo, then tap the quick chips (Platform, Rank, Club…) to add info lines.</li><li>Add <b>memory photos</b>. They stack on the card and open full screen when tapped.</li></ol><div class="gtip">Tap any info chip on a card to copy it, like your username.</div>`],
  ['clips', '🎬 Clips', `<h4>Replay clip lists</h4><ol class="gsteps"><li>Go to <b>Clips</b> and make a list, for example “Best goals”.</li><li>Add video clips from your device. Name them and star your favorites.</li><li>Tap a clip to watch it, with speed controls.</li></ol>`],
  ['profile', '👤 Profile', `<h4>Make your profile special</h4><ol class="gsteps"><li>Open <b>Profile</b> and tap <b>Customize profile</b>.</li><li>Add a <b>banner</b> photo, or choose two colors for an animated banner.</li><li>Pick a <b>name font</b> and a style (solid, gradient, neon or shimmer), with any color.</li><li>Set a <b>status</b> (Online, Listening, Away…), add a bio and choose a layout.</li><li>Tap your picture to change it. App colors are in <b>Appearance</b>.</li></ol>`],
  ['cloud', '☁️ Saves', `<h4>Open your saves on another device</h4><ol class="gsteps"><li>In <b>Profile → Cloud account</b> type a username and tap <b>Sign in / Create account</b>.</li><li>On another device open the site and type the <b>same username</b>.</li><li>Pick a long username only you would guess. Anyone who types it can open that account.</li></ol><div class="gtip">Your account vault passwords only sync if you set a PIN, so they are encrypted first.</div>`]
];
function guideMenu(tab = 'start') {
  const m = modal(`<div class="st-top"><b>How to use RLNEX</b><button class="st-ib" data-act="close" aria-label="Close">${ic('close', 20)}</button></div>
    <div class="gtabs" id="gtabs">${GUIDE.map(g => `<button data-g="${g[0]}">${g[1]}</button>`).join('')}</div>
    <div class="st-scroll"><div class="gbody" id="gbody"></div></div>`, { cls: 'studio guide' });
  const show = id => { const g = GUIDE.find(x => x[0] === id) || GUIDE[0]; $$('#gtabs button', m.el).forEach(b => b.classList.toggle('on', b.dataset.g === g[0])); const bd = $('#gbody', m.el); bd.innerHTML = g[2]; bd.classList.remove('swap'); void bd.offsetWidth; bd.classList.add('swap'); $('.st-scroll', m.el).scrollTop = 0; };
  show(tab);
  m.el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { show(b.dataset.g); const gt = $('#gtabs', m.el); gt.scrollTo({ left: b.offsetLeft - (gt.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } });
}
function showSpecial() {
  const m = modal(`<div class="special"><div class="sp-glow"></div><span class="sp-badge">NEW</span><h2>SPECIAL <em>UPDATE</em></h2><p class="sp-sub">RLNEX v${APP.version}</p>
    <ul>${APP.notes[0][2].map((x, i) => `<li style="--d:${i}">${esc(x)}</li>`).join('')}</ul>
    <div class="mfoot"><button class="btn" data-sp="guide">${ic('info', 18)} How to use</button><button class="btn prime" data-act="close">Let's go</button></div></div>`, { cls: 'studio spmodal' });
  m.el.addEventListener('click', e => { if (e.target.closest('[data-sp=guide]')) { m.close(); setTimeout(() => guideMenu(), 250); } });
}

/* =========================================================
   COVER FLOW — fast song browser inside Now Playing
   ========================================================= */
const FLOW = { pos: 0, target: 0, raf: 0, drag: null, el: null, cards: [], ids: [], step: 150, ct: 0, acc: 0, focus: -1 };
const flowOn = () => S.npView !== 'classic';
const flowHTML = () => `<div class="flow" id="flow"><div class="fl-stage"></div></div>`;
const sameIds = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function flowMount() {
  const el = $('#flow'); if (!el) return;
  FLOW.el = el; FLOW.ids = P.order.slice(); FLOW.focus = -1;
  const st = $('.fl-stage', el); st.innerHTML = '';
  FLOW.cards = Array.from({ length: 9 }, () => { const c = document.createElement('div'); c.className = 'fc'; c.dataset.idx = -999; st.append(c); return c; });
  FLOW.pos = FLOW.target = Math.max(0, P.idx); FLOW.cur = P.cur;
  bindFlow(el); flowLayout();
}
function flowLayout() {
  const el = FLOW.el; if (!el || !el.isConnected) return;
  const n = FLOW.ids.length, w = el.clientWidth || 360;
  const cw = Math.max(120, Math.min(w * .52, 270, innerHeight * .27)); FLOW.step = cw * .8;
  el.style.setProperty('--cw', cw + 'px'); el.style.height = Math.round(cw + 96) + 'px';
  const base = Math.round(FLOW.pos);
  for (let idx = base - 4; idx <= base + 4; idx++) {
    const c = FLOW.cards[((idx % 9) + 9) % 9];
    if (idx < 0 || idx >= n) { c.style.display = 'none'; c.dataset.idx = -999; continue; }
    if (+c.dataset.idx !== idx) {
      const s = songById(FLOW.ids[idx]); c.dataset.idx = idx;
      c.innerHTML = s ? `${coverHTML(s, 'fcover')}<div class="fl-lab"><b style="${songFont(s)}">${esc(s.title)}</b><span>${esc(s.artist || 'Unknown artist')}</span></div><i class="fl-dim"></i><u class="fl-play">${ic('play', 26)}</u><em class="fl-now"><s></s><s></s><s></s> Playing</em>` : '';
      hydrate(c);
    }
    const d = idx - FLOW.pos, a = Math.abs(d), sg = Math.sign(d);
    const x = sg * (a < 1 ? a * FLOW.step : FLOW.step + (a - 1) * FLOW.step * .5);
    c.style.display = '';
    c.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,0,${(-Math.min(a, 3) * 70).toFixed(0)}px) rotateY(${(-sg * Math.min(a, 1) * 40).toFixed(1)}deg) scale(${Math.max(.5, 1 - Math.min(a, 3) * .15).toFixed(3)})`;
    c.style.opacity = Math.max(0, 1 - Math.max(0, a - 2.3) * 1.1).toFixed(2);
    c.style.zIndex = 50 - Math.round(a * 10);
    c.style.setProperty('--dim', (Math.min(a, 1) * .5).toFixed(2));
    c.classList.toggle('cur', FLOW.ids[idx] === P.cur); c.classList.toggle('foc', idx === Math.round(FLOW.pos));
  }
  const f = clamp(Math.round(FLOW.pos), 0, Math.max(0, n - 1));
  if (f !== FLOW.focus) { FLOW.focus = f; flowFocus(); }
}
function flowFocus() {
  const sh = $('#sheet'), s = songById(FLOW.ids[FLOW.focus]); if (!sh || !s) return;
  const cnt = $('.fl-cnt', sh); if (cnt) cnt.textContent = `${FLOW.focus + 1} / ${FLOW.ids.length}`;
  const hb = $('.np-title button', sh); if (hb) { hb.dataset.id = s.id; hb.classList.toggle('on', !!s.fav); }
  buzzTick();
}
let lastTick = 0; const buzzTick = () => { const t = Date.now(); if (t - lastTick > 60) { lastTick = t; buzz(4); } };
function flowTick() {
  FLOW.raf = 0; if (!FLOW.el?.isConnected) return;
  if (!FLOW.drag) { FLOW.pos += (FLOW.target - FLOW.pos) * .17; if (Math.abs(FLOW.target - FLOW.pos) < .003) FLOW.pos = FLOW.target; }
  flowLayout();
  if (FLOW.drag || FLOW.pos !== FLOW.target) FLOW.raf = requestAnimationFrame(flowTick);
}
const flowKick = () => { if (!FLOW.raf) FLOW.raf = requestAnimationFrame(flowTick); };
/* scrolling only BROWSES. A song starts only when the person taps/clicks its card. */
function flowGo(i, play) {
  FLOW.target = clamp(Math.round(i), 0, FLOW.ids.length - 1); flowKick();
  if (play) { const id = FLOW.ids[FLOW.target]; if (id && id !== P.cur) playSong(id, false); }
}
function bindFlow(el) {
  el.onpointerdown = e => { FLOW.drag = { x: e.clientX, pos: FLOW.pos, moved: false, v: 0, lx: e.clientX, lt: performance.now() }; try { el.setPointerCapture(e.pointerId); } catch { } flowKick(); };
  el.onpointermove = e => {
    const d = FLOW.drag; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.moved = true;
    if (d.moved) FLOW.pos = clamp(d.pos - dx / FLOW.step, 0, FLOW.ids.length - 1);
    const now = performance.now(); d.v = (e.clientX - d.lx) / Math.max(1, now - d.lt); d.lx = e.clientX; d.lt = now;
  };
  const up = e => {
    const d = FLOW.drag; if (!d) return; FLOW.drag = null;
    if (d.moved) flowGo(FLOW.pos - d.v * 240 / FLOW.step);
    else { const c = e.target.closest?.('.fc'); const i = c ? +c.dataset.idx : Math.round(FLOW.pos); if (FLOW.ids[i] === P.cur) { FLOW.target = i; toggle(); } else flowGo(i, true); }
    flowKick();
  };
  el.onpointerup = up; el.onpointercancel = () => { if (FLOW.drag) { FLOW.drag = null; flowGo(FLOW.pos); } };
  el.addEventListener('wheel', e => {
    e.preventDefault(); FLOW.acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(FLOW.acc) > 40) { flowGo(FLOW.target + Math.sign(FLOW.acc)); FLOW.acc = 0; }
  }, { passive: false });
}
function flowSync() {
  if (!flowOn() || !$('#flow')) return;
  if (FLOW.el !== $('#flow') || !sameIds(FLOW.ids, P.order)) { flowMount(); return; }
  /* follow the playing song (next / previous / auto-advance) unless the user is still browsing */
  /* only jump to the playing song when the song itself changed (next / previous / auto-advance / tapped); never while browsing */
  if (FLOW.cur !== P.cur) { FLOW.cur = P.cur; if (!FLOW.drag && P.idx >= 0) { FLOW.target = P.idx; flowKick(); } }
  flowLayout();
}
addEventListener('resize', () => { if (FLOW.el) flowLayout(); });

Object.assign(A, {
  'edit-profile': () => profileStudio(),
  guide: el => guideMenu(el && el.dataset && el.dataset.id || 'start'),
  npview: el => { S.npView = el.dataset.id; save(); resetSheet(); renderProfile(); },
  'npview-toggle': () => { S.npView = flowOn() ? 'classic' : 'flow'; save(); resetSheet(); toast(flowOn() ? 'Cover flow' : 'Classic player'); }
});
function resetSheet() { const sh = $('#sheet'); sh.dataset.sid = ''; sh.innerHTML = ''; FLOW.el = null; if (P.cur) { renderSheet(); if (flowOn()) flowLayout(); } }
/* first launch after an update: show what's new once */
setTimeout(() => { try { if (!localStorage.getItem('rlnex.seen')) { localStorage.setItem('rlnex.seen', '2.0.0'); showSpecial(); } } catch { } }, 2600);

/* ---------- boot ---------- */
buildNav(); render(); loadBg();
if (S.songs.length && P.cur === null) { /* nothing auto-plays; mini appears once a song is picked */ }
setTimeout(() => $('#splash').classList.add('out'), 1700);

/* installable web app: works offline after the first visit (only on http/https, not inside Electron) */
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
