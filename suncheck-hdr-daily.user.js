// ==UserScript==
// @name         SunCHECK HDR Daily
// @namespace    https://github.com/mobility22/SunCHECK-HDR-Daily
// @version      1.25
// @description  Fill SunCHECK HDR Bravos daily QC (Save only, never Approve)
// @match        http://cnrrtrocperfx.rrt.ca.kp.org/*
// @match        https://cnrrtrocperfx.rrt.ca.kp.org/*
// @updateURL    https://raw.githubusercontent.com/mobility22/SunCHECK-HDR-Daily/refs/heads/main/suncheck-hdr-daily.user.js
// @downloadURL  https://raw.githubusercontent.com/mobility22/SunCHECK-HDR-Daily/refs/heads/main/suncheck-hdr-daily.user.js
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';
  const TAG = '[SunCHECK]';
  const SCRIPT_VERSION = '1.25';
  const log = (...a) => console.log(TAG, ...a);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const DATA_URL = 'https://raw.githubusercontent.com/mobility22/SunCHECK-HDR-Daily/main/daily-data.json';

  // GammaMed HDR Ir-192 decay table (assay 13.360 Ci on 2026-12-21; 10 Ci on 2026-12-30). Activity in Ci.
  const DECAY = {
    '2026-12-21': 10.881,
    '2026-12-22': 10.780,
    '2026-12-23': 10.679,
    '2026-12-24': 10.579,
    '2026-12-25': 10.481,
    '2026-12-26': 10.383,
    '2026-12-27': 10.286,
    '2026-12-28': 10.190,
    '2026-12-29': 10.094,
    '2026-12-30': 10.000,
    '2026-12-31': 9.907,
    '2027-01-01': 9.814,
    '2027-01-02': 9.722,
    '2027-01-03': 9.632,
    '2027-01-04': 9.542,
    '2027-01-05': 9.452,
    '2027-01-06': 9.364,
    '2027-01-07': 9.277,
    '2027-01-08': 9.190,
    '2027-01-09': 9.104,
    '2027-01-10': 9.019,
    '2027-01-11': 8.935,
    '2027-01-12': 8.851,
    '2027-01-13': 8.769,
    '2027-01-14': 8.687,
    '2027-01-15': 8.606,
    '2027-01-16': 8.525,
    '2027-01-17': 8.445,
    '2027-01-18': 8.367,
    '2027-01-19': 8.288,
    '2027-01-20': 8.211,
    '2027-01-21': 8.134,
    '2027-01-22': 8.058,
    '2027-01-23': 7.983,
    '2027-01-24': 7.908,
    '2027-01-25': 7.835,
    '2027-01-26': 7.761,
    '2027-01-27': 7.689,
    '2027-01-28': 7.617,
    '2027-01-29': 7.546,
    '2027-01-30': 7.475,
    '2027-01-31': 7.405,
    '2027-02-01': 7.336,
    '2027-02-02': 7.268,
    '2027-02-03': 7.200,
    '2027-02-04': 7.133,
    '2027-02-05': 7.066,
    '2027-02-06': 7.000,
    '2027-02-07': 6.935,
    '2027-02-08': 6.870,
    '2027-02-09': 6.806,
    '2027-02-10': 6.742,
    '2027-02-11': 6.679,
    '2027-02-12': 6.617,
    '2027-02-13': 6.555,
    '2027-02-14': 6.494,
    '2027-02-15': 6.433,
    '2027-02-16': 6.373,
    '2027-02-17': 6.313,
    '2027-02-18': 6.254,
    '2027-02-19': 6.196,
    '2027-02-20': 6.138,
    '2027-02-21': 6.081,
    '2027-02-22': 6.024,
    '2027-02-23': 5.968,
    '2027-02-24': 5.912,
    '2027-02-25': 5.857,
    '2027-02-26': 5.802,
    '2027-02-27': 5.748,
    '2027-02-28': 5.694,
    '2027-03-01': 5.641,
    '2027-03-02': 5.588,
    '2027-03-03': 5.536,
    '2027-03-04': 5.484,
    '2027-03-05': 5.433,
    '2027-03-06': 5.382,
    '2027-03-07': 5.332,
    '2027-03-08': 5.282,
    '2027-03-09': 5.233,
    '2027-03-10': 5.184,
    '2027-03-11': 5.135,
    '2027-03-12': 5.087,
    '2027-03-13': 5.040,
    '2027-03-14': 4.993,
    '2027-03-15': 4.946,
    '2027-03-16': 4.900,
    '2027-03-17': 4.854,
    '2027-03-18': 4.809,
    '2027-03-19': 4.764,
    '2027-03-20': 4.719,
    '2027-03-21': 4.675,
    '2027-03-22': 4.632,
    '2027-03-23': 4.588,
    '2027-03-24': 4.545,
    '2027-03-25': 4.503,
    '2027-03-26': 4.461,
    '2027-03-27': 4.419,
    '2027-03-28': 4.378,
    '2027-03-29': 4.337,
    '2027-03-30': 4.297,
    '2027-03-31': 4.256,
    '2027-04-01': 4.217,
    '2027-04-02': 4.177,
    '2027-04-03': 4.138,
    '2027-04-04': 4.100,
    '2027-04-05': 4.061,
    '2027-04-06': 4.023,
    '2027-04-07': 3.986,
    '2027-04-08': 3.948,
    '2027-04-09': 3.912,
    '2027-04-10': 3.875,
    '2027-04-11': 3.839,
    '2027-04-12': 3.803,
    '2027-04-13': 3.767,
    '2027-04-14': 3.732,
    '2027-04-15': 3.697,
    '2027-04-16': 3.663,
    '2027-04-17': 3.629,
    '2027-04-18': 3.595,
    '2027-04-19': 3.561,
    '2027-04-20': 3.528,
    '2027-04-21': 3.495,
    '2027-04-22': 3.462,
    '2027-04-23': 3.430,
    '2027-04-24': 3.398,
    '2027-04-25': 3.366,
    '2027-04-26': 3.335,
    '2027-04-27': 3.304,
    '2027-04-28': 3.273,
    '2027-04-29': 3.242
  };

  const isExec = () => location.hash.includes('#/Routine/Execution');
  const vis = el => el && el.offsetParent !== null;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const FORBIDDEN = /approve|delete/i;

  function setVal(input, v) {
    const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, String(v));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new Event('blur', { bubbles: true }));
  }
  function safeClick(el, what) {
    const t = (el.innerText || el.value || '').trim();
    if (FORBIDDEN.test(t)) { log('REFUSED to click', t); return false; }
    el.click(); log('clicked', what || t); return true;
  }

  // Find the main-panel section whose header contains `name`.
  function section(name) {
    const re = new RegExp(name, 'i');
    const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,div,span,a')]
      .filter(e => vis(e) && e.children.length <= 3 && re.test(e.textContent) && e.textContent.trim().length < 90 &&
        !e.closest('nav,aside,[class*="tree"],[class*="sidebar"],[class*="menu"]'));
    for (const h of heads) {
      let n = h;
      for (let i = 0; i < 8 && n; i++, n = n.parentElement) {
        if (n.querySelector('input,button,textarea')) {
          const others = [...n.querySelectorAll('*')].filter(e => /^\s*HDR\s*-/.test(e.textContent) && e.children.length <= 3 && !re.test(e.textContent));
          if (!others.length) return n;
          break;
        }
      }
    }
    return null;
  }
  const textInputs = s => [...s.querySelectorAll('input[type="text"],input[type="number"],input:not([type]),textarea')].filter(vis);

  async function fillInputs(name, values, overwrite) {
    const s = section(name);
    if (!s) { log('section not found:', name); return; }
    const ins = textInputs(s);
    if (!ins.length) { log('no inputs in', name); return; }
    for (let i = 0; i < values.length && i < ins.length; i++) {
      if (values[i] == null) continue;
      const ow = Array.isArray(overwrite) ? overwrite[i] : overwrite; if (!ow && ins[i].value.trim() !== '') { log(name, '#' + (i + 1), 'already filled:', ins[i].value); continue; }
      ins[i].focus(); setVal(ins[i], values[i]); log(name, '#' + (i + 1), '=', values[i]);
      await sleep(250);
    }
    if (ins.length !== values.length) log(name, ': found', ins.length, 'inputs, expected', values.length);
  }

  async function passSection(name) {
    const s = section(name);
    if (!s) { log('section not found:', name); return; }
    const radios = [...s.querySelectorAll('input[type="radio"]')];
    const passRadios = radios.filter(r => /pass/i.test((r.closest('label') || r.parentElement || {}).textContent || r.value || ''));
    const groups = new Set(radios.map(r => r.name));
    const anyUnset = [...groups].some(g => !radios.some(r => r.name === g && r.checked));
    if (radios.length && !anyUnset) { log(name, ': already selected, skip'); return; }
    const btn = [...s.querySelectorAll('button,a,input[type="button"]')].find(b => /^\s*pass\s*all\s*$/i.test(b.innerText || b.value || ''));
    if (btn) { safeClick(btn, name + ' Pass All'); await sleep(400); return; }
    for (const r of passRadios) {
      if (!radios.some(x => x.name === r.name && x.checked)) { r.click(); log(name, ': Pass'); await sleep(200); }
    }
  }

  function fetchDaily() {
    return new Promise(res => {
      GM_xmlhttpRequest({
        method: 'GET', url: DATA_URL + '?t=' + Date.now(), timeout: 10000, nocache: true, headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
        onload: r => { log('daily-data.json status', r.status, 'today', today(), 'data', r.responseText.slice(0, 300)); try { res(r.status === 200 ? JSON.parse(r.responseText) : null); } catch (e) { res(null); } },
        onerror: () => res(null), ontimeout: () => res(null)
      });
    });
  }
  // daily-data.json: [{"date":"2026-09-30","sourceStrength":10.165,"fake90":899.8,"fake120":1199.8,"fake150":1499.7,"real90":900.0,"real120":1200.0,"real150":1499.9 (mm)}, ...]
  function pickDay(data, date) {
    if (!data) return null;
    const arr = Array.isArray(data) ? data : (data.days || Object.entries(data).map(([k, v]) => ({ date: k, ...v })));
    return arr.find(e => e.date === date) || null;
  }

  async function run() {
    if (!pageHasBravos()) { log('not a Bravos page'); return; }
    if (!isExec()) { log('not an Execution page'); return; }
    const d = today();
    log('start', d);

    await passSection('Safety Checks');
    await sleep(400);

    await fillInputs('Timer Accuracy', [20]);
    await sleep(400);

    const day = pickDay(await fetchDaily(), d);
    const ss = day ? (day.sourceStrength ?? day.strength ?? day.sourceTrends) : null;
    const dk = DECAY[d] != null ? DECAY[d].toFixed(3) : null;
    log('decay table', dk, '| current source strength (daily-data.json)', ss);
    if (dk == null) log('no decay table value for', d);
    if (ss == null) log('no sourceStrength in daily-data.json for', d);
    // Decay Table = input #1 (baked DECAY); HDR Console = input #2 (daily-data). Do not use a generic
    // "Source Strength" label search: it matches Decay Table and overwrites it with the console value.
    const ssFmt = ss != null ? Number(ss).toFixed(3) : null;
    await fillInputs('Decay', [dk, ssFmt], [false, true]);
    await sleep(400);

    const pos = day ? (day.fake && day.real ? [...day.fake, ...day.real]
      : [day.fake90, day.fake120, day.fake150, day.real90, day.real120, day.real150]) : null;
    if (pos && pos.every(v => v != null)) {
      log('source strength', day.sourceStrength ?? day.strength);
      await fillInputs('Source Position', pos.map(v => Number(v).toFixed(1)), true);
    } else log('no source position data for', d, '- skipped');
    await sleep(400);

    await passSection('Survey Meter');
    await sleep(400);

    await fillInputs('Exposure Measurement', ['2.0', '10.0', '200']);
    await sleep(600);

    const save = [...document.querySelectorAll('button,a,input[type="button"]')].find(b => vis(b) && /^\s*save\s*$/i.test(b.innerText || b.value || ''));
    if (save) safeClick(save, 'Save'); else log('Save button not found');
    log('done (Approve NOT clicked)');
  }

  async function clearAll() {
    log('Clear All clicked');
    if (!pageHasBravos()) { log('not a Bravos page'); return; }
    if (!isExec()) { log('not an Execution page'); return; }
    for (const name of ['Safety Checks', 'Timer Accuracy', 'Decay', 'Source Position', 'Survey Meter', 'Exposure Measurement']) {
      const s = section(name);
      if (!s) { log('clear: section not found:', name); continue; }
      for (const x of textInputs(s)) if (x.value !== '') { setVal(x, ''); await sleep(80); }
      for (const r of s.querySelectorAll('input[type="radio"],input[type="checkbox"]')) if (r.checked) { r.checked = false; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }
      log('cleared', name);
    }
    log('clear done (not saved)');
  }

  function addClearButton(fill) {
    if (document.getElementById('suncheck-clear-btn')) return;
    const c = document.createElement('button');
    c.id = 'suncheck-clear-btn'; c.textContent = 'Clear All'; c.title = 'SunCHECK: clear all filled fields';
    c.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:99999;padding:14px 22px;font-size:20px;font-weight:bold;background:#1565c0;color:#fff;border:2px solid #fff;border-radius:8px;box-shadow:0 3px 10px rgba(0,0,0,.4);cursor:pointer';
    let armed = false, t = null;
    c.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (!armed) { armed = true; c.textContent = 'Click again to clear'; c.style.background = '#e65100'; log('Clear All armed'); t = setTimeout(() => { armed = false; c.textContent = 'Clear All'; c.style.background = '#1565c0'; }, 4000); return; }
      clearTimeout(t); armed = false; c.textContent = 'Clear All'; c.style.background = '#1565c0';
      clearAll().catch(err => log('Clear All error', err && err.message));
    }, true);
    document.body.appendChild(c);
  }

  function addButton() {
    if (document.getElementById('suncheck-hdr-btn')) return;
    const b = document.createElement('button');
    b.id = 'suncheck-hdr-btn'; const ver = (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || SCRIPT_VERSION;
    b.innerHTML = 'HDR Daily Fill  v' + ver + '<div style="font-size:12px;font-weight:normal;margin-top:2px">' + today() + '</div><div class="sc-str" style="font-size:12px;font-weight:normal">Source strength: loading…</div>';
    fetchDaily().then(data => { const d = pickDay(data, today()); const v = d && (d.sourceTrends ?? d.sourceStrength ?? d.strength); const el = b.querySelector('.sc-str'); if (el) el.textContent = 'Source strength: ' + (v != null ? v + ' Ci' : 'MISSING for today'); if (v == null) b.style.background = '#c62828'; }); b.title = 'SunCHECK HDR Daily v' + ver;
    b.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:99999;padding:14px 28px;font-size:20px;font-weight:bold;background:#2e7d32;color:#fff;border:2px solid #fff;border-radius:8px;box-shadow:0 3px 10px rgba(0,0,0,.4);cursor:pointer';
    b.onclick = () => run();
    document.body.appendChild(b);
    addClearButton(b);
  }
  const BRAVOS_RE = /bravos/i;
  const GATE_TIMEOUT_MS = 30000;
  const HEADER_SEL = 'header,[role="banner"],[class*="title" i],[class*="header" i],[class*="toolbar" i],[class*="navbar" i],[class*="appbar" i],[class*="app-bar" i],[class*="topbar" i],[class*="top-bar" i],h1,h2';

  function headerHasBravos() {
    try {
      const nodes = document.querySelectorAll(HEADER_SEL);
      for (const el of nodes) {
        if (BRAVOS_RE.test(el.innerText || el.textContent || '')) return true;
      }
    } catch (e) { /* selector not supported; fall through to body text */ }
    return false;
  }
  function pageHasBravos() {
    if (headerHasBravos()) return true;
    const t = (document.body && (document.body.innerText || document.body.textContent)) || '';
    return BRAVOS_RE.test(t);
  }

  function removeButtons() {
    const b = document.getElementById('suncheck-hdr-btn'); if (b) b.remove();
    const c = document.getElementById('suncheck-clear-btn'); if (c) c.remove();
  }
  function syncButtons() {
    if (!automationEnabled || !pageHasBravos()) { disableAutomation(); return; }
    if (isExec()) addButton();
    else removeButtons();
  }

  let automationEnabled = false;
  let buttonTickId = null;
  let gateDebounce = null;
  let timeoutLogged = false;

  function enableAutomation() {
    if (automationEnabled) return;
    automationEnabled = true;
    log('Bravos detected — starting');
    buttonTickId = setInterval(syncButtons, 1000);
    syncButtons();
  }
  function disableAutomation() {
    if (!automationEnabled) { removeButtons(); return; }
    automationEnabled = false;
    if (buttonTickId) { clearInterval(buttonTickId); buttonTickId = null; }
    removeButtons();
    log('Bravos not on page — stopped');
  }
  function evaluateGate() {
    if (pageHasBravos()) enableAutomation();
    else disableAutomation();
  }
  function onPossibleChange() {
    if (gateDebounce) clearTimeout(gateDebounce);
    gateDebounce = setTimeout(evaluateGate, 200);
  }

  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === 'H') {
      e.preventDefault();
      if (!pageHasBravos()) { log('not a Bravos page'); return; }
      run();
    }
  });

  log('waiting for Bravos on page');
  evaluateGate();
  const root = document.documentElement || document.body;
  if (root && typeof MutationObserver === 'function') {
    const observer = new MutationObserver(onPossibleChange);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
  }
  window.addEventListener('hashchange', onPossibleChange);
  window.addEventListener('popstate', onPossibleChange);
  setInterval(evaluateGate, 2000);
  setTimeout(() => {
    if (!automationEnabled && !timeoutLogged) {
      timeoutLogged = true;
      log('Bravos not found after', GATE_TIMEOUT_MS / 1000, 's — idle until it appears');
    }
  }, GATE_TIMEOUT_MS);
})();
