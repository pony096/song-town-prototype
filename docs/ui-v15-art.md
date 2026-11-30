# 第十五轮首页标题与数据栏

本轮为本地审核预览，未上传 GitHub。

## 本轮改动

- 收益总览将标签精简为「全城收益」，人口总览为「全城人口」。标签与完整数值单位使用两列网格及 `white-space:nowrap`，数字仍按原精度格式化，不改变经济计算。320、360、390、428 像素宽均检查「267.9 钱／分钟」和更长小数数值保持一行。
- 城市顶部卡片采用像素切角、金色压边、浅绿色数字底板和小箭头，保留全部入口。键盘焦点改为金色内框；数字保持居中。设置键同步调整压边和高度。
- [新标题字图](../assets/home-title-bianjing-v15.webp)使用内置 imagegen 工具，基于第十四轮已认可的双列竖排重绘金铜浮雕艺术字，右列「汴京」、左列「坊市录」，移除印章。素材以原尺寸无损编码为 WebP，保留透明度；之前的标题素材保留。
- 首页标题区域从屏高 29% 增加为 40%，两个模式入口从距底 17% 上移至 27.5%，缩短标题和按钮之间的空隙。小屏仍保留独立设置入口和两个完整按钮，不新增说明文案。

## 内置 imagegen 提示词（原文）

Use case: style-transfer and logo-brand. Edit target: attached existing five-character Chinese title artwork. Preserve the accepted TWO-VERTICAL-COLUMN composition and the EXACT name 汴京坊市录: right column 汴 above 京; left column 坊 above 市 above 录. Transform this restrained plain-brush lettering into a striking custom ARTISTIC GAME WORDMARK with dramatic designed calligraphic forms and sophisticated embossed antique-gold and bronze effects. Remove the red seal entirely: NO seals, stamps, badges, dates or any extra text. All five characters must remain clearly legible and correctly written. This is artistic title lettering, not merely an ordinary brush font. Enlarge and sculpt the strokes, exaggerate selected elegant sweeping terminals, add refined carved bevels, a deep warm mahogany-brown contour, antique bronze underside, warm ivory-gold edge highlights and subtle luminous gold surfaces. Keep interesting dry-brush cutouts and deliberate thin-to-thick contrasts. Incorporate subtle Song architectural cues INTO THE STROKES: roof-eave-like turns in the long horizontal strokes, bracket-like angular hooks, and a graceful river-like sweep in the final strokes. The result should feel like bespoke calligraphy fused with carved and gilded Song craftsmanship, suitable for a high-quality historical city-building game. Bold, distinctive, somewhat extravagant, layered and three-dimensional, while maintaining clear spaces between the two columns and each character. Balanced warm gold, weathered copper, dark umber, and ivory details; no neon, no fire, no electric effects. Tightly fit the complete lettering into a portrait 4:5 composition with small transparent margins; let right-column 汴京 be larger and the left-column 坊市录 slightly smaller. Transparent alpha background. Absolutely no paper, no black or white background, no scenery, no surrounding frame, no dangling sign, no additional symbols, no halos or smoky haze, no detached decorative objects, no English, no watermark. All art effects must be part of the letterforms, with only a very close, controlled dark contour for readability over blue sky.

