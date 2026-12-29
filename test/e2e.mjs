// Drives the built site in headless Chromium: every way a keyboard can be identified, the app view, and the layout on each screen.
import { mkdirSync } from 'node:fs';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
// PART=1/3 runs every third job, so parts can run side by side.
const [PART, PARTS] = (process.env.PART || '1/1').split('/').map(Number);
// The models are checked in groups, so that no single job holds a part up.
const EXTRA = (process.env.EXTRA || '').split(',').filter(Boolean), GROUPS = Array.from({ length:Math.max(1, Math.ceil(EXTRA.length / 14)) }, (_, i) => EXTRA.slice(i * 14, i * 14 + 14));
const PORT = +(process.env.BASE_PORT || 4180) + PART - 1, U = `http://localhost:${PORT}`, SHOTS = process.env.SHOTS || '/tmp/kbs-shots'; mkdirSync(SHOTS, { recursive:true });
const mock=(o)=>`(()=>{const o=${JSON.stringify(o)};const R=6,C=15,z=()=>Array.from({length:R},()=>Array(C).fill(0));
const B=[[41,...Array.from({length:12},(_,i)=>58+i),76,0],[53,30,31,32,33,34,35,36,37,38,39,45,46,42,74],[43,20,26,8,21,23,28,24,12,18,19,47,48,49,75],[57,4,22,7,9,10,11,13,14,15,51,52,0,40,78],[225,0,29,27,6,25,5,17,16,54,55,56,0,229,82],[224,227,226,0,0,0,44,0,0,230,'MO','X',80,81,79]];
const old=o.proto<=10, MO=n=>(old?0x5100:0x5220)|n, rgb=i=>(old?0x5CC2:0x7820)+i;
const L=[1,3].flatMap(n=>{const a=B.map(r=>r.map(k=>k==='MO'?MO(n):k==='X'?MO(n):k));const f=z().map(r=>r.map(()=>1));
[0xBE,0xBD,0xC1,0xC2,rgb(8),rgb(7),0xAC,0xAE,0xAB,0xA8,0xAA,0xA9].forEach((k,i)=>f[0][i+1]=k);f[2][0]=rgb(0);f[2][1]=rgb(1);f[2][2]=rgb(7);f[3][1]=rgb(2);f[3][2]=rgb(8);if(!old){f[1][1]=0x7793;f[1][2]=0x7794;f[4][7]=0x7013;f[4][2]=0x7E03;f[2][5]=0x0800|22|0x0200}return[a,f]});
window.sent=[];class D extends EventTarget{opened=false;vendorId=o.vid;productId=o.pid||1;productName=o.name;collections=o.via?[{usagePage:1,usage:6},{usagePage:0xFF60,usage:0x61}]:[{usagePage:1,usage:6}];
async open(){this.opened=true}async close(){this.opened=false}async sendReport(id,u){sent.push(u[0]);if(o.mute)return;const r=new Uint8Array(u);if(u[0]===1){r[1]=0;r[2]=o.proto}if(u[0]===17)r[1]=4;if(u[0]===4&&!(o.blank&&u[1])){const k=(L[u[1]]?.[u[2]]?.[u[3]])||0;r[4]=k>>8;r[5]=k&255}
setTimeout(()=>{const e=new Event('inputreport');e.data=new DataView(r.buffer);this.dispatchEvent(e)},1)}}
const d=new D();const h=new EventTarget();const two=o.second&&Object.assign(new D(),{productName:o.second,vendorId:2});h.getDevices=async()=>o.known?[d,...(two?[two]:[])]:[];h.requestDevice=async()=>o.hang?new Promise(r=>{window.shut=()=>r([])}):o.cancel?[]:[d];Object.defineProperty(navigator,'hid',{value:h,configurable:true})})()`;

