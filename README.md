<div align="center">
  <h1>fnkeys</h1>
  <p><b>Identifies the keyboard you have plugged in and shows its Fn shortcuts on a picture of it.</b></p>
  <p><a href="https://fnkeys.app/">Open it</a> · <a href="#add-a-keyboard">Add a keyboard</a> · <a href="README.zh-CN.md">中文</a></p>
  <a href="https://fnkeys.app/"><img src="assets/og-en.png" width="760" alt="A keyboard drawn on the page, with its backlight and Bluetooth shortcuts marked on the keys"></a>
</div>

Which keys change the backlight? How do you pair a second device? Click once and the page tells you, for the keyboard in front of you. 1586 models so far, plus the shortcuts of macOS, Windows, VS Code, Photoshop, Excel, WeChat, DingTalk and Feishu. In English, Chinese, Japanese and Korean, whichever your browser asks for.

## What it can identify

- Identifying needs Chrome, Edge or another browser with WebHID, on a computer. The browser asks you which device to share. In any other browser, search for the model.
- A model is recognised by its USB ids or its name. When that leaves any doubt (a name several keyboards share, a 2.4 GHz receiver that does not say what is behind it) the page does not guess: you search for the model.
- A keyboard that supports [VIA](https://www.caniusevia.com/) or [Vial](https://get.vial.today/), such as one you built yourself, is not limited to the list: its own key map is read and drawn as a 60%, 65%, 67-key, 75%, tenkeyless or full-size board.

## What it does with your keyboard

To recognise a keyboard it only reads (`src/hid.js`). When you click a light shortcut on the page, a VIA or Vial keyboard does it at once: on, off, effect, colour, brightness, speed (`src/lights.js`). That works for any VIA or Vial keyboard you identify whose firmware supports it, and on the pages of 120 models from Keychron, NuPhy, WOB and MonsGeek; every other page says it is for looking up only. The page never sends the save command; whether the old light comes back after a power cycle has not been tested on a real keyboard. No other setting can be written.

What it reads from your keyboard is not uploaded. When it opens the page of the model it found, the address of that page shows up in the visit logs, as any page does. The [privacy policy](https://fnkeys.app/privacy/) has the rest.

## Run it

```
git clone https://github.com/Fadezed/keyboard-shortcuts && cd keyboard-shortcuts
npm install
npm run dev
```

Node 22 or later. `npm run check` checks the data and needs no browser. `npm test` runs everything; it looks for Playwright's Chromium on a Mac, or set `CHROME` to a Chromium of your own.

## Add a keyboard

1. Write `data/keyboards/<id>.json`, in the shape of [`data/SCHEMA.md`](data/SCHEMA.md). Every shortcut names its source: the manual, the maker's page, or two reviews that agree. One with a single review behind it is marked "unconfirmed" on the page.
2. Give it a look in `src/skins.js`: the colours of the case and the keycaps, as on the real thing.
3. Add the id to `order` in `data/list.json`, and leave `index` as it is. `top` lists the popular ones the home page shows first.
4. Run `npm run check && npm run dev`, then open a pull request.

Not up to writing it? Open an issue with the model and a link to its manual.

I look after this in my spare time, so an answer may take a while or not come at all.

## Where things are

| | |
|---|---|
| `data/` | The keyboards and the apps |
| `src/render.js` | Draws the board and the lists, in the build and in the browser |
| `src/match.js` | Decides which model a device is |
| `src/search.js` | Decides which models a search finds |
| `src/hid.js` | Reads the key map of a VIA keyboard |
| `src/lights.js` | Changes the lights of a VIA or Vial keyboard when you click one of its light keys |
| `src/skins.js` | What each keyboard looks like |
| `src/look.js` | Colours worked out from a look |
| `src/mini.js` | The small pictures on the start page |
| `src/keys-en.js` | Key names on the pages that are not in Chinese |
| `data/i18n/` | Japanese and Korean, by the English phrase: `[in the list, on the keycap]`. The build stops at a phrase that is missing |
| `build.mjs` | Writes the site to `dist/` |

## License

[MIT](LICENSE). The font in `src/` is a subset of Manrope, under the [SIL Open Font License](src/manrope-OFL.txt). Product names belong to their makers, who have nothing to do with this project.
