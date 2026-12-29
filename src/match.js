// Which model a connected device is. The name decides first: several boards share one receiver chip and its ids.
// 05AC is Apple's id. Many Chinese boards and some Keychrons borrow it (05AC:024F), so it says nothing about the model.
const BORROWED = new Set([0x05ac]);
// Chip makers whose ids turn up in anybody's keyboard and receiver.
const CHIPS = new Set([0x258a, 0x3554, 0x0c45]);
const text = s => String(s || '').toLowerCase().replace(/[\s_·-]+/g, '');
export function match(d, models) {
  const name = text(d.productName);
  // A name two generations share: ask, do not guess. One without a number ("USB Gaming Keyboard") could be anybody's: only when nothing else helps.
  const maybe = models.filter(m => m.maybe.some(n => text(n) === name.replace(/bt\d*$/, ''))).map(m => m.id);
  if (maybe.length && /\d/.test(name)) return { id:null, ids:maybe };
  if (name.length > 2) {
    // Short names ("M601") must stand on their own, not inside another one ("KM601").
    const alone = w => w.length > 5 || new RegExp('(^|[^a-z0-9])' + [...w].map(c => c.replace(/[^\p{L}\p{N}]/u, '\\$&')).join('[\\s_·-]*')).test(d.productName.toLowerCase());
    const hits = models.flatMap(m => [...m.words, ...m.names].map(w => [text(w), m.id])).filter(([w]) => w.length > 3 && name.includes(w) && alone(w)).sort((a, b) => b[0].length - a[0].length);
    if (hits.length) {
      const best = [...new Set(hits.filter(h => h[0].length === hits[0][0].length).map(h => h[1]))];
      // "F87 Pro" must not be taken for "F87": what follows the match has to be a separator word we know.
      const rest = name.slice(name.indexOf(hits[0][0]) + hits[0][0].length);
      if (best.length === 1 && /^(bt\d*|ble|2\.?4g(hz)?|usb|dongle|receiver|keyboard|wireless|[35]\.[0-4])*$/.test(rest)) return { id:best[0], ids:best };
      // "_1" is a Bluetooth slot; " 2" may be one or a newer version.
      if (best.length === 1 && /^\d$/.test(rest) && /[_-]\d$/.test(d.productName)) return { id:best[0], ids:best };
      if (/^\d$/.test(rest)) return { id:null, ids:best };   // "65" is another model, "2" may be a slot
      // The words around the name differ, but this very USB id is on file for it.
      if (best.length === 1 && !BORROWED.has(d.vendorId) && models.filter(m => m.usb.some(u => u.vid === d.vendorId && u.pid && u.pid === d.productId && !u.shared)).map(m => m.id).join() === best[0]) return { id:best[0], ids:best };
      return { id:null, ids:best, near:true };
    }
  }
  if (BORROWED.has(d.vendorId)) return { id:null, ids:maybe };
  const usb = models.filter(m => m.usb.some(u => u.vid === d.vendorId && u.pid === d.productId && !u.shared));
  if (usb.length === 1) return { id:usb[0].id, ids:[usb[0].id] };
  if (usb.length) return { id:null, ids:usb.map(m => m.id) };
  // Boards of one maker with the very same numbers: ask which one it is.
  const twins = CHIPS.has(d.vendorId) ? [] : models.filter(m => m.usb.some(u => u.vid === d.vendorId && u.pid && u.pid === d.productId)).map(m => m.id);
  if (twins.length > 1 && new Set(twins.map(id => id.split('-')[0])).size === 1) return { id:null, ids:twins };
  const brand = models.filter(m => m.usb.some(u => u.vid === d.vendorId && u.brand)).map(m => m.id);
  return { id:null, ids:brand.length ? brand : maybe };
}
