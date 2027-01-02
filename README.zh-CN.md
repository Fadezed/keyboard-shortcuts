<div align="center">
  <h1>fnkeys 键盘快捷键</h1>
  <p><b>认出接在电脑上的键盘，把它的 Fn 组合键标在键盘图上。</b></p>
  <p><a href="https://fnkeys.app/zh/">打开网页</a> · <a href="#加一款键盘">加一款键盘</a> · <a href="README.md">English</a></p>
  <a href="https://fnkeys.app/zh/"><img src="assets/og-zh.png" width="760" alt="网页上画出的键盘，背光和蓝牙的快捷键标在键帽上"></a>
</div>

背光按哪个键调？怎么配对第二台设备？点一下，就能看到你手上这把键盘的答案。现在有 1586 款键盘，还能查 macOS、Windows、微信、钉钉、飞书、VS Code、Photoshop、Excel 的快捷键。有中文、英文、日语和韩语，跟着浏览器的语言走。

## 能认出哪些

- 识别要用电脑上的 Chrome、Edge 或其他支持 WebHID 的浏览器，浏览器会问你要共享哪个设备。别的浏览器可以直接搜型号。
- 型号靠 USB 编号或设备名认。拿不准的（几款键盘共用一个名字、2.4G 接收器不说接的是哪款）不猜，自己搜一下型号。
- 支持 [VIA](https://www.caniusevia.com/) 或 [Vial](https://get.vial.today/) 的键盘（比如自己组装的）不在列表里也行，会读出它自己的键位，按 60、65、67、75、87、104 键的排布画出来。

## 会对键盘做什么

识别时只读（见 `src/hid.js`）。在页面上点灯光快捷键，VIA 和 Vial 键盘会当场照做：开关、灯效、颜色、亮度、快慢（见 `src/lights.js`）。认出来的 VIA、Vial 键盘，固件支持的都行；Keychron、NuPhy、WOB、魔极客的 120 款在型号页上也能直接连。其他型号的页面会写明只能查看。网页不发保存命令；键盘断电再开，灯光会不会回到原来的样子，还没拿真键盘试过。别的设置一律写不进去。

从键盘读到的内容不会上传。打开认出的型号页时，和打开任何网页一样，访问记录里会有这个页面的地址。其他的写在[隐私政策](https://fnkeys.app/zh/privacy/)里。

## 在自己电脑上跑

```
git clone https://github.com/Fadezed/keyboard-shortcuts && cd keyboard-shortcuts
npm install
npm run dev
```

要 Node 22 或更新的版本。`npm run check` 只查数据，不用浏览器。`npm test` 全部检查一遍，默认用 Mac 上 Playwright 装的 Chromium，也可以用 `CHROME` 指定自己的。

## 加一款键盘

1. 写一份 `data/keyboards/<id>.json`，格式见 [`data/SCHEMA.zh-CN.md`](data/SCHEMA.zh-CN.md)。每个快捷键都要写出处：说明书、官方页面，或者两篇说法一致的评测。只有一篇评测的，页面上会标“待核实”。
2. 在 `src/skins.js` 里写它的样子：外壳和键帽的颜色，照实物来。
3. 把 id 加进 `data/list.json` 的 `order`，`index` 不用动。`top` 是首页先显示的热门款。
4. 跑 `npm run check && npm run dev`，看过没问题就提 PR。

不会写也没关系，开个 issue，写上型号和说明书的链接。

这是业余时间维护的，回复可能很慢，也不保证每条都回。

## 代码在哪

| | |
|---|---|
| `data/` | 键盘和软件的数据 |
| `src/render.js` | 画键盘和列表，构建时和网页里都用它 |
| `src/match.js` | 判断设备是哪个型号 |
| `src/search.js` | 判断搜到哪些型号 |
| `src/hid.js` | 读 VIA 键盘的键位 |
| `src/lights.js` | 点灯光键时改 VIA、Vial 键盘的灯 |
| `src/skins.js` | 每款键盘的样子 |
| `src/look.js` | 由样子算出页面用的颜色 |
| `src/mini.js` | 首页的键盘小图 |
| `src/keys-en.js` | 中文以外各页的键名 |
| `data/i18n/` | 日语和韩语，按英文短语对应：`[列表里的说法, 键帽上的短词]`。缺一条就停止构建 |
| `build.mjs` | 把网站生成到 `dist/` |

## 许可证

[MIT](LICENSE)。`src/` 里的字体是 Manrope 的子集，用 [SIL 开源字体许可证](src/manrope-OFL.txt)。产品名归各自的厂商所有，他们和这个项目没有关系。
