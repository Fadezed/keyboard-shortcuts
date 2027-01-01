// Which model a connected device is, or null: when in doubt the user searches, the site does not guess. The name decides first: several boards share one receiver chip and its ids.
// 05AC is Apple's id. Many Chinese boards and some Keychrons borrow it (05AC:024F), so it says nothing about the model.
const BORROWED = new Set([0x05ac]);
export const text = s => String(s || '').toLowerCase().replace(/[\s_·-]+/g, '');
export function match(d, models) {
  const name = text(d.productName), none = { id:null };
  // A name two generations share.
  if (models.some(m => m.maybe.some(n => text(n) === name.replace(/bt\d*$/, '')))) return none;
  if (name.length > 2) {
    // Short names ("M601") must stand on their own, not inside another one ("KM601").
    const alone = w => w.length > 5 || new RegExp('(^|[^a-z0-9])' + [...w].map(c => c.replace(/[^\p{L}\p{N}]/u, '\\$&')).join('[\\s_·-]*')).test(d.productName.toLowerCase());
    const hits = models.flatMap(m => [...m.words, ...m.names].map(w => [text(w), m.id])).filter(([w]) => w.length > 3 && name.includes(w) && alone(w)).sort((a, b) => b[0].length - a[0].length);
    if (hits.length) {
      const best = [...new Set(hits.filter(h => h[0].length === hits[0][0].length).map(h => h[1]))];
      if (best.length > 1) return none;
      // "F87 Pro" must not be taken for "F87": what follows the match has to be a separator word we know.
      const rest = name.slice(name.indexOf(hits[0][0]) + hits[0][0].length);
      if (/^(bt\d*|ble|2\.?4g(hz)?|usb|dongle|receiver|keyboard|wireless|[35]\.[0-4])*$/.test(rest)) return { id:best[0] };
      // "_1" is a Bluetooth slot; " 2" may be one or a newer version.
      if (/^\d$/.test(rest)) return /[_-]\d$/.test(d.productName) ? { id:best[0] } : none;
      // The words around the name differ, but this very USB id is on file for it.
      return !BORROWED.has(d.vendorId) && models.filter(m => m.usb.some(u => u.vid === d.vendorId && u.pid === d.productId && !u.shared)).map(m => m.id).join() === best[0] ? { id:best[0] } : none;
    }
  }
  if (BORROWED.has(d.vendorId)) return none;
  const usb = models.filter(m => m.usb.some(u => u.vid === d.vendorId && u.pid === d.productId && !u.shared));
  return usb.length === 1 ? { id:usb[0].id } : none;
}
