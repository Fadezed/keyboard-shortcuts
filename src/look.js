// Colours worked out from a look (see skins.js): what the page and the drawn board need of it.
const SETS = {
  big:/^(Tab|CapsLock|Backspace|Enter|Shift|Control|Alt|Meta|Fn$|ContextMenu)/, nav:/^(Insert|Delete|Home|End|PageUp|PageDown|PrintScreen|ScrollLock|Pause|LightKey|LaunchAssistant)$/,
  mid:/^F[5-8]$/, outer:/^F([1-4]|9|1[0-3])$/, arrows:/^Arrow/, esc:/^Escape$/, enter:/^Enter$/, space:/^Space$/, ops:/^(NumLock|Numpad(Divide|Multiply|Subtract|Add|Enter))$/, ok:/^NumpadEnter$/,
};
const W = '#ffffff';
/* For apps alone, and for a keyboard we only know from its own memory. */
export const PLAIN = { shape:'tall', case:['#eceff0', '#b9c0c4'], plate:'#2a2e32', caps:{ base:['#f5f6f5', '#262b2f'], dark:['#4a5157', W] }, on:{ dark:'esc big mid nav ops' }, accent:'#f5c62c' };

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
/* The case, a little apart from most of its caps: black on black is still a keyboard. */
export const bodyOf = skin => {
  const cap = look(skin).caps[0].cap, c = mix(skin.case[0], skin.case[1], .55), ways = ['#ffffff', '#000000'].map(t => until(c, cap, t, 1.32));
  if (lum(c) < lum(cap)) ways.reverse();
  return ways.find(w => contrast(w, cap) >= 1.32) || c;
};
export const caseVars = skin => `--body:${bodyOf(skin)};--shell:${skin.case[0]};--edge:${skin.case[1]};` + look(skin).caps.map((c, i) => `--c${i}:${c.cap};--p${i}:${c.print};--d${i}:${c.dim};--f${i}:${c.fn}`).join(';');
export function capOf(skin, code) {
  let at = 'base';
  for (const [name, words] of Object.entries(skin.on)) if (words.split(' ').some(w => SETS[w] ? SETS[w].test(code) : w === code)) at = name;
  return Object.keys(skin.caps).indexOf(at);
}