const wait = ms => new Promise(r => setTimeout(r, ms));
const server = await serve(PORT), b = await launch(false);
const kill = setTimeout(() => { console.log('✗ timeout'); b.close(); process.exit(1); }, 100000);
let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log(ok ? '✓' : '✗', name, ok ? '' : more); };
const state = `JSON.stringify({path:location.pathname,view:!document.getElementById('view').hidden,h1:document.getElementById('ask')?.textContent,name:document.getElementById('name').textContent,cards:document.querySelectorAll('[data-model]:not([hidden])').length,rows:document.querySelectorAll('.row').length,all:!!document.getElementById('all')&&!document.getElementById('all').hidden,cmds:window.sent?[...new Set(sent)]:[]})`;
const find = async (o, path = '/zh/') => {
  const p = await b.page(); await p.size(1440, 900); await p.s('Page.addScriptToEvaluateOnNewDocument', { source:mock(o) }); await p.go(U + path);
  if (!o.known) await p.ev('document.getElementById("go").click()', true);
  // Found: the page moves on to the model. Under load the new one may not be there yet.
  const read = async () => { for (;;) { const s = JSON.parse(await p.ev(`document.readyState==='complete'?${state}:'null'`)); if (s) return s; await wait(50); } };
  let s; for (let i = 0; i < 120; i++) { await wait(100); s = await read(); if (!/^(正在|Reading|読み取り中|읽는 중)/.test(s.h1 || '') || s.view) break; } await wait(300); s = await read();
  const errs = p.errs.filter(x => !(o.mute && /timeout 1/.test(x) || o.blank && /empty/.test(x))); check('no page errors: ' + (o.label || o.name), !errs.length, errs.join()); return [p, s];
};
const jobs = [
  async () => { const [p, s] = await find({ vid:0x3434, name:'Keychron K2 Pro', via:1, proto:12 }); check('VIA 12: keymap read, only read commands', s.view && s.rows > 20 && s.cmds.every(c => [1, 4, 17].includes(c)), JSON.stringify(s)); await p.shot(`${SHOTS}/via.png`); },
  async () => { const [, s] = await find({ vid:0x3434, name:'Old Board', via:1, proto:10 }); check('VIA 10: old numbers read', s.view && s.rows === 17, JSON.stringify(s)); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.s('Page.addScriptToEvaluateOnNewDocument', { source:`addEventListener('error', e => sessionStorage.err = e.message)` }); await p.go(U + '/zh/'); await p.ev(`document.querySelector('.top a[hreflang=en]').click()`); await wait(900); check('Chinese to English and no error', await p.ev(`location.pathname === '/' && !sessionStorage.err`), await p.ev(`location.pathname + ' ' + sessionStorage.err`)); await p.ev(`document.querySelector('.top a[hreflang=zh-CN]').click()`); await wait(900); check('and back', await p.ev(`location.pathname === '/zh/' && !sessionStorage.err`), await p.ev(`sessionStorage.err`)); },
  async () => { const [, s] = await find({ vid:0x3434, name:'Keychron K2 Pro', via:1, proto:12, label:'en via' }, '/'); check('English VIA', s.view && s.rows > 20, JSON.stringify(s)); },
  ...[['ja', /どの機種|まだありません|判別できません/], ['ko', /어느 모델|아직 없는|알 수 없는/]].map(([l, own]) => async () => { for (const [vid, pid, name] of [[0x3854, 0x301, 'MG-Dongle'], [9999, 1, 'USB Keyboard']]) { const [, s] = await find({ vid, pid, name, label:l + ' ' + name }, `/${l}/`); check(`${l} ${name}: asks in its own words`, own.test(s.h1), s.h1); } const p = await b.page(); await p.go(U + `/${l}/cherry-mx-2-0s/`); check(l + ' editions', /有線|유선/.test(await p.ev(`document.getElementById('seg').textContent`)), await p.ev(`document.getElementById('seg').textContent`)); }),
  ...['ja', 'ko'].map(l => async () => { const [p, s] = await find({ vid:0x3434, name:'Keychron K2 Pro', via:1, proto:12, label:l + ' via' }, `/${l}/`); const said = await p.ev(`document.getElementById('groups').innerText`); check(l + ' VIA: in its own words' + (s.view ? '' : JSON.stringify(s)), s.view && s.rows > 20 && !/Volume|Next|Brighter/.test(said) && /明るく|밝게/.test(said), said.slice(0, 300)); }),
  async () => { const p = await b.page(); await p.size(390, 844, true); await p.go(U + '/melgeek-o2/'); await p.ev(`document.querySelector('.lang summary').click()`, true); await wait(100); check('phone: the languages fit', await p.ev(`(()=>{const r=document.querySelector('.lang div').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth})()`)); await p.shot(`${SHOTS}/lang.png`); await p.ev(`document.querySelector('.lang [data-lang=ja]').click()`, true); await wait(900); check('a language is remembered, on the same keyboard', await p.ev(`location.pathname === '/ja/melgeek-o2/' && document.cookie.includes('fnlang=ja')`), await p.ev('location.pathname + document.cookie')); },
  async () => { const [p, s] = await find({ vid:0x3434, name:'Mute Board', via:1, mute:1, proto:12 }); check('VIA silent: says so, offers the search', !s.view && /没有回应/.test(s.h1) && s.cards > 0, JSON.stringify(s)); await p.shot(`${SHOTS}/mute.png`); },
  async () => { const [p, s] = await find({ vid:9999, name:'USB Keyboard' }); check('unknown: search shown', !s.view && /没认出/.test(s.h1) && s.cards > 0, JSON.stringify(s)); await p.shot(`${SHOTS}/unknown.png`); },
  async () => { const [p, s] = await find({ vid:0x3854, pid:0x301, name:'MG-Dongle' }); check('MelGeek receiver: two boards to pick from', !s.view && s.cards === 2, JSON.stringify(s));
    await p.ev(`document.querySelector('[data-model="melgeek-o2"]').click()`); await wait(700); check('picked model is remembered', await p.ev(`location.pathname.endsWith('/melgeek-o2/')&&localStorage.getItem('kb:14420:769:MG-Dongle')==='"melgeek-o2"'`)); },
  async () => { const [p, s] = await find({ vid:0x3854, pid:0x301, name:'MelGeek O2 BT1', label:'by name' }); check('named over Bluetooth: straight to the model', s.path.endsWith('/melgeek-o2/') && s.rows > 20, JSON.stringify(s));
    const found = () => p.ev(`document.getElementById('board').classList.contains('found')`); check('recognised: the board lights up', await found());
    await p.ev(`document.querySelector('#tabs [data-src=macos]').click()`); check('recognised: gone with the next choice', !await found());
    await p.go('about:blank'); await p.go(U + '/zh/melgeek-o2/'); await wait(200); check('recognised: not again on a later visit', !await found());
    await p.s('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:'reduce' }] }); await p.ev(`document.getElementById('board').classList.add('found')`); check('reduced motion: nothing moves', await p.ev(`document.getAnimations().length`) === 0); },
  async () => { const [, s] = await find({ vid:1, name:'MCHOSE X75 V2' }); check('a newer version is not taken for the old one', !s.view && /还没有 MCHOSE X75 V2/.test(s.h1) && s.cards === 1, JSON.stringify(s)); },
  async () => { const [, s] = await find({ vid:1, name:'AULA-F87 Pro 5.0' }); check('a name two boards share is asked about', !s.view && /是哪|是这把吗|哪一/.test(s.h1) && s.cards === 2, JSON.stringify(s)); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.go(U + '/zh/');
    const left = () => p.ev(`[...document.querySelectorAll('[data-model]:not([hidden])')].map(m=>m.dataset.type+'/'+m.dataset.brand)`), tap = id => p.ev(`document.querySelector('#sift [data-id="${id}"]').click()`), all = (await left()).length;
    check('sift: the choice can be seen', await p.ev(`getComputedStyle(document.querySelector('#sift [aria-pressed=true]')).backgroundColor`) === 'rgb(74, 81, 87)');
    const brands = () => p.ev(`[...document.querySelectorAll('#brands [data-by]')].filter(b=>b.offsetParent).length`), few = await brands(); await p.ev(`document.getElementById('more').click()`);
    check('sift: more brands on request', few < 20 && await brands() > 40 && await p.ev(`document.activeElement.classList.contains('rest')&&!document.getElementById('more').offsetParent`), few);
    await tap('magnetic'); let l = await left(); check('sift: one type', l.length && l.length < all && l.every(x => x.startsWith('magnetic/')), l.join());
    await tap('MCHOSE'); l = await left(); check('sift: type and brand', l.length && l.every(x => x === 'magnetic/MCHOSE'), l.join());
    check('sift: a brand without that type is not offered', await p.ev(`document.querySelector('#sift [data-id="HHKB"]').hidden`));
    await tap('MCHOSE'); await tap('magnetic'); check('sift: a second tap takes it off', (await left()).length === all);
    await tap('AULA'); await p.ev(`document.querySelector('#sift [data-id=""]').click()`); check('sift: all', (await left()).length === all);
    await p.ev(`(()=>{const f=document.getElementById('find');f.value='f87';f.oninput()})()`); l = await left(); check('sift: with a search', l.length && l.length < all && await p.ev(`!document.getElementById('sift').hidden`), l.join());
    check('no page errors: sift', !p.errs.length, p.errs.join()); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.s('Page.addScriptToEvaluateOnNewDocument', { source:mock({ vid:1, name:'x', hang:1 }) }); await p.go(U + '/zh/');
    const shown = () => p.ev(`!document.getElementById('picks').hidden`); check('which one to pick: not before asking', !await shown());
    await p.ev('document.getElementById("go").click()', true); await wait(200); check('which one to pick: shown while the window is open, the key stays down', await shown() && await p.ev(`document.getElementById('start').classList.contains('picking')`)); await p.shot(`${SHOTS}/picks.png`);
    for (const w of [1440, 700, 390]) { await p.size(w, 860); check(`which one to pick: fits at ${w}`, await p.ev(`document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#picks *,.deck *')].every(n=>{const r=n.getBoundingClientRect(),o=n.closest('#picks,.deck').getBoundingClientRect();return !r.width||n.closest('svg')&&n.tagName!=='svg'||r.left>=o.left-1&&r.right<=o.right+1})`)); } await p.size(1440, 900);
    await p.ev('document.getElementById("go").click()', true); check('which one to pick: a second click does not disturb the first', await shown());
    await p.ev('shut()'); await wait(100); check('which one to pick: gone with the window, every device on offer', !await shown() && await p.ev(`!document.getElementById('all').hidden&&!document.querySelector('.picking')`));
    await p.ev('document.getElementById("swap").click()'); check('which one to pick: gone on starting over', !await shown()); },
  async () => { const [p, s] = await find({ vid:0x046d, name:'MX Vertical Advanced Ergonomic Mouse' }); check('a mouse: says so, asks again', !s.view && /不是键盘/.test(s.h1) && s.all && s.cards > 100 && await p.ev(`!document.getElementById('picks').hidden`), JSON.stringify(s)); },
  async () => { const [, s] = await find({ vid:0x05ac, name:'Apple Internal Keyboard / Trackpad' }); check('the built-in keyboard: says so', !s.view && /自带/.test(s.h1), JSON.stringify(s)); },
  async () => { const [, s] = await find({ vid:1, name:'x', cancel:1 }); check('cancelled: offers every device', s.all && !s.view, JSON.stringify(s)); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.go(U + '/zh/melgeek-o2/');
    const before = await p.ev('document.querySelectorAll(".row").length');
    await p.ev(`document.querySelector('[data-src=vscode]').click()`); await wait(150);
    const r = JSON.parse(await p.ev(`JSON.stringify({hash:location.hash,rows:document.querySelectorAll('.row').length,held:document.querySelectorAll('.key.hold').length,on:document.querySelectorAll('.key.on').length})`));
    check('app view', r.hash === '#vscode' && r.rows > 20 && r.held > 0 && r.on > 5, JSON.stringify(r)); await p.shot(`${SHOTS}/vscode.png`);
    await p.ev(`document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'ShiftLeft',key:'Shift',shiftKey:true,metaKey:true}))`); await wait(100); await p.shot(`${SHOTS}/vscode-shift.png`);
    check('holding real modifiers changes the board', await p.ev(`[...document.querySelectorAll('.key.hold')].some(k=>k.dataset.k==='ShiftLeft')`));
    await p.ev(`dispatchEvent(new Event('blur'))`); check('letting go restores it', !(await p.ev(`[...document.querySelectorAll('.key.hold')].some(k=>k.dataset.k==='ShiftLeft')`)));
    await p.ev(`document.querySelector('[data-src=kb]').click()`); await wait(100); check('back to the keyboard', await p.ev(`document.querySelectorAll('.row').length`) >= before - 13 && await p.ev('!location.hash'));
    await p.ev(`document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'KeyZ',key:'z'}))`); await wait(100); check('pressing Z names it', /开关/.test(await p.ev('document.getElementById("say").textContent'))); await p.shot(`${SHOTS}/press.png`);
    check('no page errors: model page', !p.errs.length, p.errs.join()); },
  async () => { const [, s] = await find({ vid:1, name:'Keychron K8 Pro', via:1, mute:1, proto:12, label:'mute but known' }); check('VIA silent but known by name: its own page', s.path.endsWith('/keychron-k8-pro/') && s.rows > 10, JSON.stringify(s)); },
  async () => { const p = await b.page(); await p.size(1440, 700); await p.go(U + '/zh/aula-f87/');
    const on = () => p.ev(`document.querySelectorAll('.key.on').length`), say = () => p.ev(`document.getElementById('say').textContent`), all = await on();
    await p.ev(`document.querySelector('#filter [data-g=light]').click()`); await wait(80);
    check('filter: only that group is lit and listed', await on() < all && await p.ev(`document.querySelectorAll('.g:not([hidden])').length`) === 1);
    await p.ev(`document.querySelector('#filter [data-g=""]').click()`); await wait(80); check('filter: all is back', await on() === all);
    const press = await p.ev(`(()=>{const e=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'ArrowDown',key:'ArrowDown'});document.body.dispatchEvent(e);return e.defaultPrevented})()`), kept = await say();
    check('looking up an arrow does not scroll the page', press && kept.length > 3, kept);
    await p.ev(`document.querySelector('.key.on[data-k=F5],.key.on').dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))`); await wait(50); const over = await say();
    await p.ev(`document.getElementById('board').dispatchEvent(new MouseEvent('mouseleave'))`); await wait(50); check('hovering does not lose the key you pressed', over !== kept && await say() === kept, JSON.stringify([kept, over, await say()]));
    check('keys that want Fn are told apart', await p.ev(`(()=>{const c=q=>getComputedStyle(document.querySelector(q)).color;return c('.key.on.fn.c0 .f')!==c('.key.on.c0:not(.fn) .f')})()`));
    check('no page errors: filter', !p.errs.length, p.errs.join()); },
  async () => { const p = await b.page(); await p.size(390, 844, true); await p.go(U + '/zh/melgeek-o2/#photoshop'); await wait(200);
    check('phone: the chosen tab is in sight', await p.ev(`(()=>{const r=document.querySelector('#tabs [aria-pressed=true]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})()`));
    const n = await p.ev(`document.querySelectorAll('.key.hold').length`); await p.ev(`document.querySelector('#filter [data-m=ShiftLeft]').click()`); await wait(80);
    check('phone: modifier buttons change the board', await p.ev(`document.querySelectorAll('.key.hold').length`) !== n);
    await p.ev(`document.querySelectorAll('.row')[25].scrollIntoView({block:'center'})`); await p.ev(`document.querySelectorAll('.row')[25].click()`); await wait(400);
    check('phone: the board stays in sight', await p.ev(`(()=>{const r=document.getElementById('board').getBoundingClientRect();return r.top>=-1&&r.bottom<innerHeight/2})()`)); await p.shot(`${SHOTS}/390-row.png`);
    check('no page errors: phone', !p.errs.length, p.errs.join()); },
  async () => { const [, s] = await find({ vid:0x3434, name:'Blank Board', via:1, blank:1, proto:12 }); check('VIA without Fn combos: search, not app shortcuts', !s.view && /没读到/.test(s.h1) && s.cards > 5, JSON.stringify(s)); },
  async () => { const [p, s] = await find({ vid:0x1234, name:'Other Maker', via:1, proto:12 }); check('VIA of another maker: layers are not called Mac and Windows', s.view && /布局 1/.test(await p.ev(`document.getElementById('seg').textContent`)), JSON.stringify(s)); },
  async () => { const [, s] = await find({ vid:1, name:'MCHOSE X75', known:1 }); check('a keyboard allowed before opens by itself', s.path.endsWith('/mchose-x75/'), JSON.stringify(s)); },
  async () => { const [, s] = await find({ vid:1, name:'MCHOSE X75', known:1, second:'AULA F75', label:'two known' }); check('two keyboards allowed before: asked which', !s.view && s.cards === 2 && /哪一把/.test(s.h1), JSON.stringify(s)); },
  async () => { const [p, s] = await find({ vid:1, name:'MCHOSE X75', known:1, label:'known, but came for an app' }, '/zh/#vscode'); check('a link to an app stays there', s.view && await p.ev(`location.hash === '#vscode'`), JSON.stringify(s)); },
  async () => { const [p, s] = await find({ vid:0x46A, pid:227, name:'Cherry Xtrfy MX 3.0s Wireless MX2A' }); const mode = () => p.ev(`document.querySelector('#seg [aria-pressed=true]').textContent`);
    check('Cherry 3.0S Wireless opens on the wireless edition', s.path.endsWith('/cherry-mx-3-0s/') && await mode() === '无线版', JSON.stringify(s) + await mode());
    await p.ev(`document.querySelector('[data-src=excel]').click()`); await p.ev(`document.querySelector('[data-src=kb]').click()`); check('and is still there after looking at an app', await mode() === '无线版'); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.go(U + '/zh/keychron-q1-max/'); await wait(200);
    const key = (type, code, key) => p.s('Input.dispatchKeyEvent', { type, code, key }), cls = code => p.ev(`document.querySelector('[data-k=${code}]').className`), down = async code => / down/.test(await cls(code));
    const click = async q => { const [x, y] = await p.ev(`(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('${q}').getBoundingClientRect())`); for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.s('Input.dispatchMouseEvent', { type, x, y, button:type === 'mouseMoved' ? 'none' : 'left', clickCount:1 }); await wait(60); };
    await p.ev(`window.w=document.querySelector('[data-k=KeyW]')`);
    await key('keyDown', 'KeyW', 'w'); check('a real key: down, and picked', await down('KeyW') && / hit/.test(await cls('KeyW')), await cls('KeyW'));
    await key('keyUp', 'KeyW', 'w'); check('a real key: up again, still picked', !await down('KeyW') && / hit/.test(await cls('KeyW')), await cls('KeyW'));
    await key('keyDown', 'KeyY', 'y'); check('a key without a shortcut goes down too', await down('KeyY')); await key('keyUp', 'KeyY', 'y');
    await click('#tabs [data-src=vscode]'); check('a clicked tab: no focus ring', await p.ev(`document.activeElement.dataset.src==='vscode'&&!document.activeElement.matches(':focus-visible')`));
    await wait(300); check('the line under a tab is as wide as its word', await p.ev(`(()=>{const b=document.querySelector('#tabs [aria-pressed=true]'),r=document.createRange();r.selectNodeContents(b);const c=getComputedStyle(b,'::after');return Math.abs(parseFloat(c.width)-parseFloat(c.borderLeftWidth)-parseFloat(c.borderRightWidth)-r.getBoundingClientRect().width)<1.5&&c.boxSizing==='border-box'&&c.backgroundClip==='padding-box'})()`));
    const ring = () => p.ev(`(c=>c.outlineStyle!=='none'&&!/, 0\\)$/.test(c.outlineColor))(getComputedStyle(document.activeElement))`);
    await key('keyDown', 'KeyW', 'w'); await key('keyUp', 'KeyW', 'w'); check('a key pressed after the click: still no ring', await p.ev(`document.activeElement.matches('[data-src=vscode]:focus-visible')`) && !await ring());
    await p.s('Input.dispatchKeyEvent', { type:'keyDown', code:'Tab', key:'Tab', windowsVirtualKeyCode:9 }); await key('keyUp', 'Tab', 'Tab'); check('Tab moves on, with a ring', await p.ev(`document.activeElement.matches('button:not([data-src=vscode])')`) && await ring());
    check('the ring keeps off the word', await p.ev(`(()=>{const b=document.activeElement,c=getComputedStyle(b),r=document.createRange();r.selectNodeContents(b);const t=r.getBoundingClientRect(),o=b.getBoundingClientRect(),in_=-parseFloat(c.outlineOffset);return t.left-o.left-in_>=3&&o.right-t.right-in_>=3})()`));
    await click('#tabs [data-src=wechat]'); await click('#seg [data-os=win]'); await key('keyDown', 'ControlLeft', 'Control'); await p.s('Input.dispatchKeyEvent', { type:'keyDown', code:'MetaLeft', key:'Meta', modifiers:6 });
    check('Ctrl+Win, with no other key: its row lights up', await p.ev(`document.querySelectorAll('#groups .hit').length`) === 1); await key('keyUp', 'MetaLeft', 'Meta'); await key('keyUp', 'ControlLeft', 'Control'); await click('#tabs [data-src=vscode]');
    await click('#filter [data-m=ShiftLeft]'); check('a clicked modifier: held, no focus ring', /hold/.test(await cls('ShiftLeft')) && await p.ev(`!document.activeElement.matches(':focus-visible')`));
    check('the caps stay the same ones', await p.ev(`w===document.querySelector('[data-k=KeyW]')`));
    await key('keyDown', 'MetaLeft', 'Meta'); await key('keyDown', 'KeyB', 'b'); await key('keyUp', 'MetaLeft', 'Meta'); check('Cmd let go: nothing is left down', await p.ev(`!document.querySelector('.key.down')`));
    await click('#tabs [data-src=kb]'); const [x, y] = await p.ev(`(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('[data-k=KeyE]').getBoundingClientRect())`); await p.s('Input.dispatchMouseEvent', { type:'mouseMoved', x, y }); await wait(200);
    const cap = () => p.ev(`getComputedStyle(document.querySelector('[data-k=KeyE]')).getPropertyValue('--cap')`), over = await cap(); await p.s('Input.dispatchMouseEvent', { type:'mousePressed', x, y, button:'left', clickCount:1 }); await wait(120); check('under the mouse: down', await p.ev(`new DOMMatrix(getComputedStyle(document.querySelector('[data-k=KeyE] i')).transform).f>1`)); await p.s('Input.dispatchMouseEvent', { type:'mouseReleased', x, y, button:'left', clickCount:1 }); await wait(300); check('and up again', !await down('KeyE')); const picked = await cap(); check('passing over keeps the colour, a click changes it', over !== picked && await p.ev(`!document.getElementById('view').classList.contains('soft')`), over + picked);
    await p.size(820, 1180); await wait(100); check('tablet: the answer is on one line', await p.ev(`document.querySelector('#say .one').offsetHeight<40&&document.getElementById('name').offsetHeight<60`));
    check('no page errors: keys', !p.errs.length, p.errs.join()); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.go(U + '/zh/aula-f87/'); const hidden = () => p.ev(`!!document.querySelector('.row.hit')?.closest('[hidden]')`);
    await p.ev(`document.querySelector('#filter [data-g=light]').click()`); await p.ev(`document.querySelector('.key[data-k=KeyZ]').click()`); await wait(50);
    check('a key of another group: its row is shown', await p.ev(`!!document.querySelector('.row.hit')`) && !(await hidden()));
    await p.go(U + '/zh/hhkb-hybrid/'); check('HHKB starts in its factory mode', await p.ev(`document.querySelector('#seg [aria-pressed=true]').textContent`) === 'HHK' && await p.ev(`document.querySelectorAll('#seg button').length`) === 3);
    check('HHKB: Stop is only in that mode', await p.ev(`/Stop/.test(document.getElementById('groups').textContent)`) && await p.ev(`(document.querySelector('[data-os=win]').click(),!/Stop/.test(document.getElementById('groups').textContent))`)); },
  async () => { const p = await b.page(); await p.size(1440, 900); await p.go(U + '/zh/melgeek-o2/#vscode'); await wait(100);
    const holds = () => p.ev(`[...document.querySelectorAll('#filter [aria-pressed=true]')].map(b=>b.dataset.m).join()`), key = (type, code, more = '') => p.ev(`document.activeElement.dispatchEvent(new KeyboardEvent('${type}',{bubbles:true,cancelable:true,code:'${code}',key:'x'${more}}))`);
    const first = await holds(); await p.ev(`document.querySelector('#filter [data-m=${first}]').focus()`);
    await key('keydown', 'ShiftLeft', ',shiftKey:true'); check('real Shift is shown, the focus stays', await holds() === 'ShiftLeft' && await p.ev(`document.activeElement.dataset.m`) === first, await holds());
    await p.ev(`document.querySelectorAll('.row')[1].dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))`); const over = await holds(); await p.ev(`document.getElementById('groups').dispatchEvent(new MouseEvent('mouseleave'))`);
    check('hovering while Shift is down gives Shift back', over === first && await holds() === 'ShiftLeft', JSON.stringify([over, await holds()]));
    await key('keydown', 'Tab', ',shiftKey:true'); check('Shift+Tab only moves the focus', !(await p.ev(`document.querySelectorAll('.hit').length`)));
    await p.ev(`dispatchEvent(new Event('blur'))`); check('leaving the window lets go', await holds() === first, await holds()); check('no page errors: modifiers', !p.errs.length, p.errs.join()); },
  async () => { const [, s] = await find({ vid:0x3434, name:'Mute Board', via:1, mute:1, known:1, proto:12, label:'silent, by itself' }); await wait(1500); check('a silent VIA board does not take over the start page', !s.view && /看看你的键盘/.test(s.h1) && s.cards > 5, JSON.stringify(s)); },
  // Every shortcut of every app, on the narrowest keycaps there are: picking a row draws the layer it belongs to.
  ...['1180x820', '1440x900'].flatMap(size => ['/zh/', '/', '/zh/hhkb-hybrid/', '/keychron-k8-pro/'].map(path => async () => {
    const p = await b.page(); await p.size(...size.split('x').map(Number)); await p.go(`${U}${path}#photoshop`); await wait(200);
    const cut = JSON.parse(await p.ev(`(()=>{const out=new Set();const all=()=>document.querySelectorAll('.key .f').forEach(f=>{const r=f.getBoundingClientRect(),u=f.parentElement.getBoundingClientRect(),l=f.previousElementSibling.getBoundingClientRect();if(f.scrollWidth>f.clientWidth+1||r.bottom>u.bottom+1||r.top<l.bottom-2.5||l.top<u.top-1.5)out.add(f.textContent)});
      document.querySelectorAll('#tabs button').forEach((_,t)=>{document.querySelectorAll('#tabs button')[t].click();document.querySelectorAll('#seg button').forEach((_,o)=>{document.querySelectorAll('#seg button')[o].click();all();const seen=new Set();document.querySelectorAll('.row').forEach((_,i)=>{const r=document.querySelectorAll('.row')[i],m=[...r.querySelectorAll('kbd')].slice(0,-1).map(k=>k.textContent).join();if(!seen.has(m)){seen.add(m);r.click();all()}})})});return JSON.stringify([...out])})()`));
    check(`${size} ${path} every app layer fits its keys`, !cut.length, JSON.stringify(cut)); check(`no page errors: layers ${size}`, !p.errs.length, p.errs.join()); })),
  ...['390x844', '820x1180', '1180x820', '1440x900', '1512x982', '1920x1080'].flatMap(size => GROUPS.map((group, g) => async () => {
    const [w, h] = size.split('x').map(Number), p = await b.page(); await p.size(w, h, w < 900);
    for (const [n, path] of [...(g ? [] : [['hub', '/zh/'], ['o2', '/zh/melgeek-o2/'], ['app', '/zh/melgeek-o2/#photoshop'], ['en', '/melgeek-o2/'], ['ja', '/ja/'], ['ja-o2', '/ja/melgeek-o2/'], ['ko', '/ko/'], ['ko-o2', '/ko/melgeek-o2/'], ['ko-app', '/ko/melgeek-o2/#photoshop']]), ...group.map(id => [id, `/zh/${id}/`])]) {
      await p.go('about:blank'); await p.go(U + path); const x = JSON.parse(await p.ev(`JSON.stringify({over:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight,cut:(()=>{const bad=()=>[...document.querySelectorAll('.key .f')].filter(f=>f.offsetParent&&(f.scrollWidth>f.clientWidth+1||f.getBoundingClientRect().bottom>f.parentElement.getBoundingClientRect().bottom+1||f.getBoundingClientRect().top<f.previousElementSibling.getBoundingClientRect().bottom-2||f.previousElementSibling.getBoundingClientRect().top<f.parentElement.getBoundingClientRect().top-1)).map(f=>f.textContent),all=bad();for(const g of [...document.querySelectorAll('#filter [data-g]')].map(b=>b.dataset.g)){const press=()=>document.querySelector('#filter [data-g="'+g+'"]').click();press();all.push(...bad().map(t=>g+': '+t));press()}return all.slice(0,8)})(),spill:[...document.querySelectorAll('kbd')].filter(k=>k.offsetParent&&k.scrollWidth>k.clientWidth+1).map(k=>k.textContent).slice(0,6)})`));
      check(`${size} ${n} fits the width (height ${x.h})`, x.over <= 0, JSON.stringify(x)); check(`${size} ${n} no text cut`, !x.cut.length && !x.spill.length, JSON.stringify([x.cut, x.spill])); if (process.env.SHOTS) await p.shot(`${SHOTS}/${w}-${n}.png`);
    }
    check(`no page errors: ${size}`, !p.errs.length, p.errs.join()); })),
].filter((_, i) => (i + Math.floor(i / PARTS)) % PARTS === PART - 1);
// Four pages at a time over all parts: quick, without loading the Mac.
await Promise.all(Array.from({ length:Math.max(1, Math.ceil(4 / PARTS)) }).map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { check('job', false, e.stack); } } }));
clearTimeout(kill); await b.close(); server.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
