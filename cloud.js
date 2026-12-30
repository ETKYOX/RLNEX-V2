/* =========================================================
   RLNEX — CLOUD ACCOUNT (username = your key)
   Uses a free Supabase project as storage. Everything is
   optional: if cloud-config.js is empty the app works as before.
   The username is never stored online — only its SHA-256 hash.
   ========================================================= */
'use strict';
const CLOUD = { cfg: window.RLNEX_CLOUD || {}, busy: false, again: false, timer: 0, status: 'idle', err: '', asked: 0 };
const cloudReady = () => !!(CLOUD.cfg.url && CLOUD.cfg.key);
const cloudOn = () => cloudReady() && !!(S.cloud && S.cloud.user);
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };   // save without triggering a sync
const cBase = () => CLOUD.cfg.url.replace(/\/+$/, '');
const cHead = (extra = {}) => { const h = { apikey: CLOUD.cfg.key, ...extra }; if (CLOUD.cfg.key.startsWith('eyJ')) h.Authorization = 'Bearer ' + CLOUD.cfg.key; return h; };
async function cRpc(fn, body) {
  const r = await fetch(`${cBase()}/rest/v1/rpc/${fn}`, { method: 'POST', headers: cHead({ 'Content-Type': 'application/json' }), body: JSON.stringify(body) });
  if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch { } throw new Error(m || 'HTTP ' + r.status); }
  return r.json();
}
async function acctId(user) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rlnex-v1:' + user));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function fileIdsOf(st) {
  const s = new Set(), add = x => { if (x) s.add(x); };
  (st.songs || []).forEach(x => { add(x.fileId); add(x.coverId); add(x.vidId); });
  (st.notes || []).forEach(n => add(n.coverId));
  (st.games || []).forEach(g => { add(g.coverId); (g.memories || []).forEach(add); });
  (st.clipLists || []).forEach(l => l.clips.forEach(c => add(c.fileId)));
  add(st.profile && st.profile.avatar);
  add(st.profile && st.profile.banner);
  if (st.bg && st.bg.mode === 'custom') add(st.bg.fileId);
  return s;
}
function cPayload() {
  const o = JSON.parse(JSON.stringify(S)); delete o.cloud; delete o.tab;
  if (!o.vault.pin) o.vault = { pin: false, salt: null, check: null, items: [], codes: [] };   // plain-text passwords never leave the device
  return o;
}
function setStatus(s, err = '') {
  CLOUD.status = s; CLOUD.err = err;
  const el = $('#cl-status'); if (el) el.innerHTML = statusHTML();
}
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : new Date(t).toLocaleString(); };
function statusHTML() {
  const s = CLOUD.status;
  if (s === 'syncing') return '🔄 Syncing…';
  if (s === 'error') return '⚠️ ' + esc(CLOUD.err || 'Could not reach the cloud') + ' <button class="linkbtn" data-act="cloud-sync">Retry</button>';
  if (s === 'conflict') return '⚠️ Changed on another device. <button class="linkbtn" data-act="cloud-conflict">Fix</button>';
  return S.cloud && S.cloud.last ? '✅ Saved to cloud ' + ago(S.cloud.last) : '☁ Connected';
}

/* ---------- upload / push ---------- */
async function uploadFiles(acct, manual) {
  const todo = [...fileIdsOf(S)].filter(id => !S.cloud.up.includes(id) && !S.cloud.skip.includes(id));
  let n = 0, big = 0;
  for (const id of todo) {
    n++; if (manual) toast(`Uploading files ${n}/${todo.length}…`);
    const blob = await idb.get(id);
    if (!blob) { S.cloud.skip.push(id); continue; }
    if (blob.size > 50 * 1024 * 1024) { S.cloud.skip.push(id); big++; continue; }
    const r = await fetch(`${cBase()}/storage/v1/object/rlnex/${acct}/${id}`, { method: 'POST', headers: cHead({ 'Content-Type': blob.type || 'application/octet-stream', 'x-upsert': 'false' }), body: blob });
    let dup = false; if (!r.ok) { try { dup = /duplicate|already exists/i.test(await r.text()); } catch { } }
    if (r.ok || dup || r.status === 409) { S.cloud.up.push(id); persist(); }
    else throw new Error('Upload failed (' + r.status + ')');
  }
  return big;
}
async function cloudPush(force = false, manual = false) {
  if (!cloudOn()) return;
  if (CLOUD.busy) { CLOUD.again = true; return; }
  if (CLOUD.status === 'conflict' && !force) return;
  CLOUD.busy = true; setStatus('syncing');
  try {
    const acct = await acctId(S.cloud.user);
    const big = await uploadFiles(acct, manual);
    const rev = await cRpc('put_account', { p_id: acct, p_data: cPayload(), p_expected: force ? -1 : S.cloud.rev });
    if (rev === 0) { setStatus('conflict'); cloudConflict(); return; }
    S.cloud.rev = rev; S.cloud.last = Date.now(); persist(); setStatus('ok');
    if (manual) toast(big ? `Saved ☁ (${big} file${big > 1 ? 's' : ''} over 50 MB skipped)` : 'Saved to cloud ☁');
  } catch (e) { setStatus('error', e.message); if (manual) toast('Cloud error: ' + e.message); }
  finally { CLOUD.busy = false; if (CLOUD.again) { CLOUD.again = false; cloudChanged(); } }
}
function cloudChanged() {                       // called by save() in app.js on every change
  if (!cloudOn() || !S.cloud.auto) return;
  clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(() => { CLOUD.timer = 0; cloudPush(); }, 5000);
}

