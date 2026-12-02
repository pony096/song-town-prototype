(() => {
  'use strict';

  const seasonal = (() => {
    // Approved 24-term rendering from the seasonal-background baseline.

    const terms = [
      {
        name: '立春', description: '残雪消融，嫩绿柳梢迎着朝阳轻摆。', arrival: '雪势先停，岸边退白，枝头露芽。',
        sky: '#b9d1bb', leaves: '#84b365', canopy: .28, frost: .27, mist: .23, sun: .34, ripples: .60, cue: 'buds',
      },
      {
        name: '雨水', description: '两侧细雨渐密，河面起细纹。', arrival: '光线转柔，檐滴渐成细雨。',
        sky: '#a2bac1', leaves: '#80a868', canopy: .29, frost: .04, mist: .34, rain: .69, rainAccent: .23, ripples: .91, cue: 'drips',
      },
      {
        name: '惊蛰', description: '雨脚收短，细风穿过枝梢。', arrival: '雨线收疏，叶梢微颤，岸边有几点小虫。',
        sky: '#a4b9b1', leaves: '#77a359', canopy: .37, mist: .26, rain: .14, ripples: .70, wind: .62, cue: 'insects',
      },
      {
        name: '春分', description: '日光转晴，新叶展开。', arrival: '云隙渐亮，水纹清透，枝叶伸展。',
        sky: '#b5d8c4', leaves: '#81ad57', canopy: .50, mist: .14, sun: .34, ripples: .66, cue: 'swallows',
      },
      {
        name: '清明', description: '薄雾漫过河岸，细雨斜落。', arrival: '岸雾先起，两侧的细雨随后连成线。',
        sky: '#9cafbc', leaves: '#729b5f', canopy: .54, mist: .67, rain: .72, wind: .27, ripples: .86, cue: 'drips',
      },
      {
        name: '谷雨', description: '细雨落进青绿茶圃，水面泛起圈圈涟漪。', arrival: '雨线从密转疏，岸草和柳叶加深。',
        sky: '#94b7a6', leaves: '#729d43', canopy: .69, mist: .40, rain: .46, rainAccent: .10, grass: .56, ripples: .88, cue: 'drips',
      },
      {
        name: '立夏', description: '雨歇见晴，树影渐浓。', arrival: '尾雨退去，水光与树影露出来。',
        sky: '#91c4d4', leaves: '#629a49', canopy: .83, mist: .10, grass: .56, sun: .53, ripples: .64,
      },
      {
        name: '小满', description: '岸草茂盛，芦尖随风。', arrival: '岸角新草添几层，芦尖开始轻摆。',
        sky: '#9bcad0', leaves: '#5b9043', canopy: .91, grass: .90, sun: .43, ripples: .60, wind: .60,
      },
      {
        name: '芒种', description: '穗尖泛金，河风轻快。', arrival: '芦尖转浅金，浪纹顺风拉开。',
        sky: '#c5d1ae', leaves: '#718d45', canopy: .92, grass: .95, sun: .50, ripples: .70, wind: .76, cue: 'seeds',
      },
      {
        name: '夏至', description: '水光最明，绿荫最深。', arrival: '云光抬亮，水面拉出窄窄的金色亮纹。',
        sky: '#85c4d7', leaves: '#4f8848', canopy: 1, grass: .86, sun: .86, ripples: .94, cue: 'sunpath',
      },
      {
        name: '小暑', description: '炎光柔下，岸边薄薄热雾。', arrival: '水上亮纹回落，贴岸暖雾出现。',
        sky: '#c7cbb5', leaves: '#648d45', canopy: .99, grass: .82, sun: .70, mist: .31, ripples: .51, cue: 'heat',
      },
      {
        name: '大暑', description: '暖云低垂，短阵雨打过两侧。', arrival: '云色先暗，随后是一阵更密的短雨。',
        sky: '#909f9c', leaves: '#5d8243', canopy: .95, grass: .82, mist: .43, rain: .89, wind: .80, ripples: .99, cue: 'squall',
      },
      {
        name: '立秋', description: '雨散初凉，绿叶里出现一点赭黄。', arrival: '雨线先断，天色回暖，枝边显出初黄。',
        sky: '#ccbf9b', leaves: '#7b9148', canopy: .89, gold: .19, grass: .70, sun: .43, drift: .17, ripples: .60, wind: .45,
      },
      {
        name: '处暑', description: '薄暮渐凉，叶尖暖色加深。', arrival: '余热隐去，屋檐与水色转凉，枝头多几叶金。',
        sky: '#c9b8a6', leaves: '#8c9650', canopy: .81, gold: .35, grass: .63, mist: .21, drift: .26, ripples: .54, glow: .19,
      },
      {
        name: '白露', description: '河上浮晨雾，草尖有露光。', arrival: '雾贴着河面展开，草尖显出几粒露光。',
        sky: '#b0c2bd', leaves: '#9b9454', canopy: .76, gold: .46, grass: .60, mist: .64, drift: .18, ripples: .48, cue: 'dew',
      },
      {
        name: '秋分', description: '两岸叶色转金，凉水轻摇。', arrival: '晨雾散开，金叶更浓，几片叶沿风下落。',
        sky: '#e2bd8e', leaves: '#a38f4f', canopy: .75, gold: .75, grass: .56, sun: .38, drift: .55, ripples: .64, wind: .55,
      },
      {
        name: '寒露', description: '冷雾贴岸，疏叶与草穗转干。', arrival: '秋金渐暗，冷雾向低处聚拢。',
        sky: '#a8b1be', leaves: '#a17f46', canopy: .56, gold: .80, grass: .42, mist: .57, drift: .39, ripples: .52, cue: 'dew',
      },
      {
        name: '霜降', description: '霜晶从屋顶上方飘落，檐角渐白。', arrival: '檐瓦、石栏和台阶逐段泛白。',
        sky: '#bbc3cc', leaves: '#9b743f', canopy: .43, gold: .90, grass: .31, frost: .48, mist: .38, drift: .37, ripples: .48,
      },
      {
        name: '立冬', description: '枝条转疏，河岸渐静。', arrival: '褪去一层秋叶，裸枝在冷天里露出来。',
        sky: '#a9b9ce', leaves: '#98683c', canopy: .15, gold: .95, grass: .14, frost: .21, mist: .21, drift: .13, ripples: .45,
      },
      {
        name: '小雪', description: '细雪掠过屋檐，瓦面渐白。', arrival: '两侧落下细雪，屋瓦逐渐落白。',
        sky: '#aabbd6', leaves: '#8e7952', canopy: .08, frost: .46, mist: .21, snow: .54, ripples: .39, wind: .18,
      },
      {
        name: '大雪', description: '雪落得更密，檐沿与石岸积白。', arrival: '雪粒渐密，檐沿与台阶的点白接成线。',
        sky: '#c6d3e1', canopy: .02, frost: .88, mist: .42, snow: 1, ripples: .32, wind: .44,
      },
      {
        name: '冬至', description: '冬暮渐蓝，灯火从屋檐下亮起。', arrival: '雪势放缓，天色入暮，远近暖窗依次亮起。',
        sky: '#8397ba', frost: .81, mist: .26, snow: .20, glow: 1, ripples: .31,
      },
      {
        name: '小寒', description: '风凉入水，岸石结上更深的薄霜。', arrival: '暮色转冷，风斜过岸边的残雪。',
        sky: '#95aebf', frost: .86, mist: .33, snow: .52, glow: .40, ripples: .27, wind: .86,
      },
      {
        name: '大寒', description: '檐雪最厚，河面留着几道冷纹。', arrival: '风雪渐歇，白雪覆上瓦脊和石阶。',
        sky: '#a7bacd', frost: 1, mist: .47, snow: .29, glow: .22, ripples: .24, wind: .35,
      },
    ];

    // Stagger each entry's color, land and weather changes within 1.5 seconds.
    // For each pair: begin progress, end progress. Entries are destination terms.
    const entrance = [
      [[.20, .96], [.34, 1], [0, .54]],    // 大寒 → 立春
      [[0, .64], [.04, .90], [.29, 1]],    // 立春 → 雨水
      [[.20, .93], [.22, 1], [0, .66]],
      [[.01, .75], [.21, 1], [.02, .82]],
      [[.06, .78], [.17, 1], [.35, 1]],
      [[.20, .91], [.31, 1], [0, .71]],
      [[.06, .77], [.20, 1], [0, .59]],
      [[.12, .85], [.03, .92], [.22, 1]],
      [[.12, .89], [.10, 1], [.26, .95]],
      [[0, .75], [.20, .95], [.27, 1]],
      [[0, .68], [.16, .90], [.27, 1]],
      [[0, .65], [.21, 1], [.28, 1]],
      [[.20, .92], [.38, 1], [0, .52]],
      [[0, .79], [.24, 1], [.13, .90]],
      [[.17, .87], [.25, 1], [0, .77]],
      [[0, .70], [.16, .94], [.28, 1]],
      [[.07, .84], [.24, 1], [0, .86]],
      [[.01, .84], [.35, 1], [.08, .84]],
      [[.17, .94], [0, .82], [.20, 1]],
      [[.07, .81], [.39, 1], [.06, .66]],
      [[.15, .97], [.28, 1], [0, .84]],
      [[.04, .74], [.31, 1], [0, .63]],
      [[.08, .82], [.35, 1], [.21, .93]],
      [[.13, .91], [.25, 1], [0, .83]],
    ];

    const WIDTH = 300;
    const HEIGHT = 650;
    const DECORATION_Y = 475;
    const TOWN_SCALE = 1.30;
    const landscapeY = y => HEIGHT + (y - HEIGHT) * TOWN_SCALE;
    const scene = new Image();

    const palettes = new Map();
    const previews = new Map();
    const snowTops = [
      [[13, 198], [23, 175], [117, 175], [137, 166], [146, 174], [136, 178], [128, 195], [111, 204], [16, 211]],
      [[86, 153], [112, 126], [176, 125], [189, 130], [206, 150], [196, 153], [180, 139], [169, 155], [99, 160]],
      [[152, 250], [159, 216], [224, 214], [250, 230], [244, 236], [214, 227], [205, 245], [190, 255]],
      [[598, 246], [623, 224], [704, 221], [731, 230], [722, 240], [704, 238], [687, 248], [620, 252]],
      [[611, 178], [643, 157], [654, 146], [726, 144], [735, 143], [759, 170], [767, 180], [743, 180], [727, 162], [699, 176], [650, 189], [619, 187]],
    ];
    const boughs = [
      [10, 102], [29, 78], [45, 79], [73, 76], [85, 93], [53, 113], [61, 127], [15, 127], [15, 151], [38, 99],
      [765, 121], [783, 102], [817, 97], [830, 113], [808, 135], [786, 138], [832, 149], [844, 168], [760, 158],
      [730, 199], [748, 220], [778, 213], [801, 230], [768, 241], [716, 232], [795, 262],
    ];
    const windows = [[31, 238], [73, 236], [122, 243], [181, 273], [645, 204], [695, 205], [674, 270], [723, 276], [543, 224], [331, 229], [142, 151], [721, 58]];
    const optionalTraits = ['rain', 'rainAccent', 'snow', 'wind', 'mist', 'sun', 'drift', 'glow', 'ripples'];
    const prefills = terms.map(term => Object.fromEntries(optionalTraits.map(key => [key, term[key] || 0])));
    const lightAccents = {
      '立春': { color: '#fae0ad', strength: .34, x: 28 },
      '春分': { color: '#ffe5b1', strength: .29, x: 74 },
      '谷雨': { color: '#c4dbab', strength: .31, x: 61 },
      '立夏': { color: '#d9ecc8', strength: .23, x: 61 },
      '芒种': { color: '#ffe4a4', strength: .27, x: 230 },
      '夏至': { color: '#fff0ba', strength: .37, x: 39 },
      '小暑': { color: '#f8d2a3', strength: .37, x: 48 },
      '立秋': { color: '#f8d89d', strength: .24, x: 230 },
      '处暑': { color: '#efad89', strength: .48, edge: '#6d7692', shade: .26, x: 52 },
      '白露': { color: '#edf2e3', strength: .42, x: 225 },
      '秋分': { color: '#ffcf82', strength: .45, x: 211 },
      '寒露': { color: '#ddbbbe', strength: .35, edge: '#7b8298', shade: .13, x: 231 },
      '大雪': { color: '#e6eff3', strength: .34, x: 214 },
      '冬至': { color: '#d1a38f', strength: .29, edge: '#182d50', shade: .55, x: 233 },
      '小寒': { color: '#b0d6dd', strength: .25, edge: '#4e6d88', shade: .13, x: 74 },
      '大寒': { color: '#e7e9ea', strength: .18, edge: '#60788d', shade: .19, x: 47 },
    };

    function randomFor(index, salt = 0) {
      const value = Math.sin(index * 12.9898 + salt * 78.233 + .15) * 43758.5453;
      return value - Math.floor(value);
    }

    function layer(width = WIDTH, height = HEIGHT) {
      const node = document.createElement('canvas');
      node.width = width;
      node.height = height;
      return node;
    }

    function rgb(hex) {
      return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
    }

    function rgba(color, alpha) {
      return 'rgba(' + color.join(',') + ',' + alpha + ')';
    }

    function shape(ctx, vertices, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      vertices.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fill();
    }

    function paintSky(term) {
      const canvas = layer();
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#c4d1e2';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      if (scene.naturalWidth) ctx.drawImage(scene, 0, landscapeY(0), WIDTH, HEIGHT * TOWN_SCALE);
      const color = rgb(term.sky);
      const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      sky.addColorStop(0, rgba(color, .76));
      sky.addColorStop(.50, rgba(color, .58));
      sky.addColorStop(.74, rgba(color, .42));
      sky.addColorStop(1, rgba(color, .23));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      if (term.sun || term.glow) {
        const warmth = ctx.createRadialGradient(39, 272, 2, 43, 298, 190);
        warmth.addColorStop(0, rgba([247, 224, 162], (term.sun || 0) * .3 + (term.glow || 0) * .08));
        warmth.addColorStop(1, 'rgba(249,226,181,0)');
        ctx.fillStyle = warmth;
        ctx.fillRect(0, 80, WIDTH, 414);
      }
      const accent = lightAccents[term.name];
      if (accent) {
        if (accent.edge) {
          const dusk = ctx.createLinearGradient(0, 0, 0, HEIGHT);
          const edge = rgb(accent.edge);
          dusk.addColorStop(0, rgba(edge, accent.shade));
          dusk.addColorStop(.60, rgba(edge, accent.shade * .65));
          dusk.addColorStop(1, rgba(edge, accent.shade * .54));
          ctx.fillStyle = dusk;
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }
        const tint = rgb(accent.color);
        const glow = ctx.createRadialGradient(accent.x, 425, 11, accent.x, 438, 225);
        glow.addColorStop(0, rgba(tint, accent.strength));
        glow.addColorStop(.45, rgba(tint, accent.strength * .62));
        glow.addColorStop(1, rgba(tint, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 200, WIDTH, HEIGHT - 200);
      }
      if ((term.sun || 0) > .25) {
        const radius = term.cue === 'sunpath' ? 9 : 6;
        const x = 44;
        const y = 111;
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 28);
        halo.addColorStop(0, 'rgba(255,236,171,.34)');
        halo.addColorStop(1, 'rgba(255,236,171,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(x - 28, y - 28, 56, 56);
        ctx.fillStyle = '#f8efca';
        ctx.globalAlpha = Math.min(.78, term.sun + .09);
        ctx.fillRect(x - radius, y - radius + 3, radius * 2, radius * 2 - 6);
        ctx.fillRect(x - radius + 3, y - radius, radius * 2 - 6, radius * 2);
        ctx.globalAlpha = 1;
      }
      return canvas;
    }

    function paintCanopy(ctx, term) {
      if (!term.canopy) return;
      const leafColors = [term.leaves || '#91a558', '#c79c50', '#a98d52', '#a6ad65', '#637c49'];
      for (let index = 0; index < 140; index++) {
        if (randomFor(index, 19) >= term.canopy) continue;
        const [anchorX, anchorY] = boughs[index % boughs.length];
        const reach = 15 + term.canopy * 28;
        const x = Math.round((anchorX + (randomFor(index, 6) - .5) * reach) / 3) * 3;
        const y = Math.round((anchorY + (randomFor(index, 9) - .5) * reach * .70) / 3) * 3;
        const gold = randomFor(index, 2) < (term.gold || 0);
        const color = gold ? leafColors[1 + index % 2] : leafColors[index % 5 < 3 ? 0 : 3 + index % 2];
        const size = Math.round(4 + randomFor(index, 4) * (4 + term.canopy * 10));
        ctx.fillStyle = color;
        ctx.globalAlpha = .65 + randomFor(index, 12) * .27;
        ctx.fillRect(x, y + 2, size + 2, size * .58);
        ctx.fillRect(x + 2, y, size * .66, size * .80);
        if (index % 4 === 0) {
          ctx.fillStyle = term.cue === 'buds' ? '#b1d783' : '#d4c477';
          ctx.fillRect(x + 2, y, 3, 3);
        }
      }
      ctx.globalAlpha = 1;
    }

    function paintFrost(ctx, term) {
      const frost = term.frost || 0;
      if (!frost) return;
      ctx.globalAlpha = frost * .84;
      for (const vertices of snowTops) shape(ctx, vertices, '#edf3f5');
      ctx.globalAlpha = frost * .70;
      for (let index = 0; index < 32; index++) {
        const x = Math.round(index * 28 + randomFor(index, 4) * 12);
        const span = 8 + Math.round(randomFor(index, 8) * 23);
        ctx.fillStyle = index % 3 ? '#f1f5f3' : '#d7e8ed';
        ctx.fillRect(x, 359 + index % 5, span, 3 + Math.round(frost * 4));
        if (frost > .7 && index % 4 === 0) ctx.fillRect(x + 3, 343 + index % 5, span - 2, 4);
      }
      for (let y = 380; y <= 423; y += 13) ctx.fillRect(255, y, 115 + Math.floor(frost * 10), 3);
      ctx.globalAlpha = 1;
    }

    function paintBank(ctx, term) {
      if (!term.grass) return;
      for (let i = 0; i < 22; i++) {
        if (randomFor(i, 34) >= term.grass) continue;
        const x = (i % 2 ? 792 : 14) + randomFor(i, 8) * 42;
        const y = 351 + randomFor(i, 12) * 8;
        const height = 7 + randomFor(i, 22) * 14;
        ctx.fillStyle = (term.gold || 0) > .45 || term.cue === 'seeds' ? '#988f5a' : '#758e53';
        ctx.fillRect(x, y - height, 2, height);
        ctx.fillRect(x + 2, y - height - 3, 2, 5);
        if (term.cue === 'seeds' || term.cue === 'dew') {
          ctx.fillStyle = term.cue === 'dew' ? '#e9f3dd' : '#c5a45d';
          ctx.fillRect(x + 1, y - height - 4, 4, 3);
        }
      }
    }

    function paintTown(term) {
      const canvas = layer(WIDTH, HEIGHT - DECORATION_Y);
      const ctx = canvas.getContext('2d');
      ctx.scale(WIDTH / 852, HEIGHT / 1846);
      paintCanopy(ctx, term);
      paintBank(ctx, term);
      paintFrost(ctx, term);
      if (term.glow) {
        ctx.globalAlpha = term.glow * .85;
        for (const [x, y] of windows) {
          ctx.fillStyle = '#ad7844';
          ctx.fillRect(x - 2, y - 2, 13, 12);
          ctx.fillStyle = '#ffe5a2';
          ctx.fillRect(x, y, 8, 7);
          ctx.fillStyle = '#b9894d';
          ctx.fillRect(x + 3, y, 1, 7);
        }
        ctx.globalAlpha = 1;
      }
      return canvas;
    }

    function artwork(index, remember = true) {
      if (palettes.has(index)) {
        const previous = palettes.get(index);
        if (remember) {
          palettes.delete(index);
          palettes.set(index, previous);
        }
        return previous;
      }
      const pair = { sky: paintSky(terms[index]), town: paintTown(terms[index]) };
      if (remember) {
        palettes.set(index, pair);
        if (palettes.size > 3) palettes.delete(palettes.keys().next().value);
      }
      return pair;
    }

    function makeHaze() {
      const canvas = layer(116, 30);
      const ctx = canvas.getContext('2d');
      ctx.scale(2.9, .68);
      const fog = ctx.createRadialGradient(20, 22, 0, 20, 22, 20);
      fog.addColorStop(0, 'rgba(231,239,232,.8)');
      fog.addColorStop(.48, 'rgba(230,237,231,.46)');
      fog.addColorStop(1, 'rgba(230,237,235,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, 40, 44);
      return canvas;
    }

    const haze = makeHaze();
    function makeCloud() {
      const canvas = layer(88, 22);
      const ctx = canvas.getContext('2d');
      shape(ctx, [[2, 17], [10, 14], [21, 14], [21, 10], [28, 10], [28, 7], [36, 7], [36, 4], [48, 4], [48, 6], [57, 6], [57, 11], [65, 11], [65, 13], [78, 13], [78, 16], [85, 16], [85, 18], [2, 18]], '#f1f1e7');
      ctx.fillStyle = '#cadae2';
      ctx.fillRect(7, 17, 74, 2);
      ctx.fillRect(22, 20, 45, 1);
      ctx.fillStyle = '#fcf7e8';
      ctx.fillRect(33, 7, 17, 2);
      ctx.fillRect(18, 13, 29, 2);
      return canvas;
    }

    const cloud = makeCloud();
    function paintUpperAir(ctx, term, time, opacity) {
      if (opacity < .01) return;
      const wet = (term.rain || 0) + (term.snow || 0);
      const drift = Math.sin(time * .25) * 7;
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = opacity * (.33 + Math.min(.28, wet * .30));
      ctx.drawImage(cloud, Math.round(219 + drift), 111, 75, 17);
      ctx.drawImage(cloud, Math.round(-18 + drift * .6), 167, 79, 17);
      ctx.globalAlpha *= .54;
      ctx.drawImage(cloud, Math.round(240 - drift), 256, 67, 14);

      ctx.globalAlpha = opacity * .33;
      const x = WIDTH;
      shape(ctx, [[x, 46], [x - 7, 56], [x - 16, 63], [x - 18, 71], [x - 26, 77], [x - 27, 75], [x - 20, 69], [x - 18, 61], [x - 10, 52], [x, 43]], '#686758');
      shape(ctx, [[x - 10, 55], [x - 20, 55], [x - 26, 58], [x - 23, 54], [x - 14, 52]], '#686758');
      ctx.globalAlpha = opacity * .52;
      ctx.fillStyle = (term.gold || 0) > .32 ? '#b19667' : term.leaves || '#e8ecdf';
      for (const [i, [tipX, tipY]] of [[276, 56], [274, 76], [284, 70], [292, 55]].entries()) {
        if (i * .23 >= (term.canopy || 0) && (term.frost || 0) < .40) continue;
        ctx.fillRect(tipX, tipY, 3 + (i % 2), 2);
        if ((term.canopy || 0) > .5) ctx.fillRect(tipX + 2, tipY - 2, 2, 2);
      }

      if (['buds', 'swallows'].includes(term.cue) || (term.drift || 0) > .4) {
        const phase = (1 + Math.sin(time * .40)) * .5;
        const baseX = (term.drift || 0) > .4 ? 225 : 64;
        const lift = Math.round(Math.sin(time * .74) * 5);
        ctx.globalAlpha = opacity * .42;
        ctx.fillStyle = '#667777';
        for (const [dx, dy] of [[0, 0], [12, 6]]) {
          const birdX = Math.round(baseX + phase * 17 + dx);
          const birdY = 222 + lift + dy;
          const flap = Math.sin(time * 5 + dx) > 0 ? 1 : -1;
          ctx.fillRect(birdX, birdY, 3, 1);
          ctx.fillRect(birdX + 1, birdY - flap, 1, 1);
          ctx.fillRect(birdX - 1, birdY - flap, 1, 1);
          ctx.fillRect(birdX + 3, birdY - flap, 1, 1);
        }
      }
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 1;
    }

    const seeds = Array.from({ length: 32 }, (_, index) => ({
      side: index % 2,
      start: randomFor(index, 3),
      across: randomFor(index, 8),
      speed: randomFor(index, 11),
      split: randomFor(index, 14),
    }));
    const eddies = Array.from({ length: 12 }, (_, index) => ({
      x: Math.round(7 + randomFor(index, 81) * 280),
      y: Math.round(630 + randomFor(index, 74) * 19),
      length: 3 + randomFor(index, 63) * 14,
      phase: randomFor(index, 59) * Math.PI * 2,
    }));

    function weatherMix(from, to, change) {
      if (from === to) return prefills[from];
      return Object.fromEntries(optionalTraits.map(key =>
        [key, prefills[from][key] + (prefills[to][key] - prefills[from][key]) * change]));
    }

    function paintWeather(ctx, features, time) {
      ctx.globalAlpha = features.mist * .55;
      if (features.mist > .025) {
        ctx.drawImage(haze, -34 + Math.sin(time * .32) * 13, landscapeY(539));
        ctx.drawImage(haze, 226 + Math.sin(time * .34 + 1.5) * 13, landscapeY(530));
        ctx.drawImage(haze, 89 + Math.sin(time * .22) * 14, landscapeY(565), 130, 25);
      }
      const rainAndSnow = features.rain + features.snow;
      const density = Math.min(1, rainAndSnow + features.drift * .45);
      const count = Math.ceil(seeds.length * density);
      for (let i = 0; i < count; i++) {
        const dot = seeds[i];
        const rain = dot.split < features.rain / density;
        const snow = !rain && dot.split < rainAndSnow / density;
        const leaf = !rain && !snow && features.drift > .02;
        if (!rain && !snow && !leaf) continue;
        const side = dot.side ? 228 : 7;
        const top = leaf ? landscapeY(481) : 36;
        const length = leaf ? 116 : 569;
        const speed = rain ? 134 + dot.speed * 100 : snow ? 22 + dot.speed * 32 : 13 + dot.speed * 16;
        const y = Math.round(top + (dot.start * length + time * speed) % length);
        const wind = Math.sin(y * .025 + i) * (3 + features.wind * 9);
        const x = Math.round(side + dot.across * 59 + wind);
        const edge = Math.min(1, Math.max(0, (y - top) / 14), Math.max(0, (top + length - y) / 18));
        const strength = Math.max(0, Math.min(1, (density * seeds.length - i) * 2));
        ctx.globalAlpha = edge * strength * (rain ? .38 + features.rainAccent : snow ? .86 : .72);
        if (rain) {
          ctx.strokeStyle = '#d6e6eb';
          ctx.lineWidth = .75 + features.rainAccent;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - (1 + features.wind * 3), y + 5 + dot.speed * 7);
          ctx.stroke();
        } else {
          ctx.fillStyle = snow ? '#f8fbf9' : i % 2 ? '#c29a55' : '#986a3f';
          const size = snow && dot.speed > .52 ? 3 : 2;
          ctx.fillRect(x, y, size, leaf ? 2 : size);
          if (leaf) ctx.fillRect(x + 1, y - 1, 2, 1);
        }
      }
      ctx.globalAlpha = 1;
    }

    function paintWater(ctx, features, time) {
      if (features.sun > .25) {
        ctx.fillStyle = '#f5e1ad';
        ctx.globalAlpha = features.sun * .36;
        for (let i = 0; i < 7; i++) {
          const span = 8 + i * 2 + Math.round(Math.sin(time * 2 + i) * 4);
          const left = 23 + i * 3;
          ctx.fillRect(left + Math.round(Math.sin(i * 3) * 9), Math.round(landscapeY(628 + i * 3)), span, 1);
        }
      }
      ctx.fillStyle = features.rain > .3 ? '#cfe0e2' : '#dce5d8';
      for (const ripple of eddies) {
        const phase = .5 + .5 * Math.sin(time * (1.4 + features.rain * 1.2) + ripple.phase);
        ctx.globalAlpha = features.ripples * phase * .50;
        ctx.fillRect(ripple.x, Math.round(landscapeY(ripple.y)), Math.round(ripple.length * (.52 + phase * .48)), 1);
      }
      if (features.rain > .12) {
        ctx.strokeStyle = '#c9d9df';
        ctx.lineWidth = .7;
        for (let i = 0; i < 3; i++) {
          const phase = (time * (.67 + i * .08) + i * .32) % 1;
          ctx.globalAlpha = features.rain * (1 - phase) * .54;
          ctx.beginPath();
          ctx.ellipse(i % 2 ? 252 : 25 + i * 20, landscapeY(632 + i * 6), 1 + phase * 8, .7 + phase * 1.6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    function paintCue(ctx, cue, time, opacity) {
      if (!cue || opacity < .015) return;
      ctx.globalAlpha = opacity * .74;
      if (cue === 'swallows') {
        const x = 33 + Math.sin(time * .42) * 18;
        const y = landscapeY(477) + Math.sin(time * .82) * 4;
        ctx.fillStyle = '#627a7b';
        for (const offset of [0, 13]) {
          ctx.fillRect(Math.round(x + offset), Math.round(y + offset * .18), 4, 1);
          ctx.fillRect(Math.round(x + offset + 1), Math.round(y + offset * .18 + 1), 2, 1);
        }
      }
      if (cue === 'insects' || cue === 'buds' || cue === 'dew') {
        ctx.fillStyle = cue === 'dew' ? '#f6f6d9' : '#c3de83';
        for (let i = 0; i < 6; i++) {
          const x = (i % 2 ? 269 : 14) + Math.sin(time * .8 + i * 2) * (cue === 'insects' ? 9 : 2) + i * 2;
          const y = landscapeY(cue === 'dew' ? 592 : 511) + Math.floor(i / 2) * 9 + Math.sin(time + i * 2) * 1.4;
          ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        }
      }
      if (cue === 'drips') {
        ctx.fillStyle = '#d9eaf0';
        for (const [i, x] of [27, 83, 218, 253].entries()) {
          const phase = (time * .83 + i * .27) % 1;
          ctx.globalAlpha = opacity * (1 - phase) * .61;
          ctx.fillRect(x, Math.round(landscapeY(i % 2 ? 557 : 547) + phase * 19), 1, 2);
        }
      }
      if (cue === 'heat') {
        ctx.globalAlpha = opacity * (.11 + Math.sin(time) * .04);
        ctx.drawImage(haze, -9 + Math.sin(time * 1.1) * 4, landscapeY(571), 91, 13);
        ctx.drawImage(haze, 215 + Math.sin(time + 2) * 5, landscapeY(565), 95, 15);
      }
      ctx.globalAlpha = 1;
    }

    function architecturalTile(season) {
      // A complete timber-and-masonry storey. Keep the lattice fixed in this
      // high-resolution cache so rotation never regenerates thin detail.
      const canvas = layer(192, 192);
      const ctx = canvas.getContext('2d');
      ctx.scale(6, 6);
      const palette = [
        { wall:'#e4ddbd', roof:'#75806e', wood:'#866046', light:'#b99b65', stone:'#afb69f', pane:'#d3d9b6' },
        { wall:'#eee3c6', roof:'#6f7d79', wood:'#81523b', light:'#be9462', stone:'#afb6ac', pane:'#c7d5c2' },
        { wall:'#ecd9b6', roof:'#777264', wood:'#85533a', light:'#c7a16c', stone:'#b7ad98', pane:'#e2ca91' },
        { wall:'#e9e7d5', roof:'#8c9b9a', wood:'#75604b', light:'#b4a27d', stone:'#bdc6c0', pane:'#d9e3df' },
      ][season];
      const box = (color,x,y,w,h) => { ctx.fillStyle=color;ctx.fillRect(x,y,w,h); };
      box('#4d463a',0,0,32,32);
      box(palette.wall,1,5,30,25);
      // Grey eave tiles, a structural lintel and two continuous timber posts.
      box(palette.roof,1,1,30,4);
      box('#b9b9a1',2,1,28,1);
      for(const x of [6,13,20,27]) box('#4f5b54',x,2,2,3);
      box('#504737',0,5,32,2);
      box(palette.wood,2,7,28,3);
      box(palette.light,3,7,26,1);
      box(palette.wood,3,9,3,19);
      box(palette.wood,26,9,3,19);
      box(palette.light,3,10,1,17);
      box(palette.light,26,10,1,17);
      // Recessed window with a readable, stable square lattice.
      box('#5c4731',8,10,16,16);
      box(palette.light,9,11,14,14);
      box(palette.pane,10,12,12,12);
      box(palette.wood,15,12,2,12);
      box(palette.wood,10,17,12,2);
      box('#f6ebce',11,12,3,1);
      box('#f6ebce',18,12,3,1);
      // Exposed masonry and a stone sill keep each unit recognisably architectural.
      for(const y of [15,22]) { box('#b7ac8a',6,y,2,1);box('#b7ac8a',24,y,2,1); }
      box(palette.wood,2,27,28,2);
      box(palette.light,3,27,26,1);
      box(palette.stone,1,29,30,2);
      box('#e1dcc4',2,29,28,1);
      box('#6e7165',10,30,1,1);
      box('#6e7165',21,30,1,1);
      if(season===3) { box('#e9eee6',2,1,10,1);box('#e9eee6',17,1,12,1); }
      return canvas;
    }

    const tiles = [0,1,2,3].map(architecturalTile);

    const motifNames = [
      '岸柳抽芽', '滴雨入瓮', '蝶醒石阶', '双燕掠空', '纸鸢垂彩', '雨润茶芽',
      '荷钱小舟', '青芦抽穗', '金芒摇岸', '荷花向阳', '蜻蜓点水', '骤雨岸蛙',
      '疏叶随风', '暮芦流萤', '芦尖银露', '岸树金叶', '寒空雁阵', '霜晶落檐',
      '枯枝芦絮', '初雪寻枝', '积雪悬冰', '冬暮灯影', '岸水浮冰', '寒梅带雪',
    ];

    function motifPixels(palette, ...rows) {
      return { palette, rows };
    }

    const termMotifArt = {
      willowShoots: motifPixels({ b: '#6a6850', s: '#496e49', g: '#6e9b57', v: '#8eb064', l: '#b1c77e', m: '#838d70' },
        '...............lv.........', '............lvggvl.........', '..........lgglvgggv........', '.........gvgbsbbsglvg......',
        '........vgsb...s.ggs.g.....', '.......lgsb....sg.vgs..g...', '.......gsb..v..sv...ss.gv..',
        '......g.bs..vg.gs...gvlgs..', '......l.bv...g.sgl..l.ss...', '.......bs.g..lv.svg...gs...',
        '.......bb.sv...gsg....s.v..', '.......b.vg.s...svl...vlg..', '......bs..sgg...gs....gs...',
        '......b....sg...s.v....v...', '......b.....v...gvgl.......', '.....bs.........sg.v.......',
        '.....b...........gv........', '.....b...vg.......l........', '.....b...sg................',
        '....bs..gs.....v............', '....b..sgl...gvs...........', '....b.gsg....sg............',
        '...bs.sg...gsg.............', '...bbss...gsg..............', '..sbbggmsgssmm.............',
        '.mmbbsmmmmmmmsm............', '...mmmmmmmmmm..............'),
      springBuds: motifPixels({ s: '#55734a', g: '#7a9e57', v: '#a6bd76', l: '#c1cb8b', m: '#838d70' },
        '...........l....', '..........vvl...', '...v.....vggs...', '...vvg..vggs....', '....gg...ss..l..',
        '.....gs..s..vv..', '.....vgs.s.gs...', '.......gsggs....', '......sssgs.....', '....mmsmsmmm....',
        '......mmmm......'),
      droplet: motifPixels({ p: '#d8ebef', b: '#87a9ba', s: '#afced8' },
        '...p...', '...p...', '..ppb..', '..psb..', '.ppsbb.', '.pssbb.', '..sbb..'),
      rings: motifPixels({ s: '#789eab', p: '#adc9d0', l: '#d7e2df' },
        '......pppppp......', '....pp......pp....', '..pp..llllll..pp..', '.p...l......l...p.',
        '..ps..llllll..sp..', '....ss......ss....', '......ssssss......'),
      ceramic: motifPixels({ b: '#2c5360', t: '#598c8f', f: '#88a9a1', l: '#bfd0b1', a: '#d6ddba', w: '#527785' },
        '.....bbbbbbbbbb.....', '...bbllaaaaaallbb...', '..blwbbbbbbbbwlbb..', '...bbfwwwwwwffbb...',
        '....bfllfffllfb....', '....btlflllfllb....', '...bftlllallftfb...', '...bfllaflflaflb...',
        '...btflalalalftb...', '...bfllflllfllfb...', '....btfffffftbb....', '....bbtfffftb......',
        '......bbbbbb.......'),
      butterfly: motifPixels({ d: '#5c4942', s: '#865240', o: '#bb6a49', y: '#e9a55d', h: '#f1d28e' },
        'oo............oo..', 'odyo..d..d...oydo.', 'oyhyo..dd...oyhyo.', 'oyhyyo..d..oyhyyo.',
        '.oyhyyo.d.oyhyyo..', '..oyhhyodoyhhyo...', '...oyyhodohyyo....', '....oyyodoyyyo....',
        '...oyhosdoshyo....', '...osho.d.ohso....', '....oo..d..oo.....',
        '.....o.......o....'),
      swallow: motifPixels({ d: '#304452', s: '#4a6570', g: '#82969a', l: '#e3ddc4', r: '#aa7057' },
        'dd................', '.dds..............', '..dssg............', '...ddsgg......ddd.',
        '.....dddgg...ddrrd', '.......dssssddrll.', '........dddssll...', '.......ddddd......',
        '.....ddd.d........', '...ddd..dd........', '..dd....d.........'),
      kite: motifPixels({ d: '#776d60', r: '#a86e5f', c: '#b58a76', y: '#bcad8b', l: '#ddceb1', t: '#66847b', a: '#8fa497' },
        '........d........', '.......dyd.......', '......dlyld......', '.....dllylld.....', '....dlllyllld....',
        '...dllllyllltd...', '..dllllyllatttd..', '.dllllaayttttttd.', 'dyyyyyyyyyyyyyyyd',
        '.dcccccryaaatttd.', '..dccccryaattd...', '...dcccryatd.....', '....dccryad......',
        '.....dcryd.......', '......drd........', '.......d.........'),
      ribbon: motifPixels({ s: '#776d60', r: '#a86e5f', y: '#ccbc9d', t: '#78948a' },
        '..s.....', '..s.....', '.r......', '.rsrr...', '...rr...', '...s....', '....s...',
        '...yty..', '..ttt...', '...s....', '....s...', '.....s..'),
      teaShoots: motifPixels({ s: '#426951', b: '#62775c', g: '#639760', v: '#83ac6b', l: '#adbe83', m: '#788770' },
        '............vl..............', '...........gvl...l..........', '.......lv..gvs..gvg.........',
        '.......gvggvss.vgsg..v......', '....l..gvvsbsssgssg.vvl.....', '...vvg..sgbbbs.vssgvsg......',
        '..lvgss...sb..gsgssbs....v..', '..gvvsg...g....bs..bg...gvg.', '...gvbs..lv....bs..gvsg.gss.',
        '...bsbs..vvsl.gs...gvgssbss.', '.vv..bb.gggvsgvs..svgsg.sbs.', '.gvssgvsgvgsbbvg..sgsvgsb...',
        '..sbbsvgsbsbg.bgv.ggsbbsb...', '...bbbsbssbbbbbbs.bbbsgs...m', '.m.mbsbbbsbbbbbsbbbbbbbg..m.',
        '..mmmssssssmmbbssssssmmm....', '....mmmmmmmmmmmmmmmmmm......'),
      bankBlossom: motifPixels({ b: '#6e745a', g: '#71985e', l: '#e4ddbc', v: '#c9b782', s: '#526e50', m: '#898d6e' },
        '........ll.....', '......llvll....', '.....llvvvll...', '......llvll....', '.......l.b.....',
        '...gg...b......', '..ggg...b.gg...', '...sgg..bgsg...', '.....ss.bgss...', '......sbs......',
        '....mssssm.....', '.....mmmm......'),
      pad: motifPixels({ s: '#3f7766', g: '#598e69', l: '#83a97b', h: '#b4bb89' },
        '.......lllll......', '...llllgggggll....', '.llggggglgggggll..', 'lggggglgggggggssl.',
        'ssssgglgggggsssss.', '....ssssgssss.....', '......hggg........'),
      boat: motifPixels({ d: '#473d35', s: '#5a5650', t: '#78726a', l: '#a39a85', w: '#af835a', h: '#caa87b', a: '#a4bcc0' },
        '.......ttttttttt..........', '.....ssttlllltttss........', '....sstltssttlsstss.......',
        '....dttlsssssstttsd.......', '...ddssdssssssdsstdd......', '...dttd..wwww..dtssd......',
        '..hwsddhhwhhwhhddswwhw..h.', '.dwwhhhhhhhhhhhwwwwwwwdd..', '..dddwwwwwwwwwwwwwwdddw...',
        '....dddddddddddddddd......', '.....a...aa..a.....aaa....', '...aaa..............aaa...', '................aa........'),
      reeds: motifPixels({ s: '#405a3b', g: '#648744', l: '#abac53', b: '#7a8752' },
        '......b........b....', '......bl......bl....', '.......l......l.....', '...b...l..l...l.....',
        '...bl..g..g..lg.....', '....g..g..g..g......', 'g...g..g..g..g..g...', '.g..g..g..g.g..g....',
        '..gg.g.g..g.g.g.....', '....gsgg.sgs.gg.....', '......sgssgssg......', '.......sssss........'),
      seedheads: motifPixels({ s: '#6a5a34', b: '#997541', y: '#c4954c', l: '#edca70' },
        '..........l.........', '....l.....ly....l...', '....ll...lyy....ly..', '...yyyl..lyy...lyy..',
        '....lyy...yb....ly..', '.....yb...bb....yb..', '.....bb...s.....bb..', '......s...s....s....',
        '...b..s...s...s.b...', '....b..s..s..s.b....', '.....b.s.s..s.b.....', '......bsssssb.......'),
      openLotus: motifPixels({ s: '#365f4c', g: '#668e63', r: '#ab587b', p: '#cd819d', l: '#ebc1bc', y: '#ebbf5c' },
        '..........l............', '......l..lpl...l.......', '.....lpl.lppl.lpl......', '...l.lprlpprllpr..l....',
        '..lpl.pprprprppr.lpl...', '..lprr.lpryyrppl.rpl...', '...lprprlryylprrprl....', '....lprprprprpprr......',
        '.....rrprlplprrr.......', '......prrrprrp.........', '........rrr............', '.........sg............',
        '.........sg....gg......', '....ggg..sg.gggg.ggg...', '..gggggg.sggggg.ggggg..', '.sggggggssssggggggggss.',
        '...ssssss...sssssss....'),
      lotus: motifPixels({ s: '#3c6551', g: '#6c9963', r: '#ad5c7c', p: '#cf8ca3', l: '#edc3c4', y: '#e5b75e' },
        '.......ll..........', '....l.lpll.p.......', '...lplprrlpl.......', '..lplpryyrplp......',
        '...lpllyyllp.......', '...ppryprrpr.......', '.....prrrp.........', '.......s...........',
        '.......s..gg.......', '....gggsgglllll....', '..gglllsggggggggl..', '.lggggsgggggsggsl.',
        'sgggggssssggggsss.', '.ssssss....sssss..'),
      dragonfly: motifPixels({ s: '#344b59', c: '#4d8587', l: '#b1cfc7', h: '#e5ead8' },
        '........ss......', '..lh.....cs..hl.', '.lhlh....s.hlh..', '...lhl..sshl....',
        '......lcssl.....', '....hlc.sc.clh..', '...hl...sc...lh.', '........s.......',
        '.......c........', '......s.........'),
      frog: motifPixels({ s: '#3d5945', g: '#74944f', l: '#a6ad67', y: '#ccb975', d: '#333e38' },
        '....g.....g.....', '...gld...dlgg...', '..sggggsgggg....', '..ggllglggls....',
        '.sgggggggggss...', 'slslyyyyyyssgs..', '..ssssssssss....'),
      dampLeaf: motifPixels({ s: '#7f4f39', c: '#ab643d', r: '#c68144', l: '#dba95c', y: '#ebc47b' },
        '...........rl...', '.......rrrlll...', '.....rrlrrrlr...', '....rrllrllrc...', '..rrlrryryrc....',
        '.rccllyyrclrc...', '..crryrrlrcs....', '..rryrrlrcs.....', '...ycrrcs.......', '..yccss.........',
        '.ycs............', 'cs..............'),
      earlyLeaf: motifPixels({ b: '#977255', r: '#ac8056', o: '#bb955f', l: '#c6a877' },
        '......oo.', '....ooro.', '..oororo.', '.orolor..', '.roloor..', '..loor...', '.brb.....', 'b........'),
      firefly: motifPixels({ d: '#b9bd68', l: '#ecdf91', h: '#f7e9b6' },
        '...d...', '..ddd..', '.ddldd.', 'ddlhldd', '.ddldd.', '..ddd..', '...d...'),
      duskGrass: motifPixels({ d: '#516552', t: '#698275', l: '#869778' },
        '......l................', '...t..lt...............', '...lt..l.......t.......', '..t.t..tt..l....t.....t',
        '...t.t.t.t.l....t....t.', '...t..tt.t.t....t...t..', '....tttt.t.t...t...t...', '.....tttt.tt.t..ttt....',
        '..d..d.tddtdtt.tt.t....', '...dddddddttdtttttt....', '.....ddddddddddtttd....'),
      dew: motifPixels({ b: '#9b8a5b', g: '#637151', c: '#789cab', l: '#cedecc', h: '#f0f1db' },
        '..hh......h.........', '.hlc.....hlh..hh....', '..lc......c...lc....',
        '...b......g....b....', '...gg.....g....b....', '....g....gg....b....',
        '....gg...g....bg....', '.b...gg..g...bg.....', '..bg..g.g...bg......',
        '....ggg.g..gg.......', '.......gg.gg........', '........ggg.........'),
      ginkgo: motifPixels({ s: '#70543d', o: '#b37b3e', y: '#d4a54b', l: '#edcb74', a: '#c0b59d', p: '#a1947e', d: '#766b59' },
        '....ly..yy........', '...lyylyyyy...yy..', '..oyyllyoyo..ylyy.', '..oylyyoyo..yylyo.',
        '...oyyyoo..oyyyo..', '....ooo....oyoo...', '......o...oo......', '.......ooo........',
        '........o.....yy..', '........so...yylo.', '.........so..oyo..', '..........ssso....',
        '............ss....', '............ss....',
        '.........aaassaaa.', '.........pppddppp.', '..........appppd..', '..........dddppd..', '...........dddd...'),
      goose: motifPixels({ s: '#485862', g: '#64737a', l: '#b2a497', b: '#94806b' },
        'ss................', '.ss...............', '..sls.............', '..slgs........sss.',
        '...slgs......slssb', '....slgs...sslss..', '.....slgssssls....', '...ssslsgllss.....',
        '..ss.gsssss.......', '.ss..ss...........'),
      crystals: motifPixels({ b: '#bfd3d6', c: '#d6e4e4', l: '#edf0e9' },
        '....b.........l....', '..b.l.b.......c....', '...lcl.....c..c..c.', 'bblclllb....ccccc..',
        '...lcl.......ccc...', '..b.l.b.....c.c.c..', '....b.........c....'),
      airFrost: motifPixels({ b: '#91adbd', c: '#bccfd7', l: '#edf2ec' },
        '...b...', '.b.c.b.', '..blb..', 'bclllcb', '..blb..', '.b.c.b.', '...b...'),
      barren: motifPixels({ s: '#695c55', b: '#8d7a68', u: '#aaa393', l: '#c0b4a0', a: '#c1bcab', p: '#a39c8a', d: '#777166' },
        '....lu...u......lu...', '....uu..lu......uu...', '....u...uu......bb...', '.lu.b...b......bb....',
        '..u.b...b.....bb.....', '..b..b..s....s.......', '...b.s.s.....s..lu...',
        '....b.ss....s....u...', '.....bs.s...s...b....', '.......ssss.s..s.....',
        '..........sssss......', '............sss......', '.............sss.....', '.............sss.....',
        '..........aaasssaaa..', '..........pppdddppp..', '...........appppd....', '...........ddddpd....', '............dddd.....'),
      sparrow: motifPixels({ s: '#544a47', r: '#7c604d', g: '#948270', l: '#ded3b8', y: '#b18a65' },
        '..........rrr......', '.........rrsrr.....', '........rrylrss....', '.....ggggrlrlr.....',
        '.....grrrrrlgl.....', '.ss..grssgrlgl.....', '..ssrrryssryll.....', '...ssrsrrrllls.....',
        '.....ssrsrllss.....', '.......ssssss......', '.........ss........', '........s..s.......'),
      snowflake: motifPixels({ l: '#eef4f2', s: '#9abcc9' },
        '....s....', '..s.s.s..', '...sls...', 's.sllls.s', '.sllllls.',
        's.sllls.s', '...sls...', '..s.s.s..', '....s....'),
      icicles: motifPixels({ d: '#7597ac', b: '#b0cbd8', l: '#edf2ed' },
        '...lllll.llll.l...ll.', '.lllbbllllbblll.llll.', 'lbllldblbllbbllllbbl',
        'llllb.dlb..dbldlbb..', '.ldb..dlb..dbldlb...', '..db...lb...b..b....',
        '..b....lb...b.......', '........b...........'),
      lantern: motifPixels({ s: '#653f37', r: '#ac5843', o: '#ca7750', y: '#f2bd63', l: '#f8dfa2', h: '#f8cd78' },
        '.......s.......', '.......s.......', '.....sssss.....', '....sossos....', '...rrooooorr...',
        '..rryoryoyorr..', '.rroyorhoyoorr.', '.rroyorloylorr.', '.rroyorloylorr.',
        '.rroyorhoyoorrr', '..rryoryoyorr..', '...rrooooorr...', '....ssossoss...', '.......h.......',
        '......hho......', '......yoo......', '.......o.......'),
      reflection: motifPixels({ a: '#d4a96e', y: '#f1c67d', o: '#ac8d61' },
        '.......oyy..........', '....aoyyyyaa........', '.........yyya.......', '.....aayyo......oo..',
        '..oo..........ayaa..', '...........ayaa.....', '......oo............'),
      ice: motifPixels({ d: '#648da1', b: '#88aebf', s: '#accbd2', l: '#d3e6e4' },
        'llllllllll..lllllll..l.', 'bbsslsllsllllsslsslll..', 'sbssbsbbsbsslsllsbbsd..',
        'bdbbssbsbssbbssbbdd....', '.ddbdbbbssbbddsbbd.....', '..dd...ddbd.bd.dd......',
        '.....ddb....d..........'),
      plum: motifPixels({ s: '#69524d', d: '#875861', p: '#b7737d', r: '#d29499', l: '#e6b3b0', h: '#ebdfd7', a: '#b5a89a', t: '#917f71', m: '#756858' },
        '.........h.........h....', '........hrr.......rrp...', '....h...rlp......hplp...', '...hrp...pd......rrd....',
        '..hplp...ss....rrds.....', '...pp....ss...hrld......', '...ds...ss....prds......', '....s...s.....ds....hp..',
        '....s...s.....ds...rlp..', '.....s..s....ss.....pd..', '.....ss.s...ss....sss...', '......sss..ssssssss.....',
        '........sss..ss.........', '........ss.ss...........', '.........sss............', '.........sss............',
        '.........sss............', '........ssss............', '........ssts............', '.......hssshh...........',
        '.....hhaaaahhh..........', '....aaaaammmaaaaa.......', '.....tmmttttttt.........', '.....taaaattttt.........',
        '......taaatttt..........', '......tttttttt..........', '.......mmmmm............', '.....mmmmmmmmm..........'),
    };

    function termMotif(sprite, x, y, size, motion = 'still', offset = 0, strength = 1) {
      return { sprite, x, y, size, motion, offset, strength };
    }

    function bankTree(sprite, x, ground, size, offset = 0, strength = 1) {
      const height = termMotifArt[sprite].rows.length * size;
      return termMotif(sprite, x, ground - height, size, 'breeze', offset, strength);
    }

    // These positions are in challenge canvas pixels. Sky and shoreline motifs leave the
    // center column clear until the water below the challenge platform.
    const termMotifs = [
      [
        termMotif('willowShoots', 11, 513, 2.57, 'breeze', .4, .96),
        termMotif('springBuds', 256, 559, 2.09, 'breeze', 3, .9),
      ],
      [
        termMotif('ceramic', 26, 549, 3.1),
        termMotif('droplet', 52, 505, 2.6, 'drip', 1.8),
        termMotif('rings', 12, 620, 3.6, 'waterRing', 2),
        termMotif('droplet', 246, 532, 2.1, 'drip', .4, .8),
      ],
      [
        termMotif('butterfly', 221, 501, 3.6, 'flutter'),
        termMotif('butterfly', 19, 551, 2.6, 'flutter', 2, .82),
      ],
      [
        termMotif('swallow', 14, 300, 2.9, 'wing'),
        termMotif('swallow', 49, 346, 2.25, 'wing', 1, .94),
      ],
      [
        termMotif('kite', 23, 318, 2.15, 'kite', 0, .9),
        termMotif('ribbon', 36, 350, 1.45, 'kiteTail', 0, .86),
      ],
      [
        termMotif('teaShoots', 224, 543, 2.48, 'breeze', 2, .96),
        termMotif('bankBlossom', 33, 561, 1.93, 'breeze', 4, .9),
      ],
      [
        termMotif('pad', 9, 618, 3.75, 'bob'),
        termMotif('pad', 71, 634, 1.45, 'bob', 3, .93),
        termMotif('boat', 212, 603, 3.15, 'boat', 2),
      ],
      [
        termMotif('reeds', 6, 535, 4.15, 'breeze'),
        termMotif('reeds', 219, 546, 3.8, 'breeze', 2, .92),
      ],
      [
        termMotif('seedheads', 8, 530, 4.25, 'breeze'),
        termMotif('seedheads', 216, 546, 3.85, 'breeze', 2, .94),
      ],
      [
        termMotif('openLotus', 5, 587, 3.48, 'bob'),
        termMotif('lotus', 230, 599, 3.1, 'bob', 3, .91),
      ],
      [
        termMotif('dragonfly', 221, 566, 4.18, 'flutter'),
        termMotif('rings', 227, 622, 3.45, 'waterRing', 2.3, .85),
        termMotif('pad', 12, 624, 3.15, 'bob', 3, .76),
      ],
      [
        termMotif('frog', 11, 584, 4.7, 'perch'),
        termMotif('rings', 13, 622, 3.5, 'waterRing', 1.4, .81),
        termMotif('frog', 249, 601, 2.4, 'perch', 2, .85),
      ],
      [
        termMotif('earlyLeaf', 17, 363, 1.12, 'leafFall', .8, .83),
        termMotif('earlyLeaf', 59, 412, 1.34, 'leafFall', 3.7, .86),
        termMotif('earlyLeaf', 31, 483, .95, 'leafFall', 2.3, .75),
        termMotif('earlyLeaf', 230, 372, 1.18, 'leafFall', 2.8, .84),
        termMotif('earlyLeaf', 268, 444, 1.4, 'leafFall', 1.5, .9),
        termMotif('earlyLeaf', 246, 505, 1.05, 'leafFall', 5.1, .78),
      ],
      [
        termMotif('duskGrass', 7, 550, 3.75, 'breeze'),
        termMotif('firefly', 19, 526, 2.0, 'flyGlow'),
        termMotif('firefly', 46, 552, 1.75, 'flyGlow', 2),
        termMotif('firefly', 64, 521, 1.8, 'flyGlow', 4),
        termMotif('firefly', 245, 508, 2.1, 'flyGlow', 1),
        termMotif('firefly', 267, 552, 1.9, 'flyGlow', 3),
      ],
      [
        termMotif('dew', 8, 535, 4.2, 'breeze'),
        termMotif('dew', 217, 546, 3.7, 'breeze', 2),
      ],
      [
        bankTree('ginkgo', 13, 583, 3.55),
        bankTree('ginkgo', 217, 574, 3.15, 2, .92),
        termMotif('dampLeaf', 37, 519, 2.3, 'fall', 2.2, .9),
      ],
      [
        termMotif('goose', 10, 355, 2.8, 'wing'),
        termMotif('goose', 34, 324, 2.35, 'wing', .25, .9),
        termMotif('goose', 34, 383, 2.35, 'wing', .25, .9),
        termMotif('goose', 57, 304, 1.7, 'wing', .4, .86),
        termMotif('goose', 57, 412, 1.7, 'wing', .4, .86),
      ],
      [
        termMotif('airFrost', 22, 360, 1.5, 'frostFall', 1.3, .8),
        termMotif('airFrost', 63, 414, 1.4, 'frostFall', 5.5, .76),
        termMotif('airFrost', 232, 375, 1.6, 'frostFall', 3.8, .88),
        termMotif('airFrost', 266, 416, 1.24, 'frostFall', 2.2, .84),
      ],
      [
        bankTree('barren', 9, 583, 3.25),
        bankTree('barren', 215, 574, 3.1, 2.5, .95),
      ],
      [
        termMotif('sparrow', 12, 549, 3.45, 'perch', 1.8),
        termMotif('snowflake', 24, 460, 3.4, 'fall', .7),
        termMotif('snowflake', 241, 473, 4, 'fall', 2.5),
        termMotif('crystals', 223, 566, 3.2, 'pulse', 3, .78),
      ],
      [
        termMotif('icicles', 11, 513, 3.85),
        termMotif('icicles', 216, 528, 4.1),
        termMotif('icicles', 9, 581, 4.2, 'pulse', 2, .86),
      ],
      [
        termMotif('lantern', 16, 516, 3.15, 'lantern'),
        termMotif('lantern', 237, 531, 3.35, 'lantern', 3),
        termMotif('reflection', 9, 620, 3.3, 'waterGlint', 2.3, .82),
        termMotif('reflection', 227, 625, 3.45, 'waterGlint', 4.4, .84),
      ],
      [
        termMotif('ice', 3, 614, 3.8, 'bob'),
        termMotif('ice', 204, 618, 4.05, 'bob', 3),
        termMotif('crystals', 14, 566, 3.05, 'pulse', 2.5, .85),
      ],
      [
        termMotif('plum', 34, 540, 1.76, 'still', 0, .91),
      ],
    ];

    const motifSpriteCache = new Map();

    function termMotifBitmap(name) {
      if (motifSpriteCache.has(name)) return motifSpriteCache.get(name);

      const { palette, rows } = termMotifArt[name];
      const width = Math.max(...rows.map(row => row.length));
      const bitmap = layer(width, rows.length);
      const brush = bitmap.getContext('2d');
      for (const [y, row] of rows.entries()) {
        for (const [x, color] of [...row].entries()) {
          if (color === '.') continue;
          brush.fillStyle = palette[color];
          brush.fillRect(x, y, 1, 1);
        }
      }

      motifSpriteCache.set(name, bitmap);
      return bitmap;
    }

    function paintTermMotif(ctx, index, seconds, opacity, previewTop) {
      if (opacity < .015) return;

      const motifs = termMotifs[index];
      const cropped = previewTop === undefined ? null : motifs.filter(item =>
        item.y < previewTop && ['wing', 'kite', 'kiteTail', 'leafFall', 'frostFall'].includes(item.motion));
      const highest = cropped?.length ? Math.min(...cropped.map(item => item.y)) : 0;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (const item of motifs) {
        const time = seconds + item.offset;
        let { x, y } = item;
        if (cropped?.includes(item)) {
          // Keep distant kites, birds and falling leaves visible above the roofs
          // in the tightly framed gallery while leaving anchored props in place.
          y = previewTop + 5 + (y - highest) * .55;
          x += x < WIDTH / 2 ? 43 : -43;
        }
        let strength = item.strength;
        let horizontalScale = 1;
        let verticalScale = 1;
        let shear = 0;
        let anchor = 1;

        switch (item.motion) {
          case 'breeze':
            shear = Math.sin(time * 1.1) * .08;
            break;
          case 'bob':
            y += Math.sin(time * 1.55) * 1.4;
            x += Math.sin(time * .85) * 2.2;
            break;
          case 'boat':
            x += Math.sin(time * .55) * 5.5;
            y += Math.sin(time * 1.15) * 1.4;
            break;
          case 'drip': {
            const phase = time % 2.2 / 2.2;
            y += Math.max(0, phase - .35) * 61;
            strength *= Math.min(1, phase * 6, (1 - phase) * 6);
            break;
          }
          case 'flutter':
            x += Math.sin(time * 1.2) * 8;
            y += Math.sin(time * 2.1) * 5;
            horizontalScale = .87 + Math.sin(time * 13) * .12;
            break;
          case 'wing':
            x += Math.sin(time * .5) * 8;
            y += Math.sin(time * 1.25) * 3;
            verticalScale = .88 + Math.sin(time * 8.4) * .12;
            break;
          case 'kite':
          case 'kiteTail':
            x += Math.sin(time * .85) * 5;
            y += Math.sin(time * 1.2) * 4;
            shear = Math.sin(time * (item.motion === 'kite' ? .98 : 2.3)) * .10;
            anchor = 0;
            break;
          case 'perch':
            verticalScale = .95 + Math.sin(time * 2.2) * .045;
            break;
          case 'fall': {
            const phase = time % 6 / 6;
            x += Math.sin(time * 1.9) * 6;
            y += phase * 55;
            shear = Math.sin(time * 2.7) * .065;
            strength *= Math.min(1, phase * 10, (1 - phase) * 7);
            break;
          }
          case 'leafFall': {
            const phase = time % 7.1 / 7.1;
            x += Math.sin(time * 1.5) * 7 + phase * 5;
            y += phase * 75;
            horizontalScale = .84 + Math.cos(time * 3.8) * .16;
            shear = Math.sin(time * 2.5) * .11;
            strength *= Math.min(1, phase * 9, (1 - phase) * 7);
            break;
          }
          case 'frostFall': {
            const phase = time % 8.3 / 8.3;
            x += Math.sin(time * .83) * 4.3;
            y += phase * 85;
            strength *= Math.min(1, phase * 7, (1 - phase) * 4);
            break;
          }
          case 'flyGlow':
            x += Math.sin(time * .97) * 9;
            y += Math.cos(time * 1.36) * 7;
            strength *= .61 + Math.sin(time * 2.4) * .34;
            break;
          case 'lantern':
            shear = Math.sin(time * 1.5) * .075;
            anchor = 0;
            strength *= .94 + Math.sin(time * 2.2) * .055;
            break;
          case 'waterRing': {
            const phase = time % 2.5 / 2.5;
            horizontalScale = .65 + phase * .35;
            verticalScale = .70 + phase * .30;
            strength *= .78 - phase * .68;
            break;
          }
          case 'waterGlint':
            horizontalScale = .80 + Math.sin(time * 1.5) * .17;
            y += Math.sin(time * 1.7) * 1.7;
            strength *= .74 + Math.sin(time * 1.9) * .22;
            break;
          case 'pulse':
            strength *= .88 + Math.sin(time * 1.7) * .12;
            break;
        }

        const bitmap = termMotifBitmap(item.sprite);
        const baseWidth = bitmap.width * item.size;
        const baseHeight = bitmap.height * item.size;
        const width = Math.round(baseWidth * horizontalScale);
        const height = Math.round(baseHeight * verticalScale);
        x = Math.round(x + (baseWidth - width) / 2);
        y = Math.round(y + (baseHeight - height) * anchor);
        if (item.motion === 'kite') {
          ctx.globalAlpha = opacity * .52;
          ctx.strokeStyle = '#797666';
          ctx.lineWidth = .8;
          ctx.beginPath();
          ctx.moveTo(x + width * .52, y + height * .53);
          ctx.quadraticCurveTo(x + width * .08, y + height * 1.7, x - 7, y + height * 2.4);
          ctx.stroke();
        }
        ctx.globalAlpha = opacity * strength * .97;
        if (shear) {
          ctx.save();
          ctx.transform(1, 0, shear, 1, x - height * shear * anchor, y);
          ctx.drawImage(bitmap, 0, 0, width, height);
          ctx.restore();
        } else {
          ctx.drawImage(bitmap, x, y, width, height);
        }
      }
      ctx.restore();
    }

    // Transition accents are keyed by the arriving term, including 大寒 → 立春.
    // Positions use the same 300 × 650 logical canvas as the challenge foreground.
    const termTransitionProfiles = [
      { glyphs: ['bud', 'shard'], ink: '#a5bf62', light: '#f1f8db', band: [428, 585], travel: -96, wind: 17, curve: 2, accent: 'bank' }, // 立春
      { glyphs: ['rain', 'ring'], ink: '#6a9fba', light: '#e4f7fb', band: [113, 510], travel: 141, wind: -16, accent: 'water' },
      { glyphs: ['glint', 'bud'], ink: '#b2a259', light: '#f6e3a1', band: [374, 582], travel: -104, wind: 21, curve: 5, accent: 'bank' },
      { glyphs: ['petal', 'bird'], ink: '#dc9caa', light: '#fff1db', band: [162, 512], travel: -44, wind: 28, curve: 5, accent: 'air' },
      { glyphs: ['rain', 'petal'], ink: '#759ba3', light: '#fbede4', band: [140, 581], travel: 153, wind: -27, accent: 'water' },
      { glyphs: ['bud', 'ring'], ink: '#7aab65', light: '#e0f4aa', band: [419, 583], travel: -76, wind: 15, curve: 6, accent: 'water' },
      { glyphs: ['petal', 'glint'], ink: '#e79683', light: '#fff2b9', band: [293, 551], travel: -75, wind: 20, curve: 4, accent: 'air' },
      { glyphs: ['seed', 'bud'], ink: '#86a35f', light: '#e8ec9d', band: [470, 615], travel: -62, wind: 29, curve: 3, accent: 'bank' },
      { glyphs: ['seed', 'seed'], ink: '#c18a3e', light: '#ffe5a2', band: [416, 579], travel: -13, wind: 47, curve: 5, accent: 'bank' },
      { glyphs: ['glint', 'ring'], ink: '#da9b46', light: '#fff3b5', band: [280, 584], travel: 45, wind: 18, curve: 2, accent: 'gold' }, // 夏至
      { glyphs: ['dew', 'glint'], ink: '#c7a361', light: '#fff0b3', band: [403, 612], travel: -126, wind: -6, curve: 4, accent: 'heat' },
      { glyphs: ['rain', 'shard'], ink: '#7393a8', light: '#e8f4ff', band: [78, 502], travel: 169, wind: -48, accent: 'water' },
      { glyphs: ['leaf', 'glint'], ink: '#bc7e36', light: '#f8dc9f', band: [240, 564], travel: 118, wind: 26, curve: 6, accent: 'air' }, // 立秋
      { glyphs: ['glint', 'leaf'], ink: '#cf8b58', light: '#fff0ab', band: [346, 604], travel: -105, wind: -16, curve: 4, accent: 'heat' },
      { glyphs: ['dew', 'ring'], ink: '#7eb1bd', light: '#edf9e4', band: [486, 605], travel: 42, wind: -9, curve: 1, accent: 'water' },
      { glyphs: ['leaf', 'seed'], ink: '#bd643e', light: '#f6c16b', band: [172, 520], travel: 157, wind: 44, curve: 7, accent: 'air' },
      { glyphs: ['dew', 'leaf'], ink: '#90839b', light: '#d9edf0', band: [375, 586], travel: 68, wind: -29, curve: 2, accent: 'bank' },
      { glyphs: ['star', 'shard'], ink: '#99b9ce', light: '#fffef1', band: [421, 613], travel: -43, wind: 20, curve: 4, accent: 'ice' },
      { glyphs: ['wind', 'leaf'], ink: '#737e9b', light: '#e4edf1', band: [169, 584], travel: 24, wind: 81, curve: 5, accent: 'air' }, // 立冬
      { glyphs: ['flake', 'flake'], ink: '#b8c8ed', light: '#fffefa', band: [94, 526], travel: 86, wind: -12, curve: 3, accent: 'ice' },
      { glyphs: ['star', 'flake'], ink: '#a0beea', light: '#ffffff', band: [55, 541], travel: 121, wind: 32, curve: 5, accent: 'ice' },
      { glyphs: ['lantern', 'glint'], ink: '#df884e', light: '#fff0a8', band: [469, 628], travel: -92, wind: 13, curve: 2, accent: 'gold' },
      { glyphs: ['shard', 'wind'], ink: '#90abc2', light: '#eefbff', band: [125, 597], travel: 84, wind: -62, curve: 4, accent: 'ice' },
      { glyphs: ['star', 'shard'], ink: '#a4c8df', light: '#ffffff', band: [181, 613], travel: 41, wind: 48, curve: 2, accent: 'ice' },
    ];

    const transitionSpecks = Array.from({ length: 32 }, (_, index) => ({
      right: index % 2 === 1,
      x: randomFor(index, 41),
      y: randomFor(index, 44),
      start: randomFor(index, 47) * .33,
      duration: .47 + randomFor(index, 49) * .20,
      size: randomFor(index, 53),
      curl: randomFor(index, 58),
    }));

    const transitionSprites = new Map();

    function transitionSprite(glyph, ink, light) {
      const key = [glyph, ink, light].join('/');
      const existing = transitionSprites.get(key);
      if (existing) return existing;
      const canvas = layer(12, 12);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = ink;
      switch (glyph) {
        case 'bud':
          ctx.fillRect(3, 6, 2, 5);
          ctx.fillRect(5, 4, 3, 5);
          ctx.fillRect(8, 2, 3, 4);
          ctx.fillStyle = light;
          ctx.fillRect(7, 4, 2, 2);
          break;
        case 'petal':
          ctx.fillRect(2, 4, 3, 4);
          ctx.fillRect(5, 3, 4, 6);
          ctx.fillRect(9, 5, 2, 2);
          ctx.fillStyle = light;
          ctx.fillRect(4, 4, 4, 3);
          ctx.fillRect(6, 7, 2, 1);
          break;
        case 'bird':
          ctx.fillRect(1, 6, 4, 1);
          ctx.fillRect(5, 7, 3, 1);
          ctx.fillRect(8, 5, 3, 2);
          break;
        case 'rain':
          ctx.fillRect(7, 0, 2, 7);
          ctx.fillRect(5, 7, 2, 5);
          ctx.fillStyle = light;
          ctx.fillRect(7, 4, 1, 5);
          break;
        case 'ring':
          ctx.fillRect(2, 4, 8, 1);
          ctx.fillRect(2, 8, 8, 1);
          ctx.fillRect(1, 5, 2, 3);
          ctx.fillRect(9, 5, 2, 3);
          ctx.fillStyle = light;
          ctx.fillRect(3, 8, 5, 1);
          break;
        case 'seed':
          ctx.fillRect(3, 8, 2, 3);
          ctx.fillRect(5, 5, 3, 4);
          ctx.fillRect(8, 3, 2, 3);
          ctx.fillStyle = light;
          ctx.fillRect(6, 5, 3, 2);
          break;
        case 'leaf':
          ctx.fillRect(1, 8, 3, 1);
          ctx.fillRect(3, 4, 6, 5);
          ctx.fillRect(7, 2, 4, 3);
          ctx.fillStyle = light;
          ctx.fillRect(4, 5, 3, 1);
          ctx.fillRect(6, 4, 4, 1);
          break;
        case 'dew':
          ctx.fillRect(5, 2, 2, 3);
          ctx.fillRect(3, 5, 6, 4);
          ctx.fillRect(5, 9, 2, 1);
          ctx.fillStyle = light;
          ctx.fillRect(4, 5, 3, 3);
          break;
        case 'shard':
          ctx.fillRect(5, 2, 2, 2);
          ctx.fillRect(3, 4, 6, 5);
          ctx.fillRect(5, 9, 2, 2);
          ctx.fillStyle = light;
          ctx.fillRect(5, 3, 2, 4);
          break;
        case 'lantern':
          ctx.fillRect(3, 3, 6, 7);
          ctx.fillRect(5, 1, 2, 10);
          ctx.fillStyle = light;
          ctx.fillRect(4, 4, 4, 4);
          ctx.fillStyle = '#a66043';
          ctx.fillRect(3, 2, 6, 1);
          ctx.fillRect(3, 9, 6, 1);
          break;
        case 'wind':
          ctx.fillRect(1, 4, 10, 1);
          ctx.fillRect(4, 7, 6, 1);
          ctx.fillStyle = light;
          ctx.fillRect(2, 4, 4, 1);
          break;
        case 'flake':
          ctx.fillRect(4, 5, 4, 3);
          ctx.fillStyle = light;
          ctx.fillRect(5, 4, 2, 4);
          ctx.fillRect(4, 5, 4, 2);
          break;
        default: // 井字光点用于暖光，尖头四芒用于天空冰晶。
          ctx.fillRect(5, 2, 2, 8);
          ctx.fillRect(2, 5, 8, 2);
          ctx.fillStyle = light;
          ctx.fillRect(4, 4, 4, 4);
          if (glyph === 'star') {
            ctx.fillRect(3, 3, 1, 1);
            ctx.fillRect(8, 3, 1, 1);
            ctx.fillRect(3, 8, 1, 1);
            ctx.fillRect(8, 8, 1, 1);
          }
          break;
      }
      transitionSprites.set(key, canvas);
      return canvas;
    }

    function transitionAccent(ctx, profile, progress, strength, seconds) {
      const crest = Math.sin(Math.PI * progress);
      ctx.fillStyle = profile.light;
      if (profile.accent === 'water' || profile.accent === 'gold') {
        ctx.globalAlpha = strength * .50;
        for (let i = 0; i < 7; i += 1) {
          const along = Math.floor(24 + (i * 11 + crest * 21) % 68);
          const x = i % 2 ? WIDTH - along - 14 : along;
          const y = Math.round(landscapeY(628 + i * 2.5));
          const span = Math.round(8 + crest * (5 + i) + Math.sin(seconds * 7 + i) * 3);
          ctx.fillRect(x, y, span, i % 3 ? 1 : 2);
        }
        return;
      }
      if (profile.accent === 'ice' || profile.accent === 'bank') {
        const along = Math.round(crest * 48);
        ctx.globalAlpha = strength * (profile.accent === 'ice' ? .52 : .37);
        for (let i = 0; i < 9; i += 1) {
          const x = (i * 9 + along) % 81;
          const y = Math.round(landscapeY(566 + i % 4 * 15));
          ctx.fillRect(x, y, 4 + i % 3, 1);
          ctx.fillRect(WIDTH - x - 5, y + 3, 5, 1);
        }
        return;
      }
      ctx.globalAlpha = strength * (profile.accent === 'heat' ? .30 : .34);
      for (let i = 0; i < 6; i += 1) {
        const dx = (i * 10 + crest * 40) % 60;
        const x = Math.round(i % 2 ? WIDTH - 25 - dx : 9 + dx);
        const y = Math.round((profile.accent === 'heat' ? 528 : 192) + i * 27 - crest * 21);
        ctx.fillRect(x, y, 9 + i % 3 * 4, 1);
        ctx.fillRect(x + 6, y + 2, 4, 1);
      }
    }

    function paintTermTransition(ctx, destinationIndex, seconds, progress) {
      const profile = termTransitionProfiles[destinationIndex];
      if (!profile || progress <= 0 || progress >= 1) return;
      const strength = Math.pow(Math.sin(Math.PI * progress), .72);
      const [top, bottom] = profile.band;
      const main = transitionSprite(profile.glyphs[0], profile.ink, profile.light);
      const alternate = transitionSprite(profile.glyphs[1], profile.ink, profile.light);
      const ring = profile.glyphs[1] === 'ring';
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      transitionAccent(ctx, profile, progress, strength, seconds);
      for (const [index, dot] of transitionSpecks.entries()) {
        const age = (progress - dot.start) / dot.duration;
        if (age <= 0 || age >= 1) continue;
        const lift = Math.sin(Math.PI * age);
        const sideways = dot.x * 63 + profile.wind * (age - .5)
          + Math.sin(age * 6 + dot.curl * 9) * (profile.curve || 0);
        const trackX = Math.max(3, Math.min(85, 13 + sideways));
        const edgeX = Math.round(dot.right ? WIDTH - trackX : trackX);
        const second = index % 3 === 1;
        const y = second && ring
          ? Math.round(landscapeY(628 + dot.y * 16))
          : Math.round(top + (bottom - top) * dot.y + profile.travel * (age - .42));
        const size = Math.round((second && ring ? 11 + age * 13 : 8 + dot.size * 8) * (.86 + .14 * lift));
        ctx.globalAlpha = strength * Math.pow(lift, .62) * (.66 + dot.size * .33);
        ctx.drawImage(second ? alternate : main, edgeX - Math.floor(size / 2), y - Math.floor(size / 2), size, size);
      }
      ctx.restore();
    }

    // One five-character line from each poem of the Dunhuang seasonal cycle.
    // Individual transcriptions are linked alongside the preview.
    const verseTranscription = 'https://www.shicile.com/detail/';
    const seasonalVerses = [
      ['残雪怯朝阳', '2810304814954'],
      ['雨水洗春容', '9060150157501'],
      ['桃花开蜀锦', '5540293673605'],
      ['梁间玄鸟语', '6640293677495'],
      ['杨柳先飞絮', '9380293699668'],
      ['山川黛色青', '3360303158203'],
      ['渐觉云峰好', '6370288657450'],
      ['田家私黍稷', '6410303191657'],
      ['相逢问蚕麦', '5710293692277'],
      ['处处闻蝉响', '9570293671660'],
      ['倏忽温风至', '9810184649742'],
      ['萤火照空时', '6110303194769'],
      ['凉吹暗迎秋', '940192708655'],
      ['风静草虫吟', '830293694222'],
      ['露沾蔬草白', '470192711378'],
      ['风色已高清', '8210293681774'],
      ['万里雁随阳', '7770303218109'],
      ['空天万里霜', '2090293630815'],
      ['轻冰渌水漫', '3100184649353'],
      ['长风响树枝', '280293674383'],
      ['看处乱霏霏', '4510293705114'],
      ['欢娱列绮筵', '4410303189323'],
      ['欢鹊垒新巢', '8460184648575'],
      ['梅柳待阳春', '1900293634705'],
    ];

    function smooth(value, start, end) {
      const ratio = Math.max(0, Math.min(1, (value - start) / (end - start)));
      return ratio * ratio * (3 - 2 * ratio);
    }

    function load(url, ready) {
      if (scene.complete && scene.naturalWidth && scene.getAttribute('src') === url) {
        ready();
        return;
      }
      scene.addEventListener('load', () => {
        palettes.clear();
        previews.clear();
        ready();
      }, { once: true });
      scene.src = url;
    }

    function paint(ctx, from, to, position, t, previewTop) {
      const moving = from !== to;
      const [color, land, weather] = moving ? entrance[to].map(range => smooth(position, ...range)) : [0, 0, 0];
      const a = artwork(from, previewTop === undefined);
      const b = moving ? artwork(to) : null;

      ctx.globalAlpha = 1;
      ctx.drawImage(a.sky, 0, 0);
      if (b) {
        ctx.globalAlpha = color;
        ctx.drawImage(b.sky, 0, 0);
      }
      ctx.globalAlpha = 1;

      paintUpperAir(ctx, terms[from], t, 1 - color);
      if (moving) paintUpperAir(ctx, terms[to], t, color);
      const townTop = landscapeY(DECORATION_Y);
      const townHeight = HEIGHT - townTop;
      ctx.globalAlpha = 1 - land;
      ctx.drawImage(a.town, 0, townTop, WIDTH, townHeight);
      if (b) {
        ctx.globalAlpha = land;
        ctx.drawImage(b.town, 0, townTop, WIDTH, townHeight);
      }
      ctx.globalAlpha = 1;

      const weatherState = weatherMix(from, to, weather);
      paintWeather(ctx, weatherState, t);
      paintWater(ctx, weatherState, t);
      paintCue(ctx, terms[from].cue, t, 1 - weather);
      if (moving) paintCue(ctx, terms[to].cue, t, weather);
      paintTermMotif(ctx, from, t, 1 - land, previewTop);
      if (moving) {
        paintTermMotif(ctx, to, t, land);
        paintTermTransition(ctx, to, t, position);
      }
    }

    function paintPreview(canvas, index) {
      if (!terms[index]) return;
      let preview = previews.get(index);
      if (!preview) {
        preview = layer(216, 112);
        const brush = preview.getContext('2d', { alpha: false });
        const scale = preview.width / WIDTH;
        const top = HEIGHT - preview.height / scale;
        brush.setTransform(scale, 0, 0, scale, 0, -top * scale);
        paint(brush, index, index, 0, 2.2, top);
        previews.set(index, preview);
      }
      canvas.width = preview.width;
      canvas.height = preview.height;
      canvas.getContext('2d').drawImage(preview, 0, 0);
    }

    return { WIDTH, HEIGHT, terms, load, paint, paintPreview, blockArt: term => tiles[Math.floor(term / 6)] || tiles[0],
      platform: Math.round(landscapeY(600)), verses: seasonalVerses.map(([line]) => line) };
  })();
  const STORAGE = 'song-town-challenge-v1';
  const GUIDE_STORAGE = 'song-town-challenge-guide-v1';
  const ATTEMPTS = 300; // Temporary playtest limit. Restore to 5 after testing.
  const SEASON_MS = 30_000;
  const LEGACY_SEASON_MS = 60_000;
  const SEASON_BLEND_MS = 1500;
  const FALL_MS = 300;
  const SETTLE_MS = 180;
  const SHAKE_MS = 260;
  const EDGE = 32;
  const DROP_GAP = 10 * EDGE;
  const HIGHEST_RELEASE_Y = 155;
  const CABLE_LENGTH = 4.75 * EDGE;
  const CABLE_ANGLE = Math.asin(1.5 * EDGE / CABLE_LENGTH);
  const FULL_TURN = Math.PI * 2;
  const FOUNDATION_EDGE = 66;
  const FIRST_SUPPORT = Object.freeze({ x: 0, width: FOUNDATION_EDGE / EDGE });
  const { WIDTH, HEIGHT, terms } = seasonal;
  const LAND_SOUNDS = {
    Perfect: 'challenge-perfect',
    Great: 'challenge-great',
    Good: 'challenge-good',
    Steady: 'challenge-land',
  };

  function landingGrade(offset) {
    const error = Math.abs(offset);
    return error <= .05 ? 'Perfect' : error <= .15 ? 'Great' : error <= .3 ? 'Good' : 'Steady';
  }

  const seasonCards = [
    { name: '春季', preview: 3 },
    { name: '夏季', preview: 9 },
    { name: '秋季', preview: 15 },
    { name: '冬季', preview: 20 },
  ];

  function pickerCard(name, preview, action, index, selected) {
    const pressed = action === 'term' ? ' aria-pressed="' + selected + '"' : '';
    return '<button class="st-challenge-choice" type="button" data-challenge-action="' + action
      + '" data-' + action + '-index="' + index + '" data-sfx="none"' + pressed + '>'
      + '<canvas width="216" height="112" data-term-preview="' + preview + '" aria-hidden="true"></canvas>'
      + '<span>' + name + '</span></button>';
  }

  function html() {
    return [
      '<section class="st-challenge" aria-label="挑战模式">',
      '  <header class="st-challenge-hud">',
      '    <output class="st-challenge-term" aria-label="当前节气">立春</output>',
      '    <span class="st-challenge-count"><strong>0</strong> 层</span>',
      '    <button class="st-challenge-pause" type="button" data-challenge-action="pause" data-sfx="none">暂停</button>',
      '    <button class="st-challenge-settings" type="button" data-challenge-action="settings" aria-label="设置"><span class="gear-icon" aria-hidden="true"></span></button>',
      '  </header>',
      '  <div class="st-challenge-stage">',
      '    <button type="button" class="st-challenge-field" data-challenge-action="drop" data-sfx="none" aria-label="落下木块">',
      '      <canvas width="300" height="650" aria-hidden="true"></canvas>',
      '    </button>',
      '    <span class="st-challenge-ink" aria-hidden="true"><span></span><b>节气</b></span>',
      '    <span class="st-challenge-verse" aria-hidden="true"></span>',
      '    <output class="st-challenge-feedback" role="status" aria-atomic="true"></output>',
      '    <p class="st-challenge-guide" role="status" hidden>点击屏幕，方块落下</p>',
      '    <div class="st-challenge-modal">',
      '      <section class="st-challenge-card st-challenge-setup" aria-labelledby="st-challenge-title">',
      '        <h2 id="st-challenge-title">选择季节</h2>',
      '        <div class="st-challenge-records"><span>历史最高 <b data-challenge-stat="best">0</b> 层</span><span>今日剩余 <b data-challenge-stat="remaining"></b> 次</span></div>',
      '        <div class="st-challenge-choices" role="group" aria-labelledby="st-challenge-title"></div>',
      '        <p class="st-challenge-no-attempts" hidden>今日次数已用完</p>',
      '        <div class="st-challenge-picker-actions">',
      '          <button class="st-challenge-link" type="button" data-challenge-action="back" data-sfx="none">返回</button>',
      '          <button class="st-challenge-link" type="button" data-challenge-action="back-season" data-sfx="none" hidden>返回四季</button>',
      '          <button class="st-challenge-primary" type="button" data-challenge-action="start" data-sfx="none" hidden>开始挑战</button>',
      '          <button class="st-challenge-primary" type="button" data-challenge-action="resume" data-sfx="none" hidden>继续挑战</button>',
      '        </div>',
      '      </section>',
      '      <section class="st-challenge-card st-challenge-break" aria-label="挑战暂停" hidden>',
      '        <h2>挑战暂停</h2>',
      '        <p>当前层数 <b data-challenge-stat="height"></b></p>',
      '        <button class="st-challenge-primary" type="button" data-challenge-action="resume" data-sfx="none">继续挑战</button>',
      '        <div class="st-challenge-actions">',
      '          <button class="st-challenge-link" type="button" data-challenge-action="back" data-sfx="none">返回</button>',
      '          <button class="st-challenge-link" type="button" data-challenge-action="retire" data-sfx="none">结算本局</button>',
      '        </div>',
      '      </section>',
      '      <section class="st-challenge-card st-challenge-result" aria-labelledby="st-challenge-result-title" hidden>',
      '        <h2 id="st-challenge-result-title">本局结算</h2>',
      '        <output class="st-challenge-result-height"><strong data-challenge-stat="result"></strong> 层</output>',
      '        <div class="st-challenge-records"><span>今日剩余 <b data-challenge-stat="remaining"></b> 次</span><span>最高 <b data-challenge-stat="best"></b> 层</span></div>',
      '        <button class="st-challenge-primary" type="button" data-challenge-action="again" data-sfx="none">再挑战</button>',
      '        <button class="st-challenge-link" type="button" data-challenge-action="back" data-sfx="none">返回</button>',
      '      </section>',
      '    </div>',
      '  </div>',
      '</section>',
    ].join('\n');
  }

  function dayKey() {
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }

  function wholeNumber(value) {
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  function validTerm(value, fallback) {
    return Number.isInteger(value) && terms[value] ? value : fallback;
  }

  function savedChallenge() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE) || '{}');
      const history = Object.fromEntries(Object.entries(saved.history || {}).filter(
        ([day, used]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isSafeInteger(used) && used >= 0,
      ));
      return { history, best: wholeNumber(saved.best), run: restoreRun(saved.run) };
    } catch {
      return { history: {}, best: 0, run: null };
    }
  }

  function restoreRun(candidate) {
    if (!candidate || !terms[candidate.start] || !Number.isFinite(candidate.elapsed)
        || !Number.isFinite(candidate.swing) || !Number.isFinite(candidate.phaseTime)
        || !['swing', 'fall', 'settle'].includes(candidate.phase)
        || !Array.isArray(candidate.pieces) || !candidate.pieces.every(piece => Number.isFinite(piece?.x))) return null;

    // Older saves contain cut pieces. Keep their centers and score, and show
    // each restored block at full width using the current placement rule.
    // Keep the active play clock for physics and weather motion. Convert
    // only a legacy save's position within the solar-term cycle.
    const seasonOffset = Number.isFinite(candidate.seasonOffset) ? candidate.seasonOffset
      : candidate.elapsed * (SEASON_MS / LEGACY_SEASON_MS - 1);
    const run = {
      ...candidate,
      seasonOffset,
      pieces: candidate.pieces.map(piece => ({ x: piece.x, width: 1, term: validTerm(piece.term, candidate.start) })),
      swayTime: Number.isFinite(candidate.swayTime) ? candidate.swayTime : candidate.elapsed,
      swing: candidate.pendulum ? candidate.swing : legacySwingPhase(candidate.swing),
      pendulum: true,
      impact: Number.isFinite(candidate.impact?.time) && Number.isFinite(candidate.impact?.offset)
        ? candidate.impact : null,
      stress: 0,
    };
    run.blockTerm = validTerm(candidate.blockTerm, seasonAt(run.start, seasonElapsed(run)).to);
    for (let index = 0; index < run.pieces.length; index += 1) {
      run.stress += Math.abs(run.pieces[index].x - (run.pieces[index - 1] || FIRST_SUPPORT).x);
    }
    if (run.phase === 'fall') {
      const center = candidate.landing?.moving?.x;
      if (!Number.isFinite(center)) return null;
      const support = supportOf(run);
      const offset = center - support.x;
      const left = candidate.pendulum && Number.isFinite(candidate.landing.releaseLeft)
        ? candidate.landing.releaseLeft : towerLayout(run).centeredLeft + Math.round(offset * EDGE);
      const angle = Number.isFinite(candidate.landing.angle) ? candidate.landing.angle : 0;
      run.landing = { ...landingFor(support, offset, validTerm(candidate.landing.moving.term, run.blockTerm)), releaseLeft: left, angle };
    } else if (run.phase === 'settle') {
      const accepted = run.pieces.at(-1);
      if (!accepted) return null;
      const previous = run.pieces.at(-2) || FIRST_SUPPORT;
      run.landing = { accepted, offset: accepted.x - previous.x };
    } else {
      run.landing = null;
      if (!run.pieces.length && !Number.isFinite(candidate.swayTime)) run.swing = 0;
    }
    return run;
  }

  function legacySwingPhase(value) {
    const phase = (value % 6 + 6) % 6;
    const offset = phase <= 3 ? phase - 1.5 : 4.5 - phase;
    const angle = Math.asin(offset * EDGE / CABLE_LENGTH);
    const radians = Math.asin(Math.max(-1, Math.min(1, angle / CABLE_ANGLE)));
    return phase <= 3 ? radians : Math.PI - radians;
  }

  function supportOf(run) {
    return run?.pieces.at(-1) || FIRST_SUPPORT;
  }

  function landingFor(support, offset, term) {
    const moving = { x: support.x + offset, width: 1, term };
    const overlaps = Math.abs(offset) < (support.width + moving.width) / 2;
    return { moving, accepted: overlaps ? moving : null, offset };
  }

  function settleDuration(landing) {
    return Math.abs(landing.offset) > .05 ? SHAKE_MS : SETTLE_MS;
  }

  function seasonElapsed(run) {
    return Math.max(0, run.elapsed + run.seasonOffset);
  }

  function seasonAt(start, elapsed) {
    const changes = Math.floor(elapsed / SEASON_MS);
    const to = (start + changes) % terms.length;
    const since = elapsed % SEASON_MS;
    if (!changes || since >= SEASON_BLEND_MS) return { from: to, to, fraction: 0 };
    return { from: (to + terms.length - 1) % terms.length, to, fraction: since / SEASON_BLEND_MS };
  }

  function cameraFloor(levels) {
    const highestSupportY = HIGHEST_RELEASE_Y + EDGE + DROP_GAP;
    return Math.max(seasonal.platform, levels * EDGE + highestSupportY);
  }

  function smoothStep(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function towerLayout(run) {
    const pieces = run?.pieces || [];
    const phase = run?.phase;
    const count = pieces.length;
    const settling = phase === 'settle' ? smoothStep(run.phaseTime / settleDuration(run.landing)) : 1;
    const focus = (count > 1 ? pieces[count - 1].x : 0) * settling
      + (count > 2 ? pieces[count - 2].x : 0) * (1 - settling);
    const floor = cameraFloor(count) * settling + cameraFloor(count - 1) * (1 - settling);
    const geometry = window.SongTownTowerMotion.layout(run, {
      edge:EDGE, width:WIDTH, viewHeight:HEIGHT, foundationWidth:FOUNDATION_EDGE, floor, focus, settling,
    });
    const {blocks, foundationLeft, support, previousTop} = geometry;
    const supportY = phase === 'settle' ? previousTop.y * (1 - settling) + support.y * settling : support.y;
    const releaseY = supportY - EDGE - DROP_GAP;
    const centeredLeft = support.x - EDGE / 2;
    const loadingOffset = phase === 'settle' ? run.landing.offset * EDGE * (1 - settling) : 0;
    const rigLeft = WIDTH / 2 - focus * EDGE + (pieces.at(-1)?.x || 0) * EDGE - EDGE / 2 - loadingOffset;
    return { floor, foundationLeft, releaseY, blocks, centeredLeft, rigLeft };
  }

  function paintTower(ctx, run) {
    const phase = run?.phase;
    const { floor, foundationLeft, releaseY, blocks, centeredLeft, rigLeft } = towerLayout(run);
    const neutralPivotY = releaseY + EDGE / 2 - CABLE_LENGTH;
    const beamY = neutralPivotY - 7;
    const box = (ink, x, y, width, height) => {
      ctx.fillStyle = ink;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
    };
    const drawLoose = (left, y, angle, opacity = 1, term = run?.blockTerm ?? 0) => {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(left + EDGE / 2, y + EDGE / 2);
      ctx.rotate(angle);
      ctx.drawImage(seasonal.blockArt(term), -EDGE / 2, -EDGE / 2, EDGE, EDGE);
      ctx.restore();
    };

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    box('#4f3224', 50, beamY, 200, 8);
    box('#bc8d64', 52, beamY + 2, 196, 2);
    box('#e1c5a1', 52, beamY + 3, 3, 3);
    box('#e1c5a1', 245, beamY + 3, 3, 3);
    if (floor < HEIGHT) {
      box('#493b32', foundationLeft, floor, FOUNDATION_EDGE, 12);
      box('#a4967d', foundationLeft + 2, floor + 2, FOUNDATION_EDGE - 4, 8);
      box('#d7c3a2', foundationLeft + 6, floor, FOUNDATION_EDGE - 12, 2);
      box('#655649', foundationLeft + 20, floor + 3, 1, 7);
      box('#655649', foundationLeft + 42, floor + 3, 1, 7);
    }
    for (const {x, y, angle, term} of blocks) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.drawImage(seasonal.blockArt(term), -EDGE / 2, -EDGE, EDGE, EDGE);
      ctx.restore();
    }

    if (phase === 'fall' && run.phaseTime < FALL_MS) {
      const t = run.phaseTime / FALL_MS;
      drawLoose(run.landing.releaseLeft, releaseY + DROP_GAP * t * t, run.landing.angle * (1 - smoothStep(t)), 1, run.landing.moving.term);
    }

    // The empty hook draws up, meets a fresh block and returns to full length
    // before the next release becomes available. Its swing never resets.
    const cycleTime = phase === 'fall' ? run.phaseTime
      : phase === 'settle' ? FALL_MS + run.phaseTime : FALL_MS + SETTLE_MS;
    const lift = EDGE * .65 * smoothStep(cycleTime / 170) * (1 - smoothStep((cycleTime - 180) / 240));
    const cable = CABLE_LENGTH - lift;
    const swing = run?.swing ?? -.44;
    const pendulum = window.SongTownMotion.pendulum(swing, cable, CABLE_ANGLE);
    const left = rigLeft + pendulum.x;
    const carriedY = releaseY - lift;
    const pivotX = rigLeft + EDGE / 2;
    // The pulley offsets the vertical part of the arc to keep the drop height fixed.
    const pivotY = neutralPivotY + cable - pendulum.y;
    const angle = -.56 * pendulum.angle;
    const knotX = left + EDGE / 2 + Math.sin(angle) * (EDGE / 2 - 2);
    const knotY = carriedY + EDGE / 2 - Math.cos(angle) * (EDGE / 2 - 2);
    box('#785943', pivotX - 4, neutralPivotY - 1, 8, 17);
    box('#bf9f79', pivotX - 1, neutralPivotY, 2, 14);
    box('#e1b782', pivotX - 3, pivotY - 2, 6, 4);
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(knotX, knotY);
    ctx.strokeStyle = '#513b2d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pivotX - .5, pivotY);
    ctx.lineTo(knotX - .5, knotY);
    ctx.strokeStyle = '#ac9476';
    ctx.lineWidth = 1;
    ctx.stroke();
    const opacity = smoothStep((cycleTime - 270) / 150);
    if (opacity > 0) drawLoose(left, carriedY, angle, opacity);

    ctx.save();
    ctx.translate(knotX, knotY);
    ctx.rotate(angle);
    box('#513b2d', -2, -2, 4, 7);
    box('#513b2d', -2, 4, 7, 3);
    box('#513b2d', 3, 1, 2, 4);
    box('#c39a62', 0, -1, 1, 6);
    box('#c39a62', 0, 5, 4, 1);
    ctx.restore();
    ctx.restore();
    if (run && phase === 'swing') return { offset: (left - centeredLeft) / EDGE, left, angle, swing, swayTime: run.swayTime };
    return null;
  }

  function mount({ root, onBack, onSettings, onState }) {
    root.classList.add('st-challenge-root');
    root.innerHTML = html();
    const playSound = cue => window.SongTownSfx?.play(cue);
    const field = root.querySelector('.st-challenge-field');
    const canvas = field.querySelector('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    const modal = root.querySelector('.st-challenge-modal');
    const setup = root.querySelector('.st-challenge-setup');
    const pause = root.querySelector('.st-challenge-break');
    const result = root.querySelector('.st-challenge-result');
    const setupStart = setup.querySelector('[data-challenge-action="start"]');
    const resumeButton = setup.querySelector('[data-challenge-action="resume"]');
    const setupBack = setup.querySelector('[data-challenge-action="back"]');
    const seasonBack = setup.querySelector('[data-challenge-action="back-season"]');
    const setupTitle = setup.querySelector('#st-challenge-title');
    const gallery = setup.querySelector('.st-challenge-choices');
    const hud = root.querySelector('.st-challenge-hud');
    const pauseButton = root.querySelector('[data-challenge-action="pause"]');
    const currentTerm = root.querySelector('.st-challenge-term');
    const currentHeight = root.querySelector('.st-challenge-count strong');
    const ink = root.querySelector('.st-challenge-ink span');
    const verse = root.querySelector('.st-challenge-verse');
    const feedback = root.querySelector('.st-challenge-feedback');
    const guide = root.querySelector('.st-challenge-guide');
    let feedbackAnimation = null;
    let guideTimer;
    const saved = savedChallenge();
    const history = saved.history;
    let best = saved.best;
    let run = saved.run;
    let guidePending = !run && best === 0 && !Object.values(history).some(used => used > 0);
    try { if (localStorage.getItem(GUIDE_STORAGE) === 'seen') guidePending = false; } catch {}
    let selectedSeason = null;
    let chosen = null;
    let renderedPickerSeason;
    let previewReady = false;
    let screen = 'setup';
    let showing = false;
    let raf = 0;
    let lastTick = null;
    let lastPaint = -Infinity;
    let resultHeight = 0;
    let lastResult = null;
    let renderedHudText;
    let renderedHudSetup;
    let renderedTerm = -1;
    let renderedCount = -1;
    let renderedDropPose = null;

    const assets = window.songPrototypeAssets || {};
    seasonal.load(assets.seasonBackground || 'assets/solar-river-town.webp', () => {
      previewReady = true;
      paintPicker();
      if (showing) draw();
    });

    function paintPicker() {
      if (!previewReady || gallery.hidden || !showing || screen !== 'setup') return;
      for (const preview of gallery.querySelectorAll('[data-term-preview]')) {
        seasonal.paintPreview(preview, Number(preview.dataset.termPreview));
      }
    }

    function updatePicker(attempts) {
      const picking = !run && attempts > 0;
      const pickingTerm = picking && selectedSeason !== null;
      setupTitle.textContent = pickingTerm ? seasonCards[selectedSeason].name + '节气' : picking ? '选择季节' : '挑战模式';
      gallery.hidden = !picking;
      setupBack.hidden = pickingTerm;
      seasonBack.hidden = !pickingTerm;
      setupStart.hidden = !pickingTerm;
      setupStart.disabled = chosen === null || !pickingTerm;
      setupStart.textContent = chosen === null ? '开始挑战' : '以' + terms[chosen].name + '开始';
      resumeButton.hidden = !run;
      setup.querySelector('.st-challenge-no-attempts').hidden = Boolean(run) || attempts > 0;
      if (!picking || screen !== 'setup') return;

      if (renderedPickerSeason !== selectedSeason) {
        renderedPickerSeason = selectedSeason;
        const firstTerm = selectedSeason * 6;
        gallery.innerHTML = (pickingTerm
          ? terms.slice(firstTerm, firstTerm + 6).map(({name}, offset) => {
            const index = firstTerm + offset;
            return pickerCard(name, index, 'term', index, index === chosen);
          })
          : seasonCards.map(({name, preview}, index) => pickerCard(name, preview, 'season', index))
        ).join('');
        paintPicker();
      }
      if (pickingTerm) {
        for (const card of gallery.querySelectorAll('[data-term-index]')) {
          card.setAttribute('aria-pressed', String(Number(card.dataset.termIndex) === chosen));
        }
      }
    }

    function remaining() {
      return Math.max(0, ATTEMPTS - (history[dayKey()] || 0));
    }

    function refreshProgress() {
      const latest = savedChallenge();
      for (const [day, used] of Object.entries(latest.history)) {
        history[day] = Math.max(history[day] || 0, used);
      }
      best = Math.max(best, latest.best);
    }

    function persist() {
      try {
        refreshProgress();
        window.localStorage.setItem(STORAGE, JSON.stringify({ history, best, run }));
      } catch {
        // The current session remains playable if browser storage is blocked.
      }
    }

    function record(name, value) {
      for (const target of root.querySelectorAll('[data-challenge-stat="' + name + '"]')) {
        target.textContent = String(value);
      }
    }

    function visibleRun() {
      if (screen === 'setup') return null;
      return screen === 'result' ? lastResult : run;
    }

    function updateControls() {
      onState?.(screen);
      if (screen !== 'play') clearFeedback();
      if (screen !== 'play') hideGuide();
      modal.hidden = screen === 'play';
      setup.hidden = screen !== 'setup';
      pause.hidden = screen !== 'pause';
      result.hidden = screen !== 'result';
      const inSetup = screen === 'setup';
      hud.classList.toggle('st-challenge-hud--setup', inSetup);
      pauseButton.hidden = inSetup;
      currentHeight.parentElement.hidden = inSetup;
      const attempts = remaining();
      updatePicker(attempts);
      pauseButton.disabled = !['pause', 'play'].includes(screen);
      pauseButton.textContent = screen === 'pause' ? '继续' : '暂停';
      field.disabled = screen !== 'play';
      record('best', best);
      record('remaining', attempts);
      record('height', run?.pieces.length || 0);
      record('result', resultHeight);
      updatePlayControls();
    }

    function updatePlayControls() {
      const active = screen === 'play' && run?.phase === 'swing';
      field.disabled = !active;
      field.setAttribute('aria-disabled', String(!active));
    }

    function hideGuide() {
      clearTimeout(guideTimer);
      guide.hidden = true;
    }

    function showGuide() {
      if (!guidePending) return;
      guidePending = false;
      try { localStorage.setItem(GUIDE_STORAGE, 'seen'); } catch {}
      guide.hidden = false;
      guideTimer = setTimeout(hideGuide, 4000);
    }

    function clearFeedback() {
      if (feedbackAnimation) {
        feedbackAnimation.onfinish = null;
        feedbackAnimation.cancel();
        feedbackAnimation = null;
      }
      feedback.textContent = '';
    }

    function showFeedback(grade, contactY) {
      clearFeedback();
      feedback.style.top = `${Math.min(78, (contactY - 46) / HEIGHT * 100)}%`;
      const word = grade === 'Great' ? 'Good' : grade;
      feedback.dataset.grade = word.toLowerCase();
      feedback.textContent = word;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const animation = feedback.animate(reduced ? [{opacity:1},{opacity:1,offset:.7},{opacity:0}] : [
        {opacity:0,transform:'translate3d(-50%,4px,0)'},
        {opacity:1,transform:'translate3d(-50%,0,0)',offset:.15},
        {opacity:1,transform:'translate3d(-50%,0,0)',offset:.65},
        {opacity:0,transform:'translate3d(-50%,-6px,0)'},
      ], {duration:360,easing:'ease-out',fill:'forwards'});
      feedbackAnimation = animation;
      animation.onfinish = () => { if (feedbackAnimation === animation) clearFeedback(); };
    }

    function resizeCanvas(bounds = canvas.getBoundingClientRect()) {
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(WIDTH, Math.round(bounds.width * dpr));
      const height = Math.max(HEIGHT, Math.round(bounds.height * dpr));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    }

    function draw() {
      ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const game = visibleRun();
      const elapsed = game?.elapsed ?? 0;
      const season = seasonAt(game?.start ?? run?.start ?? chosen ?? seasonCards[selectedSeason]?.preview ?? 0,
        game ? seasonElapsed(game) : 0);
      seasonal.paint(ctx, season.from, season.to, season.fraction, elapsed / 1000);
      renderedDropPose = paintTower(ctx, game);
      const shownTerm = season.fraction < .25 ? season.from : season.to;
      const inSetup = screen === 'setup';
      const hudText = inSetup && chosen === null ? '节气挑战' : terms[shownTerm].name;
      if (renderedHudText !== hudText || renderedHudSetup !== inSetup) {
        renderedHudText = hudText;
        renderedHudSetup = inSetup;
        currentTerm.textContent = hudText;
        currentTerm.setAttribute('aria-label', inSetup ? (chosen === null ? '挑战模式' : '开局节气') : '当前节气');
      }
      if (renderedTerm !== shownTerm) {
        renderedTerm = shownTerm;
        ink.textContent = terms[shownTerm].name;
        verse.textContent = seasonal.verses[shownTerm];
        const color = shownTerm === 21 ? '#fff0cf' : ['#2d5243', '#2d5559', '#634a33', '#434c66'][Math.floor(shownTerm / 6)];
        ink.parentElement.style.color = color;
        verse.style.color = color;
        if (game && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          for (const element of [ink, verse]) {
            element.getAnimations().forEach(animation => animation.cancel());
            element.animate([
              { clipPath: 'inset(0 0 100% 0)', opacity: .35 },
              { clipPath: 'inset(0 0 0 0)', opacity: 1 },
            ], { duration: element === verse ? 720 : 525, easing: 'ease-out' });
          }
        }
      }
      const count = screen === 'result' ? resultHeight : screen === 'setup' ? 0 : run?.pieces.length || 0;
      if (renderedCount !== count) {
        renderedCount = count;
        currentHeight.textContent = String(count);
      }
    }

    function stopClock() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTick = null;
      lastPaint = -Infinity;
    }

    function settleGame(cue) {
      lastResult = run;
      resultHeight = run?.pieces.length || 0;
      best = Math.max(best, resultHeight);
      run = null;
      screen = 'result';
      stopClock();
      persist();
      playSound(cue);
      updateControls();
      draw();
    }

    function nextPiece() {
      run.phase = 'swing';
      run.phaseTime = 0;
      run.landing = null;
      run.blockTerm = seasonAt(run.start, seasonElapsed(run)).to;
      persist();
      updatePlayControls();
    }

    function advance(milliseconds) {
      run.elapsed += milliseconds;
      const height = run.pieces.length;
      // Keep the opening pace for 50 levels, then add only 4% per 50 levels.
      // The cap keeps even very tall towers within a playable 2.43 s cycle.
      const speed = FULL_TURN / 3.4 * (1 + Math.min(10, Math.floor(height / 50)) * .04);
      run.swing = (run.swing + milliseconds * speed / 1000) % FULL_TURN;
      if (run.phase === 'swing') {
        run.swayTime += milliseconds;
        return;
      }
      run.phaseTime += milliseconds;
      if (run.phase === 'fall') {
        run.swayTime += milliseconds - Math.max(0, run.phaseTime - FALL_MS);
        if (run.phaseTime < FALL_MS) return;
        const { releaseLeft, angle, moving } = run.landing;
        const { centeredLeft, releaseY } = towerLayout(run);
        run.landing = { ...landingFor(supportOf(run), (releaseLeft - centeredLeft) / EDGE, moving.term), releaseLeft, angle };
        if (!run.landing.accepted) {
          settleGame('challenge-miss');
          return;
        }
        run.pieces.push(run.landing.accepted);
        run.stress += Math.abs(run.landing.offset);
        run.impact = { time: run.swayTime, offset: run.landing.offset };
        const grade = landingGrade(run.landing.offset);
        const breaksRecord = height > 0 && height === run.recordTarget && height === best;
        playSound(height === 0 ? 'challenge-base' : breaksRecord ? 'challenge-record' : LAND_SOUNDS[grade]);
        showFeedback(grade, releaseY + DROP_GAP);
        best = Math.max(best, run.pieces.length);
        run.phase = 'settle';
        run.phaseTime -= FALL_MS;
        run.swayTime += run.phaseTime;
        persist();
        updatePlayControls();
      } else {
        run.swayTime += milliseconds;
      }
      if (run.phase === 'settle' && run.phaseTime >= settleDuration(run.landing)) nextPiece();
    }

    function frame(timestamp) {
      raf = 0;
      if (!showing || screen !== 'play') return;
      if (lastTick !== null) {
        const previousTerm = Math.floor(seasonElapsed(run) / SEASON_MS);
        advance(Math.max(0, timestamp - lastTick));
        if (screen === 'play' && Math.floor(seasonElapsed(run) / SEASON_MS) !== previousTerm) playSound('challenge-season');
      }
      if (screen !== 'play') return;
      lastTick = timestamp;
      if (timestamp - lastPaint >= 30 || (run.phase === 'swing' && !renderedDropPose)) {
        draw();
        lastPaint = timestamp;
      }
      raf = requestAnimationFrame(frame);
    }

    function startClock() {
      stopClock();
      if (showing && screen === 'play') raf = requestAnimationFrame(frame);
    }

    function begin() {
      refreshProgress();
      if (screen !== 'setup' || run || chosen === null || remaining() <= 0) return;
      const day = dayKey();
      history[day] = (history[day] || 0) + 1;
      run = {
        start: chosen, elapsed: 0, seasonOffset: 0, swing: Math.random() < .5 ? 0 : Math.PI,
        swayTime: 0, stress: 0, pendulum: true, impact: null,
        recordTarget: best,
        phase: 'swing', phaseTime: 0, pieces: [], landing: null, blockTerm: chosen,
      };
      nextPiece();
      screen = 'play';
      playSound('challenge-start');
      updateControls();
      showGuide();
      draw();
      startClock();
    }

    function pauseGame(manual = false) {
      if (screen !== 'play' || !run) return;
      screen = 'pause';
      stopClock();
      persist();
      if (manual) playSound('pause');
      updateControls();
    }

    function resumeGame() {
      if (!run) return;
      screen = 'play';
      playSound('resume');
      updateControls();
      draw();
      startClock();
    }

    function drop() {
      if (screen !== 'play' || run.phase !== 'swing') return;
      hideGuide();
      if (!renderedDropPose) draw();
      const { offset, left, angle, swing, swayTime } = renderedDropPose;
      run.landing = { ...landingFor(supportOf(run), offset, run.blockTerm), releaseLeft: left, angle };
      run.swing = swing;
      run.swayTime = swayTime;
      run.phase = 'fall';
      run.phaseTime = 0;
      playSound('challenge-drop');
      persist();
      updatePlayControls();
      draw();
    }

    function hide() {
      clearFeedback();
      if (screen === 'play') pauseGame();
      showing = false;
      stopClock();
      root.hidden = true;
    }

    function show() {
      root.hidden = false;
      showing = true;
      resizeCanvas();
      screen = 'setup';
      selectedSeason = null;
      chosen = null;
      refreshProgress();
      updateControls();
      draw();
    }

    root.addEventListener('click', event => {
      const control = event.target.closest('[data-challenge-action]');
      const action = control?.dataset.challengeAction;
      if (screen === 'setup' && !run && remaining() > 0) {
        if (action === 'season') {
          selectedSeason = Number(control.dataset.seasonIndex);
          chosen = null;
          playSound('select-term');
          updatePicker(remaining());
          gallery.querySelector('button')?.focus({ preventScroll: true });
          draw();
        }
        if (action === 'term') {
          chosen = Number(control.dataset.termIndex);
          playSound('select-term');
          updatePicker(remaining());
          draw();
        }
        if (action === 'back-season') {
          const previousSeason = selectedSeason;
          selectedSeason = null;
          chosen = null;
          playSound('menu-back');
          updatePicker(remaining());
          gallery.querySelector('[data-season-index="' + previousSeason + '"]')?.focus({ preventScroll: true });
          draw();
        }
      }
      if (action === 'start') begin();
      if (action === 'drop') drop();
      if (action === 'resume') resumeGame();
      if (action === 'pause') screen === 'pause' ? resumeGame() : pauseGame(true);
      if (action === 'settings') { pauseGame(); onSettings?.(); }
      if (action === 'retire' && screen === 'pause') settleGame('challenge-finish');
      if (action === 'again') {
        screen = 'setup';
        selectedSeason = null;
        chosen = null;
        playSound('challenge-retry');
        updateControls();
        draw();
      }
      if (action === 'back') {
        playSound('menu-back');
        hide();
        onBack?.();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseGame();
      else if (showing) {
        refreshProgress();
        updateControls();
      }
    });
    window.addEventListener('focus', () => {
      if (!showing) return;
      refreshProgress();
      updateControls();
    });
    new ResizeObserver(entries => {
      if (showing) { resizeCanvas(entries[0].contentRect); draw(); }
    }).observe(canvas);
    window.addEventListener('resize', () => { if (showing) { resizeCanvas(); draw(); } });
    window.addEventListener('pagehide', () => {
      if (run) persist();
    });
    root.hidden = true;
    return { show, hide };
  }

  window.SongTownChallenge = { mount };
})();
