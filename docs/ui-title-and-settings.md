# 首页标题与设置图标

首页使用两行手写墨字，上方「汴京」偏左，下方「坊市录」偏右。题字在竖屏上放大约 12%，「京」字右侧中段配「幽居不用名」朱印。天空叠有青绿水墨和纸纹，底部接回水城像素景。首页三枚按键使用提亮的草木绿和木纹包边，第三项只显示「游戏设置」四字。地图和挑战右上角仍可通过像素齿轮打开设置。

[当前朱印](../assets/home-seal-youju.svg) 取自用户提供的「幽居不用名」印影，展示时分离朱色印迹，保留原印轮廓与字形。

## 旧版「御書」印影

[封面印影素材](../assets/home-seal-huizong-yushu-v22.svg) 取自《宋代墨寶　冊　宋徽宗書怪石詩》左上方印迹。原件藏于國立故宮博物院，臺北，CC BY 4.0 @ www.npm.gov.tw。使用开放图像，裁切印影并在显示时分离朱色，保留原有字形和印边。[馆藏目录](https://digitalarchive.npm.gov.tw/Collection/Detail/999?dep=P) · [开放影像镜像](https://commons.wikimedia.org/wiki/File:NPM-%E6%95%85%E6%9B%B8000242_%E5%AE%8B%E4%BB%A3%E5%A2%A8%E5%AF%B6_%E5%86%8A.pdf) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## 水墨版素材

- [水墨晕染水城封面](../assets/home-bianjing-wash-v21.png)
- [两行书法与朱印](../assets/home-title-bianjing-brush-v21.png)

封面和标题使用内置 imagegen。标题采用透明叠图，封面只在天空与远景叠加水墨晕染，延续原水城构图。

### 天空晕染提示词

```text
Use image 1 (a vertical Song Dynasty pixel-art game screen with bamboo and willow branches, an empty cream sky, river town, masonry arch bridge and reflective water) as the EDIT TARGET. Image 2 (the user's horizontal jade watercolor and calligraphy piece) is a STYLE REFERENCE ONLY for organic wash pooling, tonal bloom, fibrous paper and irregular feathering. Output only a single full-bleed opaque mobile portrait background closely matching the full frame and unchanged composition of image 1, 9:17 portrait. Rework only the blank sky and distant mist in the top 42 percent by introducing a purposeful evident yet gentle warm bamboo-celadon and mineral gray-green watercolor ink wash on ivory xuan paper. Create a few large organic damp diffusion blooms with natural pigment clustering and pools, thin irregular darker edges, varied brush-load, and varied soft transition edges, especially around top left, upper right and left outer edges of the pale sky. Color should stay desaturated, soft dusty jade and pale silvery olive, subtle paper fibers and faint granulation, airy elegance similar to image 2. An uninterrupted wide lighter area at x=14–86%, y=17–33% is needed for a separate broad dark single-line logo, with enough wash color there to feel painted and no bold contour. Hues transition beautifully to the existing mist at the distant Song rooftops. Keep the exact long portrait crop, bamboo and willow edge positions, original city buildings, stone arch bridge at right near center, river reflections, foreground framing, and most of the entire lower part of image 1. Make those foreground surfaces retain their previous fine pixel art clusters and restrained warm greens. Watercolor must be soft and recognizable in the sky while the rest reads like the original game art. No calligraphy, no red seals, no words of any kind, no text, no interface, and never add any border, frame, rectangular panel, or watermarks.
```

### 两行书法提示词

```text
Create brand-new hand-brushed Chinese lettering for my original Song-era city-builder mobile game, optimized for tall portrait mobile cover composition. The supplied image is a STYLE REFERENCE ONLY for lively flowing ink, natural xuan-paper brush marks, and subtle cinnabar chop. It is NOT a reference for the line layout or words. Carefully write exactly five readable simplified Chinese characters in TWO HORIZONTAL ROWS: first row, from left to right, 汴京. Second row, from left to right, 坊市录. Read top row then bottom row. Use two clearly different vertical levels, never put the five across one line or into vertical columns. The top row's two characters are the larger, dominant signature, slightly shifted to the left of the overall center. The three characters of the lower row are 75–85 percent as tall with a slim visual air gap and shifted slightly toward right. Bottom row covers roughly the full title width, leaving a little space at its far right for a single very small cinnabar seal. Think authentic flowing Chinese literati running script with the readability of 行楷. Confident brushed gestures, variation within each stroke, broad inky dark strokes against fine turning tips, restrained natural real dry-brush fibers, very slight irregular edge bleed only on strokes. Elegant soot ink in dark slate green-black #292e26 to #485146, matte, not metallic, not a block font. Preserve the recognizable structure of 汴 (water radical and 卞), 京, 坊 (earth radical and 方), 市 and 录, no wrong text or added punctuation. One small irregular stamped muted cinnabar square chop below and just right of the lower row, about one quarter of the lower row glyph height. Use an unobtrusive simple abstract traditional seal lattice inside with no extra readable title. The only content is these five characters and the tiny cinnabar chop, isolated on a real transparent alpha channel including all space inside and between each glyph. No scenery, buildings, bridges, plants, brush doodles, paper backing, title panel, ornament, border, no other labels. Balanced compact composition approx 1:1 requested, possibly slightly wider than tall, with all artwork entirely in frame and small margins; every stroke reads when the whole image is displayed about 300 pixels wide.
```

## 暖绿版素材

该版标题采用竖排两列，把瓦檐、灯笼和石桥融入字形。首页按键恢复原木纹与包边。

- [淡雾水城封面](../assets/home-bianjing-mist-v19.png)
- [重绘透明标题](../assets/home-title-bianjing-streets-v20.png)
- [原木纹按键](../assets/home-button-v16.webp)
- [地图与挑战设置齿轮](../assets/ui-settings-gear-v18.png)

本版标题使用内置 imagegen，以灰青版透明标题为编辑参考。旧按键按原裁切数据嵌入离线试玩包。

### 暖绿版标题提示词

```text
Redesign the existing original Chinese title asset for my Song-era river town mobile game. The attached previous title is the edit target and reference for character silhouettes only. Output a NEW isolated logo on transparent alpha, arranged as two compact staggered vertical columns, right column top-to-bottom 汴 then 京, left column top-to-bottom 坊 then 市 then 录. The title must read exactly 汴京坊市录 in simplified Chinese, with all five distinct and instantly readable to a native reader. Retain expressive Song-style brush lettering and similar composition, but use a modestly deeper warm gray olive ink (#536047) for the primary strokes, matte with no glossy grain or diffuse halo. Redesign the lettering structure so these three elements actually form strokes and have a strong visual weight at an ordinary 390px phone viewport: (1) the horizontal crossbar of 京 is almost entirely a distinct classic Song upturned eave with NEUTRAL CHARCOAL GRAY ceramic tiles, light warm gray tile edges and medium warm brown timber dougong. Directly below the eave, the closed square of the 口 component subtly becomes one inset cream and warm brown wooden lattice window, while the top calligraphic dot, closed outline and lower 小 strokes of 京 stay unmistakably legible. The architecture is built directly into the character and reads as the full upper building silhouette. (2) For 市, preserve its important upper dot, horizontal bar, and unmistakable 巾 silhouette. Shape the upper ink bar into a sturdy warm wood market beam and the right downstroke/tip into a chunky distinct warm vermilion-red cloth lantern with gold rim and a small tassel, visibly carried by the terminal stroke. The lantern silhouette takes up roughly a third of the character width and participates in its structure. (3) For 录, keep its legible upper 彐-like and lower central upright and left strokes. Transform the entire lower right outward curved stroke into a pale warm gray masonry bridge, its solid identifiable arch and light stone rail serving as the contour of the brushstroke and its approach at least one half of that glyph's width. The bridge rises out of the central stroke seamlessly. A thin restrained warm gray-jade river accent can follow its lower edge. High graphic contrast between matte olive ink and neutral gray roof and masonry, warm timber and red lantern. These elements should be visually distinct, thoughtfully interlocked and large enough to register at a glance, drawn with carefully clustered pixel-art detail and strong silhouettes. Do not recolor the roof green. Keep clean air between the columns and glyphs, no art outside the glyph structure, no stone bridges beneath all lettering, no signatures, no frame, no labels, no seal, no words aside from the exact five characters, no parchment texture, no scenery and no background. Ensure genuine transparent alpha between and outside all strokes. Portrait composition with a trim 5% transparent safety margin.
```

## 灰竹青版素材

- [淡雾水城封面](../assets/home-bianjing-mist-v19.png)
- [灰青透明标题](../assets/home-title-bianjing-celadon-v19.png)
- [地图与挑战设置齿轮](../assets/ui-settings-gear-v18.png)

封面与透明标题均使用内置 imagegen 以原游戏素材为编辑参考制作，由 `build.cjs` 嵌入离线试玩包。

### 封面提示词

```text
Edit the attached original artwork for my own Song Dynasty Chinese pixel-art city-building game. Deliver only a single OPAQUE, full-bleed tall 9:19 portrait mobile landscape background. Preserve its fine pixel-art clusters and distinct Song river-town identity (tiled timber waterfront houses, willows, arched stone footbridge, light river ripples), but materially change the color and placement to feel like a quiet misty spring morning with bamboo jade, powder sage, pale celadon, warm ivory sky and subtle earthen clay instead of bright blue, cyan and magenta. Retain recognizable architecture and foreground pixel detail, gently low-contrast and low-chroma. Reserve one natural and generous uninterrupted opening of almost plain pale cream-jade air and fine haze for my separately composited five-character title: x=23–77 percent and y=6–45 percent should be the quietest part of the image, with no distinct branches, birds, clouds, mountains or architecture in this title area. Any faint mountains dissolve BELOW this open sky and to the side edges, so no rectangular patch, stripes, parchment overlay or visible boundary. Frame the opening sparingly with pale leaves hugging the very outer edges, abandon the huge pink branch, keep the layered soft Song village and a detailed pale arch bridge at mid height around y=48–60 percent, subtly deeper ink-sage plants and architecture on the sides. The lower middle around y=63–88 percent should be quiet muted gray-green jade water for separately built menu buttons, with stone and a few tiny barely rosy lotus details only around the foreground corners. Open, airy, hand-crafted video game pixel art with a softened atmospheric palette, high pixel craft; keep raster pixel shapes discernible. No lettering, marks, UI, labels, borders, symbols, title or branding.
```

### 灰青标题提示词

```text
Edit the attached transparent logo for my own Song-era pixel town game into a standalone PNG with genuine transparent alpha. EXACTLY preserve the five legible simplified Chinese characters of the original logo 汴京坊市录, close to the existing recognizable handwritten brush forms. Same traditional two vertical columns, right column first, top 汴 then 京, left column top 坊 then 市 then 录. Do not change the glyphs or add other letters, ink seals or flourishes that read as characters. Repaint the overly dark glossy strokes as a much lighter medium-deep bamboo grey-green ink, predominantly #526a56 to #687e65 with a restrained dry-brush grain, fresh muted jade highlights instead of brown/gold gloss. No metallic shine, hard gold outline, wood-grain texture, outer shadow or plaque. Three distinct architecture details must be materially larger and physically connect to the calligraphy while preserving every important character stroke: draw a substantial eave of Song grey-green roof tiles and a hint of light timber brackets built directly along the right half of the horizontal stroke of 京, extending to its tip; put a clear warm muted vermilion cloth lantern (large enough to read at app size, about 28 percent of 市 glyph height) right where 市's right-hand hook ends, with attachment and small tassel; the lower-right sweep of 录 visibly becomes a soft clay-gray stone arched bridge and a pale celadon river ripple, across 35–40 percent of the glyph width, complete visible arch and rails. The roof should read very clearly at mobile size too, taking roughly half its host horizontal stroke. These motifs get modestly distinct colors so each is visibly recognizable at phone size and should feel part of the brushwork rather than three isolated clip art appliques. Title letters remain readable and focal. No background, sky, clouds, floating objects, solid fill or frame, real clear alpha beyond the title. Good brush composition and legibility, moderate contrast within the colored ink.
```

## 上一版素材

- [标题字](../assets/home-title-bianjing-ink-v18.png)
- [设置齿轮](../assets/ui-settings-gear-v18.png)

旧标题以上一版卷轴书法为编辑参考，齿轮为独立生成的像素图，两张 PNG 均保留透明通道。

## 标题字提示词

```text
Use case: compositing, custom hand-lettered logo, transparent asset for the mobile pixel-art game 《汴京坊市录》. The attached image is the existing title art and EDIT TARGET for the two-column calligraphy, with the scroll to be removed. KEEP the two-column reading order and the exact five readable simplified Chinese characters: right column top to bottom 汴、京, left column top to bottom 坊、市、录. Absolutely REMOVE the entire paper background, hanging roller, borders, seals, paper corners, backing clouds and anything layered behind the lettering. The entire canvas outside the ink and little details is genuinely transparent alpha, including open spaces between and within characters. Produce only the isolated lettering. Strong correct thick and thin brush strokes in very dark ink brown with a fine warm ivory glint on a few upper stroke edges to read on a bright cyan sky. Let a few tiny, crisp Song-dynasty pixel-art details be incorporated INTO the strokes without replacing the required letterforms: a short gray-tile upturned eave sitting directly on the longer horizontal stroke of 京, a small warm red market lantern dangling closely from the end of a stroke on 市, and a small cyan river arc with a single tiny stone-bridge arch following an existing terminal sweep of 录. Elements stay visibly integrated with the lettering and small enough to preserve all five characters. Bold, distinctive premium pixel game title and elegant calligraphic silhouettes; reserve detail to three locations. Tight portrait canvas only around the two columns and these accents, all five entirely in frame. No giant scenery, no surrounding motifs, no floating clouds, no parchment, no outline panel, no label or secondary text, no illustration behind the title, no seal, no watermark. Preserve CHINESE legibility above all.
```

## 设置齿轮提示词

```text
Use case: stylized-concept, standalone transparent pixel-game UI icon. Create exactly one cartoony settings cog for a Song-dynasty Chinese pixel-art river city mobile game. Bold instantly recognizable silhouette at 24px on parchment backgrounds: one rounded chunky eight-tooth front-facing cog carved from warm honey-bronze, stepped 1-pixel dark walnut outline, pale cream top-left rim highlight, terracotta shadow bottom right, a generous round dark hollow center with a genuinely transparent hole. Use a deliberately coarse 24 by 24 logical pixel grid magnified in nearest-neighbor pixel style with big flat color clusters and a playful slightly soft block silhouette; no dithering, no blurry gradients, no high-frequency aged texture. Center and nearly fill square canvas with about 8% comfortable margin. Caramel/ochre and muted dark brown, warm like the game's timber panels. True transparent alpha on all empty space. No second icon, no circles or button background behind the gear, no letters, no shadows extending past the silhouette, no decorative outer ring, no watermark.
```
