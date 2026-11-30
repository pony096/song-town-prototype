# 第十三轮 UI 与书法标题记录

本轮为本地审核预览，未发布到 GitHub。游戏名仍为「汴京坊市录」，城市地图的地形、建筑、HUD、导航及返回箭头布局保留。

## 生成素材

两份位图均使用内置 imagegen 工具生成，按原分辨率无损编码为 WebP，保留透明度。原图集及第十二轮首页背景保留。

- [首页书法标题](../assets/home-title-bianjing-v13.webp)：五个字均为主标题的一部分，使用错落的行书笔触、飞白和舒展笔锋，不再用普通字体或把「录」字缩成印章。
- [纵向居民背影图集](../assets/song-town-people-back-v13.webp)及[图集坐标](../assets/song-town-people-back-v13.json)：分别对应原图集的居民女子和居民男子，上行时显示背影，下行时继续使用原正面图。
- [像素窗框](../assets/ui-panel-frame-v13.svg)、[像素角饰](../assets/ui-ornament-v13.svg)为可编辑 SVG，由代码绘制，通过九宫格边框缩放。
- [统一面板样式](../ui-panels.css)负责建筑图鉴、详情、设置、成就、人口收益明细、挑战准备与暂停结算窗口及对应按键。沿用纸色、木褐、松绿和少量朱砂色，增加切角、压边、角饰及按下反馈。
- [用户提供的字效和 UI 参考](../references/ui-v13/)仅用于风格对照；参考图中的现有标题、文字、图片和界面没有作为游戏素材直接使用。

## 明细与居民

人口及收益明细改为「建筑名 + 品质」同行显示，移除行列坐标。旧存档的品质和经济结算保持原值，不推测未记录的精度百分比。

每区最多六名居民中，第二及第五名沿纵向街道往返，其余居民沿原横向街道行走。纵向路线直接使用现有道路坐标，不改变地图地形；人物仍以脚部位置参与树木、建筑的深度排序。减少动态效果偏好继续生效。

## 标题生成提示词（原文）

Use case: logo-brand. Asset type: transparent Chinese calligraphy title artwork for a Song dynasty town-building game. The attached poster collage is STYLE REFERENCE ONLY: study the expressive hand-brushed Chinese title lettering, bold black ink masses, dramatic narrow-to-wide strokes, dry-brush flying-white texture, long energetic flourishes, and artful irregular character composition. Create completely original lettering for this EXACT FIVE-CHARACTER SIMPLIFIED CHINESE GAME NAME: 汴京坊市录 . It must read exactly 汴 京 坊 市 录, no missing, substituted, duplicated, or extra characters. Layout: compact landscape calligraphy composition in two interlocking staggered lines: 汴京 on the upper line, 坊市录 on the lower line. Give all FIVE characters substantial expressive brushwork; do not turn 录 into a small seal. The upper two characters have bold broad ink strokes, the lower three are slightly smaller but clearly legible, with long elegant calligraphic endings linking the composition. This should feel like actual artist-written flowing Chinese running script with rhythm and lively brush energy, not a regular typeset font, not rigid blocks or plain printed text. Ink color very dark warm brown-black, subtle dry-brush transparent gaps. A single tiny abstract vermilion square seal accent may sit beside the lettering but contains NO legible additional text. Composition tightly fitted into a roughly 3:2 landscape canvas with only small transparent margins, centered and balanced as an ornamental game title. TRANSPARENT BACKGROUND with genuine alpha throughout all empty space. NO paper or solid color background, no clouds, no scenery, no frame or signboard, no UI, no English, no small descriptions, no poster mockup, no other words, no watermark.

## 背影图集生成提示词（原文）

Use case: stylized-concept. Asset type: transparent sprite atlas for an existing Song dynasty pixel-art town game. The attached image is an existing sprite atlas and is STYLE AND CHARACTER DESIGN REFERENCE ONLY. Create exactly TWO NEW BACK-VIEW sprites, keeping the reference's crisp pixel-art style, narrow proportions and warm natural colors, NOT a UI mockup. Left half: rear view of the reference's first character, the resident woman: dark brown updo with small red hair band, ivory short-sleeved top, russet-brown long skirt, traditional cloth shoes. Right half: rear view of the reference's second character, the resident man: dark brown topknot with reddish headband, ivory traditional belted shirt, dark brown trousers and cloth shoes. Both are facing AWAY from the viewer, standing upright with one foot slightly advanced as if walking toward the top of the screen, arms naturally down. Preserve the same body height and slender proportions as the front-view residents in the reference; show actual backs with NO visible faces or eyes. Each character should look like a clean roughly 36 by 100 pixel game sprite with blocky pixel clusters, no antialiasing blur, no realistic texture, no soft painterly shading, no lighting glow. Render each at the same apparent height, separated by a large fully transparent gap, each centered within its own half of a landscape 3:2 canvas, with the head and shoes both intact. True transparent alpha background everywhere outside the characters. No shared shadows, no floor, no labels, no grid, no scenery, no text, no framing or watermark.