/* ---------- download / pull ---------- */
async function cloudPull(remote, acct) {
  const ids = [...fileIdsOf(remote.data)], have = []; let n = 0;
  for (const id of ids) {
    n++; toast(`Downloading ${n}/${ids.length}…`);
    try {
      if (await idb.get(id)) { have.push(id); continue; }
      const r = await fetch(`${cBase()}/storage/v1/object/public/rlnex/${acct}/${id}`);
      if (!r.ok) throw 0;
      await idb.put(id, await r.blob()); have.push(id);
    } catch { /* file was too big or missing — the app will show "file missing, replace it" */ }
  }
  const keep = { cloud: S.cloud, tab: S.tab, vault: S.vault };
  S = Object.assign(defaults(), remote.data);
  S.bg = Object.assign(defaults().bg, S.bg || {});
  S.tab = keep.tab;
  S.vault = (remote.data.vault && remote.data.vault.pin) ? remote.data.vault : keep.vault;
  S.cloud = { ...keep.cloud, rev: remote.rev, up: have, skip: [], last: Date.now() };
  persist(); location.reload();
}
async function cloudGet() { const acct = await acctId(S.cloud.user); const r = await cRpc('get_account', { p_id: acct }); return { acct, r }; }

/* ---------- sign in / out ---------- */
const hasLocalData = () => S.songs.length || S.notes.length || S.games.length || S.clipLists.length;
async function cloudSignIn(user) {
  user = (user || '').trim();
  if (user.length < 4) return toast('Username must be at least 4 characters');
  if (!crypto.subtle) return toast('This browser needs https to sign in');
  let acct, rem;
  try { acct = await acctId(user); toast('Connecting…'); rem = await cRpc('get_account', { p_id: acct }); }
  catch (e) { return toast('Cloud error: ' + e.message); }
  S.cloud = { user, rev: rem ? rem.rev : 0, auto: true, up: [], skip: [], last: 0 };
  persist(); CLOUD.status = 'idle';
  if (!rem) { await cloudPush(false, true); toast('Account created ☁'); return renderProfile(); }
  if (!hasLocalData()) return cloudPull(rem, acct);
  const when = rem.updated_at ? new Date(rem.updated_at).toLocaleString() : '';
  const m = modal(`<h3>Account found ☁<button data-act="close">${ic('close')}</button></h3>
    <p class="note-small" style="margin:0 0 16px">This username already has saves${when ? ' (last saved ' + esc(when) + ')' : ''}, and this device has its own data too. What should happen?</p>
    <div class="menu"><button data-c="load">${ic('down', 20)}<span style="flex:1"><b>Load the cloud saves here</b><small>replaces what's on this device</small></span></button>
    <button data-c="up">${ic('swap', 20)}<span style="flex:1"><b>Upload this device instead</b><small>replaces the cloud saves</small></span></button></div>`);
  m.bg.addEventListener('pointerdown', e => { if (e.target === m.bg) { S.cloud = null; persist(); renderProfile(); } });
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-c]'); if (!b) return; m.close();
    if (b.dataset.c === 'load') cloudPull(rem, acct);
    else { S.cloud.rev = rem.rev; await cloudPush(true, true); renderProfile(); }
  });
}
function cloudConflict() {
  const m = modal(`<h3>Changed on another device<button data-act="close">${ic('close')}</button></h3>
    <p class="note-small" style="margin:0 0 16px">Your account was saved from a different device after this one last synced. Pick which version to keep.</p>
    <div class="menu"><button data-c="load">${ic('down', 20)}<span style="flex:1"><b>Use the cloud version</b><small>this device's newest changes are discarded</small></span></button>
    <button data-c="up">${ic('swap', 20)}<span style="flex:1"><b>Keep this device</b><small>overwrites the cloud version</small></span></button></div>`);
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-c]'); if (!b) return; m.close();
    try {
      if (b.dataset.c === 'load') { const { acct, r } = await cloudGet(); if (r) cloudPull(r, acct); }
      else { CLOUD.status = 'idle'; await cloudPush(true, true); }
    } catch (er) { toast('Cloud error: ' + er.message); }
  });
}
async function cloudCheckRemote() {            // when you come back to the tab: did another device save?
  if (!cloudOn() || CLOUD.busy || CLOUD.timer || document.hidden) return;
  try {
    const { acct, r } = await cloudGet();
    if (!r || r.rev === S.cloud.rev || CLOUD.asked === r.rev) return;
    CLOUD.asked = r.rev;
    const m = modal(`<h3>Newer saves found ☁<button data-act="close">${ic('close')}</button></h3>
      <p class="note-small" style="margin:0 0 16px">This account was saved from another device. Load the newest version here?</p>
      <div class="mfoot"><button class="btn" data-act="close">Not now</button><button class="btn prime" id="cl-load">Load</button></div>`);
    $('#cl-load', m.el).onclick = () => { m.close(); cloudPull(r, acct); };
  } catch { }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) cloudCheckRemote(); });

