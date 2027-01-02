# 键盘数据格式：data/keyboards/<id>.json

一个型号一个文件，UTF-8 JSON。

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
  "variants": "容易混淆的版本，以及本文件对应哪一版",
  "combos": [
    {"k": ["ArrowUp"], "fn": true, "hold": 0, "g": "light", "t": "背光调亮", "tEn": "Backlight brighter",
     "modes": ["win","mac"], "danger": false, "src": [0], "sure": "manual"}
  ],
  "sources": [{"url": "https://…", "kind": "official-manual|official-page|scan|review|third-party", "note": "看到了什么", "gone": "2027-01-02"}],
  "conflicts": ["不同来源说法不一样的地方，两边都写"],
  "unknown": ["没查到的"]
}
```

- `type`：`mechanical` 机械｜`magnetic` 磁轴｜`membrane` 薄膜｜`scissor` 剪刀脚（筛选时归到薄膜）｜`capacitive` 静电容。同一品牌的 `brand`、`brandEn` 要写得一样，首页按它分组。
- `rows`：每行从左到右 `[键帽文字, 宽度(1u=1), KeyboardEvent.code]`；空隙写 `["", 宽度]`（没有 code）。方向键区、旋钮不进 rows 里编造；Fn 键的 code 写 `Fn`。
- `k`：Fn 之外要按的键，用 KeyboardEvent.code；几个键轮着用（如 1/2/3）就写多个，并加 `"each": true`。同时按的多键不加 each。
- 键盘有第二个 Fn 键：它的 code 写 `Fn2`，走它的组合写 `"via": "Fn2"`，`k` 里不写它。同一个 Fn 再加一个键管一整排的，写 `"via": "Fn + Shift"` 加 `each`。
- `fn: false` 表示不用按 Fn。`hold` 是长按秒数，0 为单击，说明书只写“长按”没写秒数就写 true。同一款厂家给了两个时长的，写较长的那个，两种说法都满足。
- 空格右边 Alt 和 Win/Cmd 只有一个键时，页面自动写成 Mac 是 Cmd、Windows 是 Alt；Windows 下不是 Alt 的，加 `"rightWin": "ControlRight"`。键帽印两个词的照印的写，如 `opt|ctrl`，页面按系统只显示一个。
- `fixed: true`：换系统时 Alt 和 Win/Cmd 不对调位置的键盘（如 HHKB）。
- `g`：light 背光｜side 侧灯、灯条、氛围灯、logo 灯｜link 蓝牙、2.4G、配对、有线｜sys Win/Mac 切换、锁 Win、恢复出厂、电量、F 键模式｜screen 屏幕｜media 声音播放｜other 其他。
- `gone`：发现链接打不开的日期。来源保留，页面不再链过去，用 `node test/links.mjs` 查。页面上放的是第一条真正支撑了快捷键的官方来源，说明书排在网页前面，所以每条快捷键的出处要写对。
- `sure`：`manual` 官方说明书、官方页或品牌自己发布的固件源码写明，官方产品图上键帽印的图标也算；`two` 两个互相独立的第三方来源一致；`one` 只有一个第三方来源；说法冲突的不放进 combos，写进 conflicts。
- 恢复出厂、清除配对标 `danger: true`。
- `reset`：恢复出厂不是一组键能做到的才写（分几步、底部小孔、要用官方软件），`{"how": "…", "howEn": "…", "src": [0]}`，来源必须是官方。页面写在“系统”那一组里。
- `t` 用自己的话写成 12 字以内的大白话，不照抄来源原句。
