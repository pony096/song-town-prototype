# 第十四轮标题、城市栏位与挑战方块

本轮为本地预览，未上传 GitHub。

- 首页标题使用内置 imagegen 生成的[竖式书法字图](../assets/home-title-bianjing-v14.webp)，右列「汴京」、左列「坊市录」。按原尺寸无损编码为 WebP，保留透明背景。第十三轮字图及离线审核文件保留。
- 城市顶部资金、人口和收益卡片、区域人口栏及设置按钮采用新的像素窗框、内嵌底板与绿色按键；底部「扩地」「搭建」「成就」使用与弹窗一致的切角和压边。数字保持居中，实际地图素材及操作沿用原逻辑。
- 挑战方块由 `architecturalTile` 在 Canvas 中绘制，是带灰瓦、横梁、木柱、窗格和石台基的完整建筑楼层单元。季节差异只体现为墙面、瓦色、窗纸等细微色调，冬季增加瓦沿浅色积雪，不再使用花卉或雪花徽章。
- 建筑方块仍预绘制为四张 192×192 缓存，方块大小、下落、叠放、摇晃、节气题字和精度判定沿用现行规则。既有存档的 `term` 外观编号继续有效，重新打开即可显示建筑单元，不丢失层数和坐标。

## 内置 imagegen 标题提示词（原文）

Use case: logo-brand. Asset type: transparent original Chinese calligraphy title for a refined Song dynasty town game. Use the attached calligraphy poster collage ONLY as a reference for elegant traditional brush lettering and classical vertical composition. Create a NEW, restrained and beautifully legible title artwork for the exact five Simplified Chinese characters 汴京坊市录. Composition: TWO VERTICAL COLUMNS read from right to left. Right column contains 汴 above 京, two larger characters. Left column contains 坊 above 市 above 录, three slightly smaller characters, all clearly recognizable and artistically brushed. The two columns have balanced overall height, with breathing room between the characters and columns. The right column begins slightly higher; the left column ends slightly lower, like the title of an old Song city chronicle. Overall tightly fitted portrait 4:5 composition, complete five characters only. Calligraphy: elegant semi-cursive running script with some clerical-script poise, confident but controlled brushwork, slender sweeping strokes with moderate thick-to-thin contrast and subtle dry-brush texture. Warm dark charcoal-sepia ink. Calm, scholarly, dignified, sophisticated; NOT wild cursive, NOT thick crowded black blobs, NOT a rigid printed typeface. Avoid overlapping characters, dramatic oversized swashes or tangling flourishes. A tiny vermilion square stamp with no extra legible characters can appear below the left column as a quiet accent. Every character must read exactly 汴 京 坊 市 录, with all five characters complete. No other words, no explanatory small text, no English, no dates, no cloud or landscape, no paper texture, no border or signboard. Genuine transparent alpha background, no glow, no cast shadow, no mockup. The artwork will sit over an existing clear blue sky in the game.

