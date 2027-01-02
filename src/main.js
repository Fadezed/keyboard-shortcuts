import { T, WORDS, word, tx, esc, icon, boardFor, flow, board, kbCombos, kbMarks, fnKeys, kbList, kbSay, kbFilter, kbGroups, modKeys, appItems, appMarks, appList, bestHeld, itemChips, isMod, plainMod, keyName, same } from './render.js';
import { VIA, isVia, protoOf, readVia, FULL_ROWS } from './hid.js';
import { lights } from './lights.js';
import { match, text } from './match.js';
import { search } from './search.js';
import { PLAIN } from './look.js';
import APPS from 'virtual:apps';
import OWN_WORDS from 'virtual:words';

const $ = id => document.getElementById(id);
const { lang, base, page } = document.body.dataset;
Object.assign(WORDS, OWN_WORDS);
const L = (zh, en, name) => (lang === 'zh' ? zh : word(en)).replace('{name}', () => name);
addEventListener('click', e => { const d = document.querySelector('.lang[open]'); if (d && !d.contains(e.target)) d.open = false; });
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const json = id => { const n = $(id); return n && JSON.parse(n.textContent); };

/* ---------- Moving from one choice to the next ---------- */
const still = matchMedia('(prefers-reduced-motion:reduce)');
/* What marks the choice (a line, a pill, the switch's thumb) is the pressed button's ::after: let it travel from the button pressed before. */
function slide(box, change) {
  const at = () => { const b = box.querySelector('[aria-pressed=true]:not(.mod)'); return b && { b, x:b.offsetLeft, w:b.offsetWidth }; }, was = at();
  change();
  const is = at();
  if (was && is && was.x !== is.x && !still.matches) is.b.animate([{ left:was.x - is.x + 'px', width:was.w + 'px' }, { left:0, width:is.w + 'px' }], { duration:240, easing:'cubic-bezier(.3,.85,.25,1)', pseudoElement:'::after' });
}
/* Buttons that are still the right ones stay: one of them may have the focus. */
function fill(box, html) {
  const next = document.createElement('template'); next.innerHTML = html;
  const bare = n => n.outerHTML.replace(/ aria-pressed="\w+"/, ''), old = [...box.children], now = [...next.content.children];
  if (old.length && old.length === now.length && old.every((b, i) => bare(b) === bare(now[i]))) slide(box, () => old.forEach((b, i) => b.setAttribute('aria-pressed', now[i].getAttribute('aria-pressed'))));
  else box.replaceChildren(next.content);
  edges(box);
}
/* A row that goes on past the edge of a phone fades out there. */
const edges = box => [['--l', box.scrollLeft], ['--r', box.scrollWidth - box.clientWidth - box.scrollLeft]].forEach(([side, more]) => { const v = more > 2 ? '28px' : '0px'; if (box.style.getPropertyValue(side) !== v) box.style.setProperty(side, v); });
const appear = el => still.matches || el.animate([{ opacity:0, transform:'translateY(5px)' }, {}], { duration:200, easing:'cubic-bezier(.2,.8,.3,1)' });

/* ---------- The board ---------- */
// What was picked last; else this computer's own. An iPhone says nothing about the computer: like any phone it gets the keys most keyboards are sold with.
const chosen = store.get('os'), SYSTEM = ['mac', 'win'].includes(chosen) ? chosen : isMac && !/iPhone|iPod/.test(navigator.platform) ? 'mac' : 'win';
let kb = null, src = 'kb', os = SYSTEM, combos = [], layout = null, group = '', pin = null;
let kbOs = '', appOsNow = os;                    // the keyboard's own switch and the apps' system are two choices
let held = [], phys = null, peek = null;         // modifiers: picked on the page, really held down, previewed by hovering
const app = () => APPS.find(a => a.id === src);
// The system at hand first, the other one last. In between what few outside China use goes behind the rest, except on a Chinese page.
const OTHER = SYSTEM === 'mac' ? 'windows' : 'macos', place = a => a.id === OTHER ? 3 : ['macos', 'windows'].includes(a.id) ? 0 : lang !== 'zh' && ['wechat', 'dingtalk', 'feishu'].includes(a.id) ? 2 : 1, TABS = [...APPS].sort((a, b) => place(a) - place(b));
const appOs = a => ['mac', 'win'].filter(o => appItems(a, o).length);

