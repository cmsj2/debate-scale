# 论战量级评定器 · debate-scale

根据汪峰在吧的论战规则制作的中文离线工具。可以输入原文中的破坏表现或能量，查看对应量级、换算依据和使用的模型。

**当前稳定版为 v2.6 第二批，量级表沿用第三版 R1。** [直接下载 v2.6 第二批](https://github.com/cmsj2/debate-scale/raw/10d14d694501d9322c618ae5faec7c85885eb40b/index.html)，或在[入口文件](index.html)中选择 Download raw file，保存为 HTML，用手机浏览器打开。下载后可在飞行模式使用，无需安装开发工具。

## 多元宇宙设定参考

例如输入「按原表定义，一击瞬间毁灭七个多元宇宙」，预期显示强多元宇宙。去掉「按原表定义」再评定，若未交代每组构成，应保留七个并提示待确认。设定参考不计入焦耳或功率。

[查看安卓离线验收清单](docs/android-v26.md) · [查看主分支](https://github.com/cmsj2/debate-scale/tree/main)

## 第一次使用

依次输入下表内容，每次点「开始评定」。展开「详细依据」可核对识别对象和单位。

| 输入 | 预期量级 |
| --- | --- |
| `100 J` | 普通人 |
| `2,000 J` | 标准爆砖 |
| `6e70 J` | 超宇宙结构 |

第 1–55 档按有限能量查表。第 56 档单体宇宙级仅作设定参考。模型估算请连同假设一起引用。

## 资料与维护

- [量级表与校勘说明](论战量级表-更正版.md)
- [能量计算说明](解释一些能量计算方面的问题.md)
- [天体破坏模型](关于科幻、奇幻作品天体问题.md)
- [版本与回归记录](CHANGELOG.md)

日常维护只改 `index.html`。中文文件名的 v2.5 副本保留历史下载路径。反馈问题请附页面版本、完整输入、期望与实际结果，以及是否连续评定。截图请遮挡个人信息。

## 本地验收

在仓库根目录使用 Node.js 22 或更新版本运行 `node tests/r1.mjs`，无需安装依赖。脚本直接比较 HTML 与更正版表格，验证阈值、相邻浮点值和内嵌数据。

可选的浏览器测试在装有 Playwright 的环境运行。首次准备可使用以下命令。

```sh
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install chromium
node tests/offline.cjs
```

也可通过环境变量 `CHROMIUM_PATH` 指定已有 Chromium。脚本用本地文件执行触控测试。发布前另做安卓真机验收。

多元宇宙专项使用同一份 HTML 检查单条、A/B 对照、阶段累计和旧结果清理。运行以下命令可指定测试宽度，另一个测试宽度为 360。

```sh
node tests/multi-browser.mjs index.html "$(node -p "require('playwright').chromium.executablePath()")" 320
```
