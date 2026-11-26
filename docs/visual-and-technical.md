# 宋城营造界面与技术交接

## 手机界面与字体

以竖屏设计稿核对首页、城市营造、住宅／商业／设施目录、建筑搭建、挑战准备／进行／暂停、扩地条件及成就。这 13 个画面在 [手机端](https://chatgpt.com/space/page_0de8e15c18908191ae1f8ec0f388a209)。总入口是 [页面设计](https://chatgpt.com/space/page_59db4755470481919dbf6ed62809b511)。

画面采用宋风像素、暖色纸底、木刻边框、墨褐字与绿色主按钮。城市 HUD 在同一区域显示资金、常住人口和每分钟金币增长。空地保留清楚的方格，点击格子进入选址后按城市施工流程开始搭建。

- `index.html` 定义整页结构，`prototype.css` 定义全局字体、窗口与城市 UI，`challenge.css` 管挑战内的界面与题字。首页现用 `assets/home-river-gate.webp`，资金、人口和增长图标是 `assets/hud-*.webp`。
- 正文、数字和小字号说明用清晰的楷体，代码中的字体是 `Song Town Reading`，资源为 `song-town-wenkai.woff2`。标题、主要按钮和挑战节气名沿用 `Song Town Calligraphy`，由 `song-town-calligraphy.woff2` 提供字形。主题字体可在 `prototype.css` 的 `--reading` 和 `--display` 调整。
- 挑战中，节气书法题字居右，诗句居左，中央留给吊索和叠楼。诗句优先用 `solar-running-script.woff2`；`solar-brush.woff2` 也由挑战加载供书法字样回退。更换或补字后保留 `assets` 中随字体分发的许可文件，并用真实小屏检查字重、换行和阅读性。

## 城景素材与搭建图纸

城市地图划分五片区域。建成后的建筑从 `assets/song-town-building-sprites.webp` 和同名 JSON 读取，使用细节丰富的宋风像素成品图。图中屋檐、招牌、窗户和阴影允许超出地基的视觉边缘，地图占地以 `city-engine.js` 建筑目录中的 `w`、`h` 判定。美术视角固定，玩家无需旋转建筑。区域、道路、地块、桥位与码头在 `assets/song-town-progressive-plan.js`，地图交互与绘制在 `city-map.js`，景观、岸线和桥道装饰在 `assets/song-town-landscape.js`、`song-town-shoreline.js` 和 `song-town-waterfront.js`。

施工场景有 21 套独立方格图纸，读取 `assets/song-town-construction-blueprints.webp` 和同名 JSON。JSON 每个建筑条目包括 `cols`、`rows` 和按放置顺序排列的 `cells`。每格用 `x`、`y` 指明真实落点，用 `rect` 指明图集里的方形像素块。目前每个原始方块是 56×56 像素，运行时按界面统一缩放。有加层的图纸还可用 `upgradeCells` 指定需补的新格。保持相同建筑编号下的占地、成品图和施工图分别对齐。落入有效范围后，精度按各自目标点判定，方块吸附回目标格再开始下一块。`app.js` 负责显示和触屏交互，`city-engine.js` 的 `blueprintFor`、`drop` 与升级规则负责结算。

## 节气挑战与吊放手感

节气挑战使用已确认的独立宋风江南河城景。它一开局便能呈现完整稳定的构图，留出中央叠楼区域，背景色彩和节气动效也可按同一场景校准。玩家自己营造的城市由城市模式保存和呈现。挑战底图是 `assets/solar-river-town.webp`，`challenge.js` 根据节气叠加天光、云、河面、沿岸植被、当季物候和过渡粒子。24 个节气都可以作为开局。对照已确认的独立稿时可以从立春按顺序预览到大寒，并核对大寒回立春的闭环。

| 调整内容 | 当前位置与本轮参数 |
| --- | --- |
| 节气计时 | `challenge.js` 中 `SEASON_MS = 60_000`，按局内前台有效时间推进，`SEASON_BLEND_MS = 1500`。暂停时停住。节气数据、逐节气的物候和诗句，以及 `paintTermTransition` 都在此文件。 |
| 挑战吊放 | `challenge.js` 中 `EDGE = 32`，`DROP_GAP = 10 * EDGE`，`FALL_MS = 300`。保持 320 个逻辑像素的实际下落距离，画面随塔长高抬升。吊索与挂钩从释放到下一块持续摆动，空钩缓抬，下一块淡入，之后回到挂载高度。 |
| 叠楼判定 | `landingFor` 与 `towerLayout` 以接触时与实际支撑的横向重叠判定。存在重叠时保留完整方块和偏移，零重叠结束本局。首块下方是石台，塔身只放稳一块时完全静止。偏移与层数共同影响 `towerFlex` 的摆幅，落块后有阻尼回摆。`advance` 内的吊索速度随层数增加。 |
| 每日次数与存档 | `challenge.js` 本轮 `ATTEMPTS = 300`，正式数值曾约定为每天 5 次。按浏览器本地日期和 `song-town-challenge-v1` 保存，与城市存档独立。测试时用新浏览器上下文验证首开体验。 |
| 城市搭建吊放 | `app.js` 中 `DROP_GAP = 7`、`DROP_MS = 300`、`SWING_PERIOD = 3400`。两种场景共用 `pendulum.js` 的摆锤计算，各自保留独立的下落参数和判定。 |

## 开发入口与参考归档

修改从 `song-town-prototype` 中的源文件和 `assets` 开始。在该目录运行 `node build.cjs`，由脚本把字体、图集、样式和脚本嵌入 `dist/index.html`。打开这个单文件即可验收手机网页原型。用静态网页服务器试玩时，将站点目录指向 `dist`。微信小程序是后续移植目标。

随仓库提供的原始图纸、地图美术参考、两份策划原件及四张当前界面截图见 [参考资料](../references/README.md)。两份 ChatGPT 页面需要原设计稿的访问权限。更早的独立 HTML 预览和临时验证脚本留在原作者的本机归档，当前可编辑的版本以本仓库中的源码和素材为准。
