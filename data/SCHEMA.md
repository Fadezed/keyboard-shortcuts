# The shape of data/keyboards/<id>.json

One UTF-8 JSON file per model. `t` is the Chinese text and `tEn` the English one; both are needed. If you cannot write the Chinese, put the English in both and say so in the pull request. Notes may be in either language. A new English phrase also needs Japanese and Korean in `data/i18n/`; if you do not write them, say so and they will be added.

```json
{
  "id": "aula-f75",
  "brand": "狼蛛", "brandEn": "AULA",
  "name": "狼蛛 F75", "nameEn": "AULA F75",
  "aliases": ["Aula F75", "EPOMAKER x AULA F75"],
  "type": "mechanical", "layout": "75", "keys": 80, "knob": true,
  "rows": [[["Esc",1,"Escape"],["",0.5],["F1",1,"F1"]]],
  "usb": [{"vid": null, "pid": null, "productName": null, "via": "usb|bt|2.4g", "source": "url"}],
  "modes": [{"id": "win", "label": "Windows"}, {"id": "mac", "label": "Mac"}],
  "variants": "versions that are easy to mix up, and which one this file is",
  "combos": [
    {"k": ["ArrowUp"], "fn": true, "hold": 0, "g": "light", "t": "背光调亮", "tEn": "Backlight brighter",
     "modes": ["win","mac"], "danger": false, "src": [0], "sure": "manual"}
  ],
  "sources": [{"url": "https://…", "kind": "official-manual|official-page|scan|review|third-party", "note": "what it shows", "gone": "2027-01-02"}],
  "conflicts": ["where sources disagree: write down both"],
  "unknown": ["what could not be found"]
}
```

- `type`: `mechanical`, `magnetic`, `membrane`, `scissor` (listed with membrane) or `capacitive`. Spell `brand` and `brandEn` the same in every file of a brand: the front page groups by them.
- `rows`: each row from left to right, `[print on the keycap, width (1u = 1), KeyboardEvent.code]`. A gap is `["", width]`, without a code. Leave out what the board does not have; knobs do not go in the rows, unless pressing the knob does something the source lists: then it is a key with the code `Knob`. The code of the Fn key is `Fn`.
- `k`: the keys to press besides Fn, as KeyboardEvent.code. For keys used one at a time (such as 1/2/3) list them all and add `"each": true`. Keys pressed together have no `each`.
- A board with a second Fn key: give that key the code `Fn2` and its combos `"via": "Fn2"`; leave it out of `k`.
- `fn: false`: pressed without Fn. `hold` is how many seconds to hold, 0 for a press; `true` when the manual only says "hold". Where the maker gives two times for the same keyboard, the longer one: it does for both.
- When there is one key for Alt and Win/Cmd right of the space bar, the page writes it as Cmd on a Mac and Alt on Windows. If it is something else on Windows, add `"rightWin": "ControlRight"`. Write a cap that carries two words as printed, such as `opt|ctrl`; the page shows one of them, by system.
- `fixed: true`: a board whose Alt and Win/Cmd do not change places with the system (such as the HHKB).
- `g`: light (backlight) | side (side lights, light bars, logo) | link (Bluetooth, 2.4 GHz, pairing, wired) | sys (Win/Mac switch, Win lock, factory reset, battery, F-row mode) | screen | media | other.
- `lights`: only on a keyboard whose lights a page can change over VIA: a link to the maker's definition or firmware that lists the QMK light controls. `src/tidy.js` turns the words of its light keys into what is sent.
- `gone`: the day a link was found dead. The source stays, the page no longer links to it. `node test/links.mjs` finds them. The link on the page is the first official source a shortcut was taken from, a manual before a page, so give every shortcut its real source.
- `sure`: `manual` the official manual or page says so, a symbol on the keycap in the maker's own picture included; `two` two independent third parties agree; `one` a single third party. What sources disagree on goes in `conflicts`, not in `combos`.
- Factory reset and clearing a pairing get `danger: true`.
- `reset`: only where the factory reset is more than one combination of keys (steps, a hole underneath, the maker's app): `{"how": "…", "howEn": "…", "src": [0]}`, from an official source. The page writes it out under "System".
- `t` and `tEn` are short and in your own words, not copied from the source.
- `s` and `sEn`: shorter words for the keycap, only when `t` or `tEn` does not fit on it. `n`: what the list shows for the keys, only when their names one by one are too long.