const KB_ID = document.body.dataset.id, skin = json('kb')?.skin || PLAIN;
const ownModes = () => kb.modes.some(m => m.id !== 'mac' && m.id !== 'win');
function open(next) {
  kb = next; src = 'kb';
  const has = id => kb.modes.some(m => m.id === id), saved = ownModes() && KB_ID && store.get('mode:' + KB_ID);
  kbOs = has(saved) ? saved : has('hhk') ? 'hhk' : has(os) ? os : kb.modes[0].id; os = kbOs;
  if ($('view').hidden) appear($('view'));
  $('view').hidden = false; if ($('start')) $('start').hidden = true;
  const want = location.hash.slice(1);
  if (APPS.some(a => a.id === want) || !kb.combos.length) return setSource(APPS.some(a => a.id === want) ? want : SYSTEM === 'mac' ? 'macos' : 'windows');
  draw();
}
function setSource(id) {
  src = id; phys = peek = pin = null; group = '';
  $('board').classList.remove('found');
  const a = app();
  if (a) { const can = appOs(a); os = can.includes(appOsNow) ? appOsNow : can[0]; held = bestHeld(appItems(a, os)); }
  else os = kbOs;
  history.replaceState(null, '', a ? '#' + id : location.pathname + location.search + (kb.proto ? '#mine' : ''));
  draw();
}
function draw() {
  const a = app();
  const modes = a ? appOs(a).map(id => ({ id, label:id === 'mac' ? 'Mac' : 'Windows' })) : kb.modes;
  $('seg').hidden = modes.length < 2;
  fill($('seg'), modes.map(m => `<button type="button" data-os="${esc(m.id)}" aria-pressed="${m.id === os}">${esc(lang !== 'zh' && m.labelEn || m.label)}</button>`).join(''));
  const list = kb.combos.length ? [{ id:'kb', name:T[lang].own }, ...TABS] : TABS;
  fill($('tabs'), list.map(s => `<button type="button" data-src="${s.id}" aria-pressed="${s.id === src}">${esc(lang !== 'zh' && s.nameEn || s.name)}</button>`).join(''));
  const tab = $('tabs').querySelector('[aria-pressed=true]'); if (tab) $('tabs').scrollTo({ left:tab.offsetLeft - ($('tabs').clientWidth - tab.offsetWidth) / 2, behavior:still.matches || !layout ? 'auto' : 'smooth' }); edges($('tabs'));
  layout = boardFor(kb, os);
  combos = a ? appItems(a, os) : kbCombos(kb, os, layout);
  $('groups').innerHTML = a ? appList(a, combos, layout, lang, os) : kbList(combos, layout, lang, os, kb.reset);
  if ($('source')) $('source').hidden = !!a;
  pin = null; if (!kbGroups(combos, kb.reset).includes(group)) group = '';
  paint(); idle();
}
const now = () => peek || phys || held;
/* The same keys stay where they are and only change what they say, so a cap can go down, come up and change colour. */
function put(html) {
  const next = document.createElement('template'); next.innerHTML = html;
  const old = [...$('board').querySelectorAll('.key')], keys = [...next.content.querySelectorAll('.key')];
  if (old.length !== keys.length || old.some((k, i) => k.getAttribute('style') !== keys[i].getAttribute('style'))) return $('board').replaceChildren(next.content);
  const down = new Set(old.filter(k => k.classList.contains('down')).map(k => k.dataset.k));   // by name: Alt and Win can trade places
  old.forEach((k, i) => {
    const n = keys[i], cls = n.className + (down.has(n.dataset.k) ? ' down' : ''), a = k.querySelector('u'), b = n.querySelector('u');
    if (k.className !== cls) k.className = cls;
    k.dataset.k = n.dataset.k;
    if (a.innerHTML !== b.innerHTML) a.replaceChildren(...b.childNodes);
  });
}
function paint() {
  const a = app(), on = now(), can = act => act != null && (lamps ? lamps.can(act) : !!kb.lights && !!navigator.hid && !asked), shown = a || !group ? combos : combos.filter(c => c.g === group);
  put(board(a
    ? { skin, layout, marks:appMarks(combos, on, lang), mods:true, held:new Set(on.flatMap(m => [m, m.replace('Left', 'Right')])) }
    : { skin, layout, held:fnKeys(shown), marks:caught = kbMarks(shown, lang, layout.cols, os), can }));
  fill($('filter'), a ? modKeys(combos, os).map(m => `<button type="button" class="mod" data-m="${m}" aria-pressed="${on.includes(m)}">${esc(keyName(m, layout, lang, os))}</button>`).join('') : kbFilter(combos, group, lang, kb.reset));
  if (!a) $('groups').querySelectorAll('[data-i]').forEach(r => { const on = can(combos[r.dataset.i].act); r.classList.toggle('act', on); on ? r.setAttribute('aria-description', L('点了键盘跟着变', 'Your keyboard does it')) : r.removeAttribute('aria-description'); });
  $('groups').classList.toggle('one-group', !!group);
  $('groups').querySelectorAll('[data-g]').forEach(g => { g.hidden = !!group && g.dataset.g !== group; });
}

