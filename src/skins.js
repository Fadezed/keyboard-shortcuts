// What each keyboard looks like: the colours of the best-known version of it, seen on photos of the real thing.
// caps: [keycap, print] by name. on: which keys wear which cap, later entries win. Words are sets (below) or key codes; the rest is "base".
const SETS = {
  big:/^(Tab|CapsLock|Backspace|Enter|Shift|Control|Alt|Meta|Fn$|ContextMenu)/, nav:/^(Insert|Delete|Home|End|PageUp|PageDown|PrintScreen|ScrollLock|Pause|LightKey|LaunchAssistant)$/,
  mid:/^F[5-8]$/, outer:/^F([1-4]|9|1[0-3])$/, arrows:/^Arrow/, esc:/^Escape$/, enter:/^Enter$/, space:/^Space$/, ops:/^(NumLock|Numpad(Divide|Multiply|Subtract|Add|Enter))$/, ok:/^NumpadEnter$/,
};
const W = '#ffffff', K = '#1b1e21';
const o2 = { shape:'low glass', case:['#d9dcdd', '#b9bec0'], plate:'#c9cdcf', caps:{ base:['#f2f1ed', '#25282a'], esc:['#dc562c', W], enter:['#1f4d84', W] }, on:{ esc:'esc', enter:'enter' }, accent:'#b8421c' };
const black = { plate:'#101112', caps:{ base:['#242628', '#dfe2e3'] }, on:{} };
export const SKINS = {
  'filco-convertible-3':{ ...black, shape:'tall brow', case:['#3b3d3f', '#242628'], accent:'#6fa3cf', parts:[['leds', 17.6, -.5, 2.6, .2]] },
  'filco-minila-r':{ shape:'tall brow', case:['#3d3f41', '#242628'], plate:'#1a1b1d', caps:{ base:['#c0c3c3', K], dark:['#65696c', W] }, on:{ dark:'big Delete' }, accent:'#4f97a3', parts:[['leds', 9.6, -.5, 4, .2]] },
  'cherry-mx-3-0s':{ ...black, shape:'tall metal', case:['#3a3d3f', '#1c1e1f'], accent:'#c3283a' },
  'cherry-mx-2-0s':{ ...black, shape:'tall brow', case:['#303234', '#1d1f20'], accent:'#c3283a' },
  'cherry-mx-8-2':{ shape:'tall slim', case:['#eceeef', '#bfc4c7'], plate:'#c5cacd', caps:{ base:['#f5f6f6', '#363c41'] }, on:{}, accent:'#b5222d' },
  'logitech-mx-keys':{ shape:'flat beam dish', case:['#5a5e61', '#43474a'], plate:'#4b4f52', caps:{ base:['#24272a', '#e9ebec'] }, on:{}, accent:'#e3b26a' },
  'logitech-k380':{ shape:'flat round', case:['#50575e', '#3d4349'], plate:'#444a50', caps:{ base:['#272b30', '#eceef0'], yellow:['#ecc81e', K] }, on:{ yellow:'F1 F2 F3' }, accent:'#ecc81e' },
  'keychron-k2':{ shape:'tall metal', case:['#74787b', '#45494c'], plate:'#17191b', caps:{ base:['#45484b', '#f2f3f3'], light:['#94989a', '#16181a'], esc:['#e2602b', W] }, on:{ light:'big nav mid', esc:'esc' }, accent:'#c84d1c' },
  'keychron-k8-pro':{ shape:'tall slim', case:['#3b3e41', '#1f2123'], plate:'#131415', caps:{ base:['#303336', '#eceeef'], slate:['#5d6d82', W], red:['#d9482f', W] }, on:{ slate:'big nav mid arrows', red:'esc enter' }, accent:'#c9442b' },
  'hhkb-hybrid':{ shape:'tall chin', case:['#e3dfd4', '#c6c1b4'], plate:'#77756e', caps:{ base:['#e9e5da', '#2c2b28'], grey:['#b3b6b5', '#232525'] }, on:{ grey:'big esc' }, accent:'#7a3b2a' },
  'aula-f87':{ shape:'tall', case:['#f3f4f2', '#d5d9d9'], plate:'#23272b', caps:{ base:['#f4f5f3', '#2a2f35'], dark:['#2d3239', '#f1f3f4'], blue:['#4d6b91', W] }, on:{ dark:'big nav mid', blue:'esc enter space arrows' }, accent:'#2f5688' },
  'aula-f75':{ shape:'tall', case:['#f5f6f6', '#d3dade'], plate:'#9fb0ba', caps:{ base:['#f5f7f7', '#2a3442'], sky:['#bcd6e4', '#22303f'], navy:['#27354f', W] }, on:{ sky:'big mid', navy:'esc enter space arrows nav' }, accent:'#27507f', parts:[['knob', 14.95, .02, .96, .96]] },
  'aula-f99':{ shape:'tall', case:['#f5f6f7', '#d0d7dc'], plate:'#a5b3bc', caps:{ base:['#f5f7f8', '#2a3442'], sky:['#b7d3e2', '#22303f'], navy:['#2b3348', W] }, on:{ sky:'big mid nav ops', navy:'esc enter space arrows ok' }, accent:'#2d6388' },
  'aula-f98':{ shape:'tall', case:['#f3f0e6', '#d5d1c4'], plate:'#8f949b', caps:{ base:['#f7f4ea', '#29364e'], blue:['#2f5597', W], yellow:['#e9c64e', K] }, on:{ blue:'big mid nav ops arrows', yellow:'esc enter ok' }, accent:'#dba92c' },
  'aula-s99-pro':{ shape:'tall', case:['#f0ebdf', '#d3cdbf'], plate:'#4a4c50', caps:{ base:['#2c3d5c', '#eef0f2'], cream:['#ece6d8', '#2b3240'], tan:['#b3a489', '#211d16'] }, on:{ cream:'big nav ops', tan:'esc mid arrows enter' }, accent:'#8a5f1f', parts:[['screen', 15.55, .12, 2.9, .76], ['knob', 19.02, .02, .96, .96]] },
  'aula-s98':{ shape:'tall', case:['#eef0f1', '#bcc4ca'], plate:'#93a1ab', caps:{ base:['#f5f7f8', '#2a3442'], sky:['#b3d2e4', '#22303f'], navy:['#2a3040', W] }, on:{ sky:'esc big mid nav NumpadAdd', navy:'enter space arrows ok' }, accent:'#2c5f8c', parts:[['screen', 16.45, .1, 1.7, .8], ['knob', 18.75, .02, .96, .96]] },
  'mchose-x75':{ shape:'tall ear', case:['#f3f4f5', '#c9d1da'], plate:'#7d8a9b', caps:{ base:['#a9c3e6', '#1f2f49'], grey:['#8d929a', '#121416'], white:['#f4f5f6', '#2b3340'] }, on:{ grey:'big outer nav', white:'esc enter space arrows' }, accent:'#3667a8', parts:[['roller', 16.72, .12, .3, .8]] },
  'mchose-ace68':{ ...black, shape:'tall slim', case:['#333639', '#191b1c'], accent:'#3fb9c9' },
  'melgeek-o2':o2, 'melgeek-o2-mac':o2,
  'rk-r75':{ shape:'tall', case:['#dbe6e0', '#acc0b7'], plate:'#8fa59b', caps:{ base:['#f3f4f0', '#2c3a34'], mint:['#c3dbd1', '#22332c'], green:['#587763', W] }, on:{ mint:'big nav mid', green:'esc enter space arrows' }, accent:'#33694a', parts:[['knob', 15.02, .02, .96, .96]] },
  'rk-r87':{ shape:'tall', case:['#f1f2f3', '#cfd3d6'], plate:'#6b7075', caps:{ base:['#f5f6f6', '#2b2f33'], dark:['#4a4f55', W], red:['#c33b33', W] }, on:{ dark:'big mid nav arrows', red:'esc enter' }, accent:'#b8332b' },
  'vgn-s99':{ shape:'tall', case:['#f3eee2', '#d5cebf'], plate:'#8c8a86', caps:{ base:['#f4f0e4', '#2b3442'], navy:['#2c3b54', W], sky:['#b8cbe3', '#1f2c40'] }, on:{ navy:'big mid nav ops', sky:'esc enter space arrows ok' }, accent:'#3f6fae' },
  'kzzi-k75':{ shape:'tall brow', case:['#f1ebdf', '#d4ccbc'], plate:'#8d8378', caps:{ base:['#f2ede1', '#3a2b2c'], plum:['#6b3d44', W], gold:['#e2b56c', '#2b1f10'] }, on:{ plum:'big mid nav arrows', gold:'esc enter space' }, accent:'#d39a3c', parts:[['screen', 9.9, -.66, 1.3, .44], ['roller', 15.62, .1, .3, .8]] },
  'wob-crush80':{ shape:'tall', case:['#f1ede4', '#d0cabd'], plate:'#a39d92', caps:{ base:['#f8f8f6', '#2d2826'], dark:['#3b3532', '#f4f1ee'], brown:['#6a4030', W] }, on:{ dark:'big mid nav arrows', brown:'esc enter' }, accent:'#8a4a2c' },
  'rog-falchion':{ ...black, shape:'tall slim edge', case:['#35373a', '#1a1b1d'], accent:'#d8362f' },
  'leobog-hi75':{ shape:'tall metal', case:['#e6e9eb', '#b7bdc1'], plate:'#63676b', caps:{ base:['#f5f6f5', '#2a2d30'], grey:['#575c61', W], amber:['#e5a03c', '#23180a'], green:['#2f9168', W] }, on:{ grey:'big mid nav', amber:'esc enter space', green:'arrows' }, accent:'#1f7a55', parts:[['knob', 15.27, .02, .96, .96]] },
  'langtu-gk65':{ shape:'tall slim', case:['#e9e2d3', '#c9c1af'], plate:'#a29b8c', caps:{ base:['#f3efe3', '#2f2c27'], grey:['#94938f', '#161615'], orange:['#e5692f', W] }, on:{ grey:'big Digit5 Digit6 Digit7 Digit8', orange:'Backquote' }, accent:'#bf4f1c', parts:[['panel', 15.08, .04, .84, 3.9]] },
  'langtu-lt84':{ shape:'tall', case:['#6590c0', '#40689a'], plate:'#2f4e75', caps:{ base:['#f4edda', '#2b3547'], blue:['#47729f', W] }, on:{ blue:'esc big mid nav space' }, accent:'#1c3a66', parts:[['screen', 15.35, .12, 1.65, .76], ['knob', 17.27, .02, .96, .96]] },
  'skn-qinglong':{ shape:'tall', case:['#30405f', '#1b263e'], plate:'#121a2b', caps:{ base:['#eee8d8', '#24304a'], navy:['#2a3854', '#f0ebdc'], red:['#a92a2c', W] }, on:{ navy:'big mid nav arrows ops LaunchApp2', red:'esc enter space' }, accent:'#a92a2c', parts:[['knob', 19.3, .02, .96, .96]] },
};
/* For apps alone, and for a keyboard we only know from its own memory. */
export const PLAIN = { shape:'tall', case:['#eef2f1', '#c8d1ce'], plate:'#8d9b97', caps:{ base:['#f8faf9', '#20302f'], soft:['#d5e0dc', '#1c2d2b'] }, on:{ soft:'esc big mid nav ops' }, accent:'#006e62' };

