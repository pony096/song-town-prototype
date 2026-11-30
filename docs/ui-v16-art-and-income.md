# 第十六轮首页与收益时钟

本轮为本地审核预览，未上传 GitHub。

## 收益修正与验证

旧版按 500ms 定时器间隔结算，仅依赖页面可见性。受控复测中，页面仍报告可见但已失焦时，旧版会继续结算；以 60 钱／分钟的测试城市为例，15 分钟误计 900 钱。此结果证明一个误计时路径，不代表能从现有存档还原用户此前九千多余额的逐笔来源。

新版仅累计页面可见、窗口实际激活且持续收到渲染帧的时间。相邻帧超过 250ms 的整段间隔丢弃，500ms 定时器只负责支付已观察到的活动帧时间，不推算未渲染的时间，也不按存档日期补钱。失焦、隐藏、pagehide 和冻结立即停止帧累计；恢复重建基准。真实用户操作可恢复缺少 pageshow/resume 通知的宿主，合成输入不能恢复已关闭的会话。

原城市、建筑、挑战及余额保留，不自动回扣无法区分来源的历史收益。已验证后台、失焦、冻结、停止渲染、缓存恢复、旧存档重开及真实浏览器关闭重开；关闭重开时载入余额与关闭时存储余额一致，没有离线补发。

## 首页素材

使用内置 imagegen 工具，参考[用户提供的首页格局](../references/ui-v16/home-layout.png)制作两个独立透明素材，以原尺寸无损编码为 WebP：

- [卷轴书法标题](../assets/home-title-bianjing-v16.webp)：米色宣纸、木轴、细云纹及右「汴京」左「坊市录」双列题字；无红色印章、签名或额外说明。
- [绿色木纹按键框](../assets/home-button-v16.webp)：凹角、金褐压边及木纹。文字由游戏实时叠加，继续支持「开始营造／继续营造」切换。
- [按键透明边距](../assets/home-button-v16.json)仅用于 CSS 显示定位，未裁改或重绘生成图的像素。

卷轴使用实际 img 元素嵌入离线 HTML，以便明确校验图片加载和解码。按键使用 CSS 背景，并按透明边距定位。标题区域为屏高 38%、顶部 10.5%；菜单距底 22%，按钮间距约为屏高 3.3%，相较第十五轮下移，参照附图分布。

## 标题生成提示词（原文）

Use case: compositing and logo-brand. Asset type: one isolated title-scroll graphic with transparent background for a Chinese Song dynasty town-building game. The attached full game screen is a COMPOSITION AND STYLE REFERENCE. Recreate only its central title treatment as a standalone asset, not the full screen. A vertical aged ivory rice-paper hanging scroll, with a narrow brown wooden roller across the top, fine gold-brown corner fretwork and an elegantly fading, semi-transparent lower paper edge. A few delicate ivory-and-pale-gold Chinese cloud wisps drift just outside the scroll edges, like the reference. Place the exact five-character simplified Chinese game name 汴京坊市录 on the scroll in large, dark umber artistic Chinese brush calligraphy: TWO VERTICAL COLUMNS, 汴 above 京 in the right column, 坊 above 市 above 录 in the left column. Keep the reference's dynamic, bold-and-thin, elongated brushwork and flying-white texture, with selected strokes extending gracefully just beyond the paper edge. All FIVE characters must be complete and correctly recognizable. Treat the lettering and scroll as one integrated title asset. Absolutely remove ALL red seals, stamp marks, little badges, extra lettering and signatures; there must be no red ink anywhere. No extra text or labels. Tight portrait 4:5 canvas, small transparent margins, scroll filling most of the width, calligraphy filling the scroll. True transparent alpha background everywhere around the paper and cloud accents. NO sky, no town scenery, no buttons, no gear icon, no watermark, no poster or screen mockup, no English. Preserve the refined warm parchment and brown-ink look of the supplied reference, with crisp illustrated game-art detail.

## 按键框生成提示词（原文）

Use case: stylized-concept. Asset type: ONE blank wide green wooden menu-button frame for a Song dynasty pixel-illustration game UI. Use the lower two green buttons in the attached game screen as the STYLE AND SHAPE REFERENCE. Create a single front-facing forest/olive-green painted wooden plaque with subtle visible horizontal wood grain, a layered antique-brass and dark-brown beveled border, thin warm ivory inner trim and elegant inward-notched corners matching the reference. The four corners should have shaped curved/stepped cut-ins, with small carved golden corner details. Warm green face, strong but tasteful dimensional rim, slightly darker lower edge for depth, completely horizontal and symmetric, no perspective or tilt. The center must remain EMPTY green wood so the game can overlay its own text. Do not write any words, characters, numbers, logos, icons, stamps, seals, red marks or watermark. Render as a finished high-quality crisp illustrated game UI asset matching the supplied reference, not photorealistic, not a mockup. Use an EXTRA-WIDE 4:1 canvas, frame tightly fitted with only tiny transparent margins, entire frame visible. Genuine transparent alpha outside the notched plaque, no surrounding scenery or other objects. ONE frame only, no duplicate button or contact sheet.