/* ---------- Picking a key or a row ---------- */
function idle() {
  reach();
  document.querySelectorAll('.hit').forEach(n => n.classList.remove('hit'));
  const a = app(); $('view').classList.remove('soft');
  $('say').className = 'say idle';
  $('say').innerHTML = a ? '' : esc(T[lang].fnHint);
}
/* soft: only looking, nothing picked */
function light(codes, idx, html, soft) {
  document.querySelectorAll('.hit').forEach(n => n.classList.remove('hit'));
  $('view').classList.toggle('soft', !!soft);
  codes.forEach(k => $('board').querySelectorAll(`[data-k="${CSS.escape(k)}"]`).forEach(n => n.classList.add('hit')));
  idx.forEach(i => $('groups').querySelector(`[data-i="${i}"]`)?.classList.add('hit'));
  $('say').className = 'say' + (idx.length ? '' : ' idle'); $('say').innerHTML = html;
}
/* Hovering previews; a click or a real key press stays until the next one, or Esc. */
function pickRow(i, keep, soft) {
  const c = combos[i];
  if (keep) pin = () => pickRow(i);
  if (!app()) return light(c.k, [i], kbSay(c, layout, lang, os), soft);
  const s = c.seq[0];
  if (keep) { held = s.mods; phys = peek = null; paint(); } else if (!same(s.mods, now())) { peek = s.mods; paint(); }
  light(c.seq.flatMap(q => q.keys), [i], `<span class="one">${itemChips(c, layout, lang, os)}<span>${esc(tx(c, lang))}</span></span>`, soft);
}
function pickKey(code, keep, soft) {
  if (keep) {
    const mods = held = now(); phys = peek = null;
    pin = () => { if (app() && !same(held, mods)) { held = mods; paint(); } pickKey(code); };
  }
  const none = `${esc(keyName(code, layout, lang, os))} ${T[lang].none}`;
  if (app()) {
    const hits = combos.map((c, i) => [c, i]).filter(([c]) => c.seq.length === 1 && c.seq[0].keys.includes(code) && same(c.seq[0].mods, now()));
    return light([code], hits.map(h => h[1]), hits.length ? hits.map(([c]) => `<span class="one">${itemChips(c, layout, lang, os)}<span>${esc(tx(c, lang))}</span></span>`).join('') : none, soft);
  }
  const hits = combos.map((c, i) => [c, i]).filter(([c]) => c.k.includes(code));
  if (group && hits.length && !hits.some(([c]) => c.g === group)) { group = ''; paint(); }
  light([code], hits.map(h => h[1]), hits.length ? hits.map(([c]) => kbSay(c, layout, lang, os, code)).join('') : none, soft);
}
function restore() { if (peek) { peek = null; paint(); } if (pin && !phys) pin(); else idle(); }
/* The keyboard on the desk does it too, when it is one that lets a page change its lights. What a click can do is said next to the board. */
let lamps = null, asked = false, caught = new Map();   // caught: what each cap says now
const live = () => !!lamps && combos.some(c => c.act != null && lamps.can(c.act));
function reach(note) {
  const n = $('reach'), by = live() ? 'live' : kb.lights && navigator.hid && !asked ? 'link' : '';
  n.hidden = !!app() || !!kb.proto && !asked; n.classList.toggle('note', !!note); $('view').classList.toggle('live', live());
  const words = note || (by === 'live' ? L('点带亮点的键，键盘跟着变', 'Click a key with a light on it: your keyboard does it') : kb.lights && !navigator.hid ? L('在电脑的 Chrome 或 Edge 里能控制灯光', 'Its lights can be controlled in Chrome or Edge on a computer') : L('只能查看，要在键盘上按', 'For looking up only. Press them on the keyboard'));
  if (by !== 'link') return n.textContent !== words && (n.textContent = words);
  if (!$('link')) { n.innerHTML = `<button type="button" id="link">${icon('light')}<span></span></button>`; $('link').onclick = connect; }
  const label = note || L('连接键盘控制灯光', 'Connect to control its lights'), at = $('link').lastChild; if (at.textContent !== label) at.textContent = label;
}
const nudge = () => { $('reach').classList.add('note'); return still.matches || $('reach').animate([{}, { transform:'translateX(-5px)' }, { transform:'translateX(4px)' }, {}], { duration:260, easing:'ease-out' }); };
/* c: what was clicked. A cap does the one thing it says. */
async function press(c) {
  if (app() || !c) return;
  if (!lamps || !lamps.can(c.act)) { if (live()) reach(L('这个键要在键盘上按', 'Press this one on the keyboard')); else if (['light', 'side'].includes(c.g) && !$('reach').hidden) nudge(); return; }
  reach();
  const at = lamps; let done = false; try { done = await at.press(c.act); } catch (e) { console.warn(e); }
  if (!done && lamps === at) reach(L('键盘没有回应', 'The keyboard did not answer'));
}
async function wire(d, proto) { const own = kb; let got = null; try { got = await lights(d, proto); } catch (e) { if (own.lights) throw e; console.warn(e); } if (kb !== own) return; lamps = got; asked = true; paint(); if (pin) pin(); reach(); }   // meanwhile another keyboard may have been asked for
/* One keyboard shows up as several devices at once, and there is a button too: whoever comes second waits for the first. */
let meeting = null;
const greet = async d => { while (meeting) await meeting.catch(() => {}); if (lamps?.of(d)) return; meeting = (async () => wire(d, await protoOf(d)))(); try { await meeting; } finally { meeting = null; } };
/* From the page of a model: the browser's window lists only what a page can talk to like this. */
async function connect() {
  let list = []; try { list = await navigator.hid.requestDevice({ filters:[VIA] }); } catch (e) { console.warn(e); }
  const d = list.find(isVia); if (!d) return reach(L('没看到键盘？插上数据线再连', 'Not listed? Plug in the cable and try again'));
  try { await greet(d); } catch (e) { console.warn(e); return reach(L('没有回应，插上数据线再连', 'No answer. Plug in the cable and try again')); }
  if (live()) sweep();
}
async function again() { const d = kb.lights && !lamps && (await navigator.hid.getDevices()).find(d => isVia(d) && kb.usb.includes(d.vendorId + ':' + d.productId)); if (d) await greet(d); }
navigator.hid?.addEventListener('disconnect', e => { if (kb && lamps && lamps.of(e.device)) { lamps = null; asked = !kb.lights; paint(); idle(); } });
/* On a phone the board stays on top and the answer is the row itself. */
const showRow = () => { if (innerWidth < 761) $('groups').querySelector('.row.hit')?.scrollIntoView({ block:'center', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
const toggle = code => { const m = plainMod(code), was = now(); phys = peek = pin = null; held = was.includes(m) ? was.filter(x => x !== m) : [...was, m]; paint(); idle(); };

if ($('view')) {
  $('tabs').onclick = e => { const b = e.target.closest('[data-src]'); if (b) { const at = b.dataset.src; if (at === src) return; setSource(at); appear($('groups')); $('tabs').querySelector(`[data-src="${at}"]`).focus({ preventScroll:true }); } };
  $('seg').onclick = e => { const b = e.target.closest('[data-os]'); if (b) { os = b.dataset.os; if (['mac', 'win'].includes(os)) store.set('os', os); phys = peek = pin = null; if (app()) { appOsNow = os; held = bestHeld(appItems(app(), os)); } else { kbOs = os; if (KB_ID && ownModes()) store.set('mode:' + KB_ID, os); } draw(); appear($('groups')); $('seg').querySelector('[aria-pressed=true]').focus({ preventScroll:true }); } };
  $('filter').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { toggle(b.dataset.m); $('filter').querySelector(`[data-m="${b.dataset.m}"]`).focus({ preventScroll:true }); return; }
    group = group === b.dataset.g ? '' : b.dataset.g; pin = null; paint(); idle(); appear($('groups')); $('filter').querySelector(`[data-g="${group}"]`).focus({ preventScroll:true });
  };
  ['tabs', 'filter'].forEach(id => $(id).addEventListener('scroll', () => edges($(id)), { passive:true }));
  addEventListener('resize', () => ['tabs', 'filter'].forEach(id => edges($(id))));
  const hover = matchMedia('(hover:hover)').matches;
  const row = e => e.target.closest('[data-i]'), key = e => e.target.closest('[data-k]');
  $('groups').onclick = e => { if (row(e)) { const i = +row(e).dataset.i; pickRow(i, true); press(combos[i]); } };
  $('groups').onfocusin = e => row(e) && e.target.matches(':focus-visible') && pickRow(+row(e).dataset.i, true);
  $('board').onclick = e => { const k = key(e); if (!k) return; if (app() && isMod(k.dataset.k)) return toggle(k.dataset.k); if (!/^Fn2?$/.test(k.dataset.k)) { const says = !app() && caught.get(k.dataset.k); pickKey(k.dataset.k, true); showRow(); press(says); } };
  if (hover) {
    $('groups').onmouseover = e => row(e) && pickRow(+row(e).dataset.i, false, true);
    $('board').onmouseover = e => { const k = key(e); if (k?.classList.contains('on')) pickKey(k.dataset.k, false, true); };
    $('groups').onmouseleave = $('board').onmouseleave = restore;
  }
}

/* ---------- The real keyboard ---------- */
const keep = new Set(['KeyF', 'KeyR', 'KeyC', 'KeyV', 'KeyX', 'KeyA', 'KeyL', 'Minus', 'Equal', 'Digit0', 'Tab', 'Enter', 'Space', 'Escape']);
const modsOf = e => [e.metaKey && 'MetaLeft', e.ctrlKey && 'ControlLeft', e.altKey && 'AltLeft', e.shiftKey && 'ShiftLeft'].filter(Boolean);
/* The cap goes down with the finger and stays there until it lets go. */
const caps = code => $('board').querySelectorAll(`[data-k="${CSS.escape(code)}"]`);
const allUp = () => document.querySelectorAll('.key.down').forEach(k => k.classList.remove('down'));
addEventListener('keydown', e => { if (kb && !e.repeat && !e.target.matches('input')) caps(e.code).forEach(k => k.classList.add('down')); });
// macOS never says that a letter came up while Cmd was held.
addEventListener('keyup', e => { e.key === 'Meta' ? allUp() : caps(e.code).forEach(k => k.classList.remove('down')); });
addEventListener('blur', allUp);
addEventListener('pointerdown', () => document.documentElement.classList.add('clicked'), true);
addEventListener('keydown', e => e.key === 'Tab' && document.documentElement.classList.remove('clicked'), true);
$('board')?.addEventListener('pointerdown', e => { if (!e.button) e.target.closest('.key')?.classList.add('down'); });
['pointerup', 'pointercancel'].forEach(on => addEventListener(on, allUp));
addEventListener('keydown', e => {
  if (!kb || $('view').hidden || e.target.matches('input')) return;
  if (e.key === 'Escape' && (pin || group || peek) && !modsOf(e).length) { pin = peek = phys = null; group = ''; if (app()) held = bestHeld(combos); paint(); idle(); return; }
  if (app()) {
    const mods = modsOf(e);
    if (isMod(e.code)) { if (!e.repeat) { phys = mods; peek = null; paint(); idle(); const i = combos.findIndex(c => !c.seq[0].keys.length && same(c.seq[0].mods, mods)); if (i >= 0) pickRow(i); } return; }
    if (e.code === 'Tab' && mods.every(m => m === 'ShiftLeft')) return;   // moving around the page
    if (!mods.length && (['Tab', 'Enter', 'Space'].includes(e.code) || /^(Arrow|Page|Home|End)/.test(e.code))) return;
    if (mods.length) { held = mods; phys = peek = null; paint(); } else if (!appMarks(combos, now(), lang).has(e.code)) { held = []; phys = peek = null; paint(); }
    if (mods.length && !keep.has(e.code) && appMarks(combos, mods, lang).has(e.code)) e.preventDefault();
    return pickKey(e.code, true);
  }
  if (e.repeat || e.metaKey && e.key !== 'Meta' || e.ctrlKey && e.key !== 'Control' || e.altKey && e.key !== 'Alt') return;
  if (!layout.keys.some(k => k.code === e.code)) return;
  if (e.code === 'Tab' || (e.target.closest('button,a') && ['Enter', 'Space'].includes(e.code))) return;
  // Looking up Fn+↓ must not scroll the page away from the answer.
  if (/^(Arrow|Page|Home|End|Space|Quote|Slash)/.test(e.code) && combos.some(c => c.k.includes(e.code))) e.preventDefault();
  pickKey(e.code, true); showRow();
});
const letGo = () => { phys = null; if (app()) paint(); restore(); };
addEventListener('keyup', e => { if (isMod(e.code) && phys) { const m = modsOf(e); if (m.length) { phys = m; paint(); idle(); } else letGo(); } });
addEventListener('blur', () => { if (kb && !$('view').hidden) letGo(); });

/* ---------- Finding the keyboard ---------- */
/* The page comes with the popular models; the rest, and the names of all of them, follow in one file. It never throws: what did not
   get through is asked for again with the next search or choice, and until then there is what the page has. */
let MODELS = [], whole = false, failed = false, got = null, waiting = false;
const load = () => got ||= fetch($('models-list').dataset.rest).then(r => r.ok ? r.json() : Promise.reject(Error(`models ${r.status}`)))
  .then(({ cards, models }) => { $('models-list').insertAdjacentHTML('beforeend', cards); MODELS = models; whole = true; failed = false; })
  .catch(e => { console.warn(e); got = null; failed = true; MODELS = [...document.querySelectorAll('[data-model]')].map(c => ({ id:c.dataset.model, words:[c.textContent], names:[], usb:[] })); })
  .then(() => { if (waiting) { waiting = false; show(); } });
let pickFor = null;      // the connected device a picked model is remembered for
const url = id => `${base}${id}/`;
/* The keyboard was just recognised: its lights run across it once. */
const tab = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
let dark = 0;
function sweep() { clearTimeout(dark); $('board').classList.add('found'); dark = setTimeout(() => $('board').classList.remove('found'), 1600); }
function ask(title, { list = true, go = true, all = false, lost = false, picks = false } = {}) {
  $('picks').hidden = !picks;
  $('start').classList.toggle('lost', lost); $('find').parentNode[lost ? 'after' : 'before']($('go')); $('go').querySelector('b').textContent = lost ? L('重新识别', 'Try again') : L('识别键盘', 'Identify my keyboard'); $('find').value = $('count').textContent = '';
  $('start').hidden = false; $('view').hidden = true; kb = null; allUp(); $('mine').removeAttribute('aria-current'); if (list && location.hash === '#mine') history.replaceState(null, '', base);
  $('ask').textContent = title; $('go').hidden = !go || !navigator.hid; $('all').hidden = !all || !navigator.hid;
  $('find').parentNode.hidden = !list; $('models-list').hidden = !list; if (!list) $('sift').hidden = true;
}
const sift = { type:'', brand:'', lit:'' };
/* The cards to choose from. ids: what a search or a connected device leaves; a device's own short list is not sifted further. */
const unsift = () => Object.keys(sift).forEach(by => sift[by] = '');
let among = null, wide = false, hot = true;   // hot: only the best-known models, as many as the window holds (style.css), until something is picked or searched
function only(ids, searching) { among = ids; $('sift').hidden = !!ids && !searching; if (!searching) unsift();
  // A search looks everywhere when the picked brand or type has nothing for it.
  if (ids?.length && !document.querySelector(ids.map(id => `[data-model="${id}"]${sift.type && `[data-type="${sift.type}"]`}${sift.brand && `[data-brand="${sift.brand}"]`}${sift.lit && '[data-lit="1"]'}`).join())) unsift();
  show(); }
function show() {
  if (!whole && !failed) { waiting = true; load(); }
  const cards = [...document.querySelectorAll('[data-model]')].map(el => ({ el, ...el.dataset })), left = cards.filter(c => !among || among.includes(c.model));
  const fits = (c, by) => !sift[by] || c[by] === sift[by];
  cards.forEach(c => { c.el.hidden = !(left.includes(c) && Object.keys(sift).every(by => fits(c, by))); });
  // In the order the search gives: what was asked for by name can stand further down the page.
  left.forEach(c => { c.el.style.order = among ? among.indexOf(c.model) : ''; });
  // A choice that would leave nothing is not offered.
  const few = hot && !among && !Object.values(sift).some(Boolean); $('models-list').classList.toggle('few', few); $('hot').setAttribute('aria-pressed', few); $('hot').hidden = !!among;
  $('sift').querySelectorAll('[data-by]').forEach(b => { const { by, id } = b.dataset, others = Object.keys(sift).filter(o => o !== by); b.setAttribute('aria-pressed', by ? sift[by] === id : !few && !among && others.every(o => !sift[o])); const none = whole && !!by && sift[by] !== id && !left.some(c => c[by] === id && others.every(o => fits(c, o)));
    // The kinds keep their place, or the one just clicked would move away from under the pointer.
    b.disabled = none; b.hidden = by === 'lit' && !navigator.hid || none && by === 'brand'; });
  // Only the brands with the most models at first; a type or a search leaves few enough to see them all.
  $('brands').classList.toggle('open', wide || !!sift.type || !!sift.lit || !!among);
  // On a phone the keyboard on the screen covers half of it: what is found moves up to the search, unless a picked brand or type still has a say in it.
  $('start').classList.toggle('found', !!among && !!text($('find').value) && !Object.values(sift).some(Boolean));
  $('nobody').hidden = !whole && !failed || cards.some(c => !c.el.hidden); $('ask-for').hidden = !whole; $('nobody').firstElementChild.textContent = whole ? L('还没有这个型号', 'We do not have this model yet') : L('型号没加载出来，检查网络再试', 'The models did not load. Check your connection and try again');
}
/* Every keyboard reports the keyboard usage, so asking for that keeps most mice and headsets out of the browser's window. */
async function choose(every) {
  if ($('start').classList.contains('picking')) return;
  let list = [];
  $('picks').hidden = false; $('start').classList.add('picking');
  try { list = await navigator.hid.requestDevice({ filters:every ? [] : [{ usagePage:1, usage:6 }, VIA] }); } catch (e) { console.warn(e); }
  $('picks').hidden = true; $('start').classList.remove('picking');
  if (!list.length) { $('all').hidden = false; return; }
  await identify(list);
}
// The name is part of it: two boards behind the same kind of receiver share their numbers.
const keyOf = d => `kb:${d.vendorId}:${d.productId}:${d.productName}`;
const isMine = (key, id) => { try { localStorage.removeItem(key); } catch {} store.set('kb:last', { key, id }); };   // the entry under the bare key is an old one, see the header in build.mjs
const picked = key => 'pick:' + key;   // which model the user searched out for a device we could not place
// How that device names itself. It is put into a letter the user may send us: for most models nobody has told us yet.
const names = key => { const [, v, p, ...name] = key.split(':'), hex = n => (+n).toString(16).padStart(4, '0'); return ` (${name.join(':').trim()} ${hex(v)}:${hex(p)})`; };
/* What we take a device for: what the user picked for it before, or what its name and numbers say. */
function known(d, fresh) {
  const m = match(d, MODELS), saved = !fresh && store.get(picked(keyOf(d))), id = MODELS.some(x => x.id === saved) ? saved : m.id;
  const mode = id && (MODELS.find(x => x.id === id).usb.find(u => u.vid === d.vendorId && u.pid === d.productId)?.mode || /wireless/i.test(d.productName) && 'wireless');
  return { ...m, id, mode, before:fresh && store.get(picked(keyOf(d))) };
}
/* A name that says it is something else: 'own' for the laptop's keyboard, 'other' for the rest. */
const notIt = ({ productName:n = '' }) => /internal keyboard/i.test(n) ? 'own' : !/keyboard|键盘/i.test(n) && /\b(mouse|headset|headphones?|earbuds|webcam|camera|display|speakers?|gamepad|trackpad|touchpad)\b|鼠标|耳机/i.test(n) ? 'other' : '';
const go = id => location[location.hash === '#mine' ? 'replace' : 'assign'](url(id));   // #mine only passes on: back must not lead through it again
let turn = 0;            // reading takes a moment: what comes in after the user has moved on is dropped
async function identify(list, mine) {
  const now = ++turn;
  const d = list[0], name = d.productName || L('这个设备', 'This device'), via = list.find(isVia), wrong = !mine && !via && notIt(d);
  if (wrong) { only(null); return ask(wrong === 'own' ? L('这是电脑自带的键盘，选外接的那个', 'That is the built-in keyboard. Pick the one you plugged in') : L('{name} 不是键盘，再选一次', '{name} is not a keyboard. Pick again', name), { all:true, picks:true }); }
  let failed = '';
  if (via) {
    ask(L('正在读取 ', 'Reading ') + name, { list:false, go:false });
    try { const own = await readVia(via, lang, isMac); if (now !== turn) return; lamps = null; asked = false; open(own); wire(via, own.proto); sweep(); $('name').textContent = name; document.title = name; isMine(keyOf(d)); $('mine').hidden = false; $('mine').href = '#mine'; $('mine').setAttribute('aria-current', 'page'); if (location.hash !== '#mine') history.pushState(null, '', '#mine'); return; }
    catch (e) { console.warn(e); if (now !== turn) return; failed = e.message === 'empty' ? L('没读到 {name} 的 Fn 组合键，搜一下型号', '{name} has no Fn combos we can read. Search for the model', name) : L('{name} 没有回应，插上数据线再试', '{name} did not answer. Plug in the cable and try again', name); }
  }
  // A VIA board that stays silent (often: on Bluetooth) may still be one we know by name.
  await load(); if (now !== turn) return;
  const { id, mode, before } = known(d, !mine && location.hash === '#pick');   // "change keyboard", then identify: start over
  pickFor = keyOf(d);
  if (id) { isMine(pickFor, id); tab('kb:found', id); if (mode) store.set('mode:' + id, mode); go(id); return; }
  only(null);
  if (failed) ask(failed);
  // A receiver only ever gives its own name.
  else { ask(/receiver|dongle|接收器|2\.4 ?g/i.test(name) ? L('接收器不报型号，搜一下你的键盘', 'A receiver does not say which keyboard it is for. Search for the model') : L('没认出 {name}，搜一下型号', '{name} is new to us. Search for the model', name), { lost:true }); $('find').focus(); }
  // Starting over with a device they searched for before: that search again, one click from the same model and open to another.
  const old = !failed && before && document.querySelector(`[data-model="${before}"] b`); if (old) { $('find').value = old.textContent; $('find').oninput(); }
}

if (page === 'hub') {
  load();
  if (!navigator.hid) $('ask').textContent = L('选你的键盘', 'Pick your keyboard');
  const hello = $('ask').textContent;
  $('go').hidden = $('diy').hidden = !navigator.hid;
  if (!isMac) document.querySelector('[data-only=mac]').hidden = true;
  // After a wrong pick the sheet stays, until the next thing done on the page.
  for (const on of ['pointerdown', 'focusin', 'keydown']) document.addEventListener(on, e => { if (!$('start').classList.contains('picking') && (on === 'keydown' ? e.key === 'Escape' : !e.target.closest('#picks,#go,#diy,#all'))) $('picks').hidden = true; });
  const lost = e => { console.warn(e); only(null); ask(L('没认出来，搜一下型号', 'Not one we recognise. Search for the model'), { lost:true }); };
  $('go').onclick = $('diy').onclick = () => choose(false).catch(lost); $('all').onclick = () => choose(true).catch(lost);
  $('find').oninput = async () => { await load(); if ($('find').parentNode.hidden) return; const q = $('find').value; only(text(q) ? search(q, MODELS) : null, true); tell(); };
  // Said once the typing stops, for who cannot see the cards.
  let telling = 0; const tell = () => { clearTimeout(telling); telling = setTimeout(() => { const n = document.querySelectorAll('[data-model]:not([hidden])').length; $('count').textContent = !text($('find').value) ? '' : n ? L('{name} 款键盘', 'Keyboards found: {name}', n) : $('nobody').firstElementChild.textContent; }, 600); };
  // The letter says what was looked for.
  const letter = $('ask-for').href; $('ask-for').onclick = e => { e.target.href = letter + encodeURIComponent(' ' + $('find').value.trim().slice(0, 80) + (pickFor ? names(pickFor) : '')); };
  $('more').onclick = () => { wide = true; show(); document.querySelector('#brands .rest:not([hidden])').focus(); };
  $('sift').onclick = e => { const b = e.target.closest('[data-by]'); if (!b) return; if (failed) failed = false; const { by, id } = b.dataset; if (by) sift[by] = sift[by] === id ? '' : id; else { unsift(); hot = false; $('find').value = $('count').textContent = ''; among = null; } show(); tell(); };
  $('hot').onclick = () => { unsift(); hot = true; wide = false; show(); };
  $('find').onkeydown = e => { if (e.isComposing || e.keyCode === 229) return; const hits = [...document.querySelectorAll('[data-model]:not([hidden])')]; if (e.key !== 'Enter' || !whole || !hits.length || !text($('find').value)) return; e.preventDefault(); if (hits.length === 1) hits[0].click(); else if (matchMedia('(pointer:coarse)').matches) $('find').blur(); else hits.sort((a, b) => a.style.order - b.style.order)[0].focus(); };
  // Only a keyboard searched for is the user's own: one opened from the list may be just to have a look.
  $('models-list').onclick = e => { const m = e.target.closest('[data-model]'); if (m && pickFor && text($('find').value)) { store.set(picked(pickFor), m.dataset.model); isMine(pickFor, m.dataset.model); } };
  const title = document.title, home = () => { pickFor = null; only(null); ask(hello); document.title = title; };
  $('swap').onclick = e => { e.preventDefault(); home(); history.replaceState(null, '', '#pick'); };
  const shortcuts = () => { $('mine').removeAttribute('aria-current'); open({ name:L('软件快捷键', 'App shortcuts'), layout:flow(FULL_ROWS), combos:[], modes:[{ id:'mac' }, { id:'win' }] }); $('name').textContent = document.title = L('软件快捷键', 'App shortcuts'); };
  // A step of its own, so that back leads to the keyboards.
  $('generic').onclick = () => { history.pushState(null, '', base); shortcuts(); };
  let device = null;       // shows the keyboard that is plugged in, where a page can
  addEventListener('popstate', () => { turn++; if (APPS.some(a => '#' + a.id === location.hash)) shortcuts(); else if (device && location.hash === '#mine') device(true).catch(lost); else home(); });
  if (navigator.hid) {
    const granted = async () => { await load(); const g = new Map(); (await navigator.hid.getDevices()).forEach(d => g.set(keyOf(d), [...(g.get(keyOf(d)) || []), d])); return [...g.values()].filter(l => l.some(isVia) || known(l[0]).id); };
    const start = async () => {
      if (location.hash === '#pick') {
        // Only a change made from the page this keyboard led to is about this keyboard.
        const last = store.get('kb:last'); if (last && document.referrer.includes(`/${last.id}/`)) pickFor = last.key; return;
      }
      if (location.hash === '#mine') return mine(true);
      await offer();
    };
    // The start page stays the start page: the way to one's own keyboard is a link, never a jump.
    const offer = async () => { if ((await granted()).length) $('mine').hidden = false; };
    const mine = async back => {   // back: to the one that was on show, without asking again
      const all = await granted(), ids = all.map(l => known(l[0]).id), last = store.get('kb:last'), its = all.find(l => keyOf(l[0]) === last?.key);
      if (!(back && its) && all.length > 1 && ids.every(Boolean)) { only(ids); return ask(L('看哪一把？', 'Which one?')); }
      const own = its || all[0];
      if (own) return identify(own, true);
      if (last?.id) return go(last.id);
      only(null); ask(L('{name} 没有回应，插上数据线再试', '{name} did not answer. Plug in the cable and try again', last?.key.split(':').slice(3).join(':') || L('这个设备', 'This device')));
    };
    device = mine;
    $('mine').onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); mine().catch(lost); };
    start().catch(console.warn);
    navigator.hid.addEventListener('connect', () => offer().catch(console.warn));
  }
  if (APPS.some(a => '#' + a.id === location.hash)) shortcuts();
} else { open(json('kb')); const last = store.get('kb:last'); if (last && last.id === KB_ID && store.get(picked(last.key)) === KB_ID) document.querySelector('#source [href^=mailto]').href += encodeURIComponent(names(last.key).trim());
  if (tab('kb:found') === KB_ID) { tab('kb:found', ''); sweep(); } if (navigator.hid) { const back = () => again().catch(console.warn); back(); navigator.hid.addEventListener('connect', back); } }

