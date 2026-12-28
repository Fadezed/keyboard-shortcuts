// What each device name is taken for. Needs a build.
import { readFileSync } from 'node:fs';
import { match } from '../src/match.js';
const M = JSON.parse(readFileSync('dist/zh/keyboard-shortcuts/index.html', 'utf8').match(/id="models">(.*?)<\/script>/s)[1]);
let bad = 0;
for (const [productName, want, vendorId = 1, productId = 1] of [['MCHOSE X75 5.0', 'mchose-x75'], ['MCHOSE X75 V2', null], ['MCHOSE X75 2', null], ['KM601', null], ['AULA-F87 Pro 5.0 BT1', null], ['MelGeek O2', 'melgeek-o2'], ['MelGeek O2 for Mac', 'melgeek-o2-mac'], ['MG-Dongle', null, 0x3854, 0x301], ['USB Keyboard', null], ['USB DEVICE', null], ['USB DEVICE', null, 0x0c45, 0x8009], ['Gaming Keyboard', null, 0x05ac, 0x024f], ['Gaming Keyboard', null, 0x258a, 0x010c], ['CX 2.4G Wireless Receiver', null, 0x3554, 0xfa09], ['BLE5.1 KB-1', null], ['AULA-F87 Pro 5.0', null], ['AULA-F75 5.0 KB', 'aula-f75'], ['AULA-F99 5.0', 'aula-f99'], ['AULA F99 Pro', null], ['ROG FALCHION', 'rog-falchion'], ['ROG FALCHION RX LOW PROFILE', null], ['Crush 80', 'wob-crush80'], ['USB Receiver', 'wob-crush80', 12815, 20616], ['AULA S99 Pro V2', null], ['AULA S99', null], ['Ace68 Turbo', null], ['F87 Pro', null], ['AULA F75', 'aula-f75'], ['K380 Multi-device Keyboard', 'logitech-k380'], ['MX Keys S', null], ['MX Keys for Mac', null], ['USB Receiver', null, 0x046d, 0xc52b], ['Keychron K2 Pro', null], ['Keychron K8 Pro', 'keychron-k8-pro'], ['Keychron K2', 'keychron-k2'], ['HHKB-Hybrid_1', 'hhkb-hybrid']]) {
  if (want && !M.some(m => m.id === want)) { console.log('–', productName, 'no such model yet'); continue; }
  const r = match({ productName, vendorId, productId }, M); if (r.id !== want) bad++;
  console.log(r.id === want ? '✓' : '✗', productName, JSON.stringify(r));
}
process.exit(bad ? 1 : 0);