/* ---------- Profile section + Home card ---------- */
function renderCloudSec() {
  const el = $('#cloudsec'); if (!el) return;
  if (!cloudReady()) {
    el.innerHTML = `<div class="sec"><h4>Cloud account</h4><p class="note-small" style="margin:0">☁ Cloud sync isn't set up on this site yet. The site owner needs to paste the Supabase URL and key into <b>cloud-config.js</b>.</p></div>`; return;
  }
  if (!cloudOn()) {
    el.innerHTML = `<div class="sec"><h4>Cloud account</h4>
      <p class="note-small" style="margin:0 0 12px">Type your username to open your saves on any device. A new username creates a new account. Use something long that only you would guess — anyone who types it can open the account.</p>
      <label class="field"><span>Username</span><input id="cl-user" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username#82*21"></label>
      <button class="btn prime full" data-act="cloud-in">☁ Sign in / Create account</button></div>`;
    const i = $('#cl-user'); if (i) i.onkeydown = e => { if (e.key === 'Enter') A['cloud-in'](); };
    return;
  }
  el.innerHTML = `<div class="sec"><h4>Cloud account</h4>
    <div class="vitem" style="margin-bottom:12px"><div class="meta"><b id="cl-name" data-hide="1">••••••••</b><span id="cl-status">${statusHTML()}</span></div>
      <button class="mini-btn" data-act="cloud-eye" aria-label="Show username">${ic('eye', 18)}</button></div>
    <div class="row2" style="margin-bottom:6px"><button class="btn" data-act="cloud-sync">🔄 Sync now</button><button class="btn" data-act="cloud-load">${ic('down', 18)} Load from cloud</button><button class="btn" data-act="cloud-out">Sign out</button></div>
    <div class="sw2row"><div><b>Auto-sync</b><p class="note-small" style="margin:2px 0 0">Save changes to the cloud automatically</p></div><button class="sw2 ${S.cloud.auto ? 'on' : ''}" data-act="cloud-auto" aria-label="Auto-sync"></button></div>
    <p class="note-small">Files over 50 MB (long videos) can't be uploaded on the free plan. Saved passwords only sync if you set a vault PIN (they're encrypted first).</p></div>`;
}
function cloudHomeCard() {
  if (!cloudReady() || cloudOn()) return '';
  return `<div class="tip" data-act="tab" data-id="profile" style="cursor:pointer;border-style:solid"><span style="font-size:22px">☁</span><span><b style="color:var(--text)">Have an account?</b> Sign in with your username to load your saves on this device.</span></div>`;
}
Object.assign(A, {
  'cloud-in': () => cloudSignIn(($('#cl-user') || {}).value),
  'cloud-out': async () => { if (await askConfirm('Sign out? Your saves stay on this device and in the cloud.', 'Sign out')) { S.cloud = null; persist(); CLOUD.status = 'idle'; renderProfile(); } },
  'cloud-sync': () => { CLOUD.status = CLOUD.status === 'conflict' ? 'conflict' : 'idle'; cloudPush(false, true); },
  'cloud-load': async () => {
    try { const { acct, r } = await cloudGet(); if (!r) return toast('Nothing saved in the cloud yet');
      if (await askConfirm("Replace this device's saves with the cloud version?", 'Load')) cloudPull(r, acct);
    } catch (e) { toast('Cloud error: ' + e.message); }
  },
  'cloud-auto': () => { S.cloud.auto = !S.cloud.auto; persist(); renderProfile(); },
  'cloud-conflict': () => cloudConflict(),
  'cloud-eye': () => { const n = $('#cl-name'); if (!n) return; if (n.dataset.hide) { n.textContent = S.cloud.user; delete n.dataset.hide; } else { n.textContent = '••••••••'; n.dataset.hide = 1; } }
});
