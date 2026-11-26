# 宋城营造

这是宋风像素城市经营游戏的竖屏网页原型，包含**城市营造**和**二十四节气叠楼挑战**。当前版本可离线试玩，两个模式各自保存进度。微信小程序是后续移植目标。

## 试玩与修改

1. 克隆仓库或下载源码后，用浏览器打开 [`dist/index.html`](dist/index.html)。手机浏览器试玩时，可将静态站点目录设为 `dist/`。
2. 交给 Codex 时，直接打开仓库所在的本地文件夹。先读 [`AGENTS.md`](AGENTS.md)、[玩法和数值](docs/game-rules.md)及[界面和技术](docs/visual-and-technical.md)。
3. 改动源文件或素材后，在仓库根目录运行 `node build.cjs`。构建只用 Node.js 内置模块，输出包含脚本、图片和字体的单个 HTML 文件。用生成的 `dist/index.html` 核对效果。

## 从哪里接手

| 要改的内容 | 入口 |
| --- | --- |
| 首页、竖屏界面、弹窗、成就、城市施工交互 | [`index.html`](index.html)、[`prototype.css`](prototype.css)、[`app.js`](app.js) |
| 造价、人口、收益、营业、扩地、施工评分与升级 | [`city-engine.js`](city-engine.js) |
| 五片城区、地皮、道路、桥位、码头和地图绘制 | [`assets/song-town-progressive-plan.js`](assets/song-town-progressive-plan.js)、[`city-map.js`](city-map.js) |
| 节气天气、挑战吊绳、换块、叠放和每日次数 | [`challenge.js`](challenge.js)、[`challenge.css`](challenge.css)、[`pendulum.js`](pendulum.js) |
| 施工格的位置、顺序和住宅新增楼层 | [`assets/song-town-construction-blueprints.json`](assets/song-town-construction-blueprints.json) |
| 两份 Word 原稿、七张原始图纸、美术参考和界面截图 | [`references/`](references/README.md) |

## 当前基线和复测

- 城市采用五区四桥，先搭桥，再满足收益资格和资金要求购地。锁区整株植物灰显，开区复色。施工使用 21 套独立方格图纸，完工后在地图上使用成品图。
- 两种施工都用摆动吊索。城市标准周期 3.4 秒、落距 7 格，挑战落距 10 格、摆速随层数增加。挑战的吊绳和挂钩在换块时连续摆动。
- 挑战每日 **300 次是临时试玩设置**，测试完成后恢复到 **5 次**。造价、收益和通关节奏还要实测。
- 改完至少走一遍首页进入两种模式、首栋免费开工与完工、扩地前后、挑战落块与换块、暂停恢复以及刷新后读档。建议覆盖 320 和 390 像素宽的竖屏。

城市、成就与挑战进度保存在当前浏览器和站点的本地存储。克隆仓库会获得游戏及资料，可以在新设备开始自己的存档。两人并行修改时，各用自己的分支，合并后重新构建试玩文件。