/* ---------- From a picture on the start page to the board, and back ---------- */
/* The browser moves one into the other where it can (see @view-transition in style.css); it only has to know which picture. */
const card = to => { const base = document.body.dataset.base, path = to ? new URL(to).pathname : '', id = path.startsWith(base) ? /^([^/]+)\/$/.exec(path.slice(base.length))?.[1] : null, c = id && document.querySelector(`[data-model="${CSS.escape(id)}"]:not([hidden]) :is(svg,img)`), r = c?.getBoundingClientRect(); return r && r.bottom > 0 && r.top < innerHeight ? c : null; };
const plain = () => document.querySelectorAll('#models-list [style*=view-transition]').forEach(c => { c.style.viewTransitionName = ''; });
let last = null;         // a page brought back as it was left may still carry the name from its way out
const pair = (e, to) => { plain(); const v = last = e.viewTransition, c = v && $('models-list') && card(to); if (!c) return; c.style.viewTransitionName = 'board'; v.finished.catch(() => {}).then(() => { if (last === v) plain(); }); };
addEventListener('pageswap', e => pair(e, e.activation?.entry?.url));
addEventListener('pagereveal', e => pair(e, window.navigation?.activation?.from?.url || tab('kb:at')));
if (KB_ID) tab('kb:at', location.href);   // Safari does not say where it came from