const rgb = h => h.slice(1).match(/../g).map(x => parseInt(x, 16));
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = lum(a) + .05, y = lum(b) + .05; return Math.max(x / y, y / x); };
/* Move a colour as little as needed for it to be read on (or carry) the other one. */
function until(color, other, target, min) { for (let i = 0; i <= 50; i++) { const c = mix(color, target, i / 50); if (contrast(c, other) >= min) return c; } return target; }
const dark = c => lum(c) < .18, away = c => dark(c) ? '#ffffff' : '#000000';
export function look(skin) {
  const accentPrint = contrast(skin.accent, W) >= 4 ? W : '#0f1113', accent = until(skin.accent, accentPrint, away(accentPrint), 4.6), [r, , b] = rgb(skin.accent), paper = r > b ? '#f4f5f5' : mix('#f6f7f7', skin.accent, .03);
  const names = Object.keys(skin.caps), caps = names.map(n => {
    const [c, print] = skin.caps[n], cap = until(c, print, away(print), 4.5);
    // Print of a key that does nothing: quieter, never too faint to read.
    let dim = print; for (let i = 1; i < 12 && contrast(mix(print, cap, i / 20), cap) >= 4.55; i++) dim = mix(print, cap, i / 20);
    return { cap, print, dim, fn:until(skin.accent, cap, away(cap), 4.95) };
  });
  return { accent, accentPrint, paper, link:until(skin.accent, mix(paper, skin.accent, .1), '#000000', 4.95), caps, names };
}
export const pageVars = skin => { const l = look(skin); return `--accent:${l.accent};--on-accent:${l.accentPrint};--link:${l.link};--paper:${l.paper}`; };
export const caseVars = skin => `--shell:${skin.case[0]};--edge:${skin.case[1]};--floor:${skin.plate};` + look(skin).caps.map((c, i) => `--c${i}:${c.cap};--p${i}:${c.print};--d${i}:${c.dim};--f${i}:${c.fn}`).join(';');
export function capOf(skin, code) {
  let at = 'base';
  for (const [name, words] of Object.entries(skin.on)) if (words.split(' ').some(w => SETS[w] ? SETS[w].test(code) : w === code)) at = name;
  return Object.keys(skin.caps).indexOf(at);
}
