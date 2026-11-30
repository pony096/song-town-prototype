# 第十二轮首页设计

使用内置 imagegen 工具，基于原 `assets/home.webp` 去除悬空招牌。新背景保存为 [`assets/home-bianjing-v12.webp`](../assets/home-bianjing-v12.webp)，原背景保留。生成图只做 WebP 编码，不将标题和按钮烘焙到图片中。

首页主标题改为「汴京坊市录」，以两行活字题写，「录」作朱砂小印，保留两个一致的绿色入口。构图参考[《江南百景图》的宣传画面](https://www.taptap.io/app/185353)中书法与城景的结合，没有复制其图片或标题字形。

本次内置工具使用的完整提示词：

> Use case: precise-object-edit. Asset type: tall portrait background for a Chinese Song dynasty pixel-art town building game. Edit target: the supplied home.webp image. Remove the entire floating wooden title plaque at the top, including its roof, wood frame, lanterns and ALL Chinese text. Seamlessly reconstruct open sky, soft pale warm blue mist and distant clouds behind it. Make the upper central 12–32% of the image calm, pale and low-contrast, with unobstructed negative space where the app will later overlay a five-character calligraphy title as live text. Keep the existing riverside city scene, arched stone bridge, willows, pagoda, flower branches in the top left, clear turquoise river, stone foreground and pixel-art illustration style closely unchanged. Keep the same tall portrait composition and approximately 830:1895 aspect ratio. This is only a background: absolutely NO text, NO UI buttons, NO borders, NO title frame, NO signs, NO watermarks. Preserve crisp detailed pixel-art rendering and the original inviting spring daytime colors. Do not turn it into a mockup or poster; retain a clean full-bleed game background.

挑战方块由可编辑 Canvas 路径绘制并缓存为四张 192×192 图案，分别是春花、夏荷、秋穗、冬雪。按新方块出现时所在节气选用季节配色，落地后保存该块的节气编号，背景换季不重绘或替换已经搭好的块。旧版存档按开局节气补全外观信息，坐标和层数不变。
