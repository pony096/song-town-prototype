function makeRiverTerrain(plan, {canvas = document.createElement('canvas'), activeRegions, deferPlanting = false, deferWater = false} = {}) {
  const tile = plan.phoneDistricts ? 56 : 64;
  const insets = {left: 2, top: 3, right: 2, bottom: 3};
  const minX = -insets.left;
  const minY = -insets.top;
  const maxX = plan.width + insets.right;
  const maxY = plan.height + insets.bottom;
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  canvas.width = spanX * tile;
  canvas.height = spanY * tile;
  canvas.worldInsets = insets;
  const ctx = canvas.getContext('2d', {alpha: deferWater});
  ctx.translate(-minX * tile, -minY * tile);
  const inside = (x, y, rect) => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
  const cache = new Map();

  function noise(x, y, salt = 0) {
    let n = Math.imul(x + 9179, 73856093) ^ Math.imul(y + 72413, 19349663) ^ Math.imul(salt + 469, 83492791);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function isEdgePark(x, y) {
    if (plan.phoneDistricts) return false;
    if (y < 0) {
      if (y === -1) return (x >= -1 && x <= 7) || (x >= 22 && x <= 30);
      if (y === -2) return (x >= 0 && x <= 7) || (x >= 24 && x <= 30);
      return (x >= 2 && x <= 5) || (x >= 25 && x <= 28);
    }
    if (y >= 36) return y === 36 ? x >= 4 && x <= 17 : y === 37 ? x >= 6 && x <= 16 : x >= 8 && x <= 14;
    if (x < 0) return (y >= 0 && y <= 10) || (y >= 14 && y <= 17);
    return x >= 30 && ((y >= 0 && y <= 7) || (x === 30 && y >= 14 && y <= 20));
  }

  function kind(x, y) {
    if (x < minX || x >= maxX || y < minY || y >= maxY) return 1;
    const id = (y - minY) * spanX + x - minX;
    if (cache.has(id)) return cache.get(id);
    const inMap = x >= 0 && x < plan.width && y >= 0 && y < plan.height;
    const result = (inMap ? plan.waterAt(x, y) : !isEdgePark(x, y)) ? 1
      : plan.plots.some(plot => inside(x, y, plot)) ? 3
      : plan.roads.some(road => inside(x, y, road)) ? 2 : 0;
    cache.set(id, result);
    return result;
  }

  function fill(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function makePattern(name, scale, mirror = true) {
    const [sx, sy, w, h] = songTextureRects[name];
    const patch = document.createElement('canvas');
    patch.width = w * (mirror ? 2 : 1);
    patch.height = h * (mirror ? 2 : 1);
    const painter = patch.getContext('2d');
    for (let row = 0; row < (mirror ? 2 : 1); row += 1) {
      for (let col = 0; col < (mirror ? 2 : 1); col += 1) {
        painter.setTransform(col ? -1 : 1, 0, 0, row ? -1 : 1, col ? 2 * w : 0, row ? 2 * h : 0);
        painter.drawImage(songTextureImage, sx, sy, w, h, 0, 0, w, h);
      }
    }
    const pattern = ctx.createPattern(patch, 'repeat');
    pattern.setTransform(new DOMMatrix().scale(scale));
    return pattern;
  }

  const mapPixels = [minX * tile, minY * tile, canvas.width, canvas.height];
  const aqua = makePattern('water', 1.72);
  const aquaGlints = makePattern('waterAlt', 1.39);
  // Share the river's world-space patterns with the viewport so zooming out
  // reveals more of the same water instead of a solid letterbox color.
  canvas.paintWater = (painter, {x, y, w, h}) => {
    painter.save();
    painter.scale(1 / tile, 1 / tile);
    const bounds = [x * tile, y * tile, w * tile, h * tile];
    painter.fillStyle = aqua;
    painter.fillRect(...bounds);
    painter.globalAlpha = .29;
    painter.fillStyle = aquaGlints;
    painter.fillRect(...bounds);
    painter.globalAlpha = 1;
    const drift = painter.createLinearGradient(-80, 0, 1410, 1830);
    drift.addColorStop(0, '#02294837');
    drift.addColorStop(.32, '#0c577c13');
    drift.addColorStop(.64, '#78d7b92a');
    drift.addColorStop(1, '#00465e22');
    painter.fillStyle = drift;
    painter.fillRect(...bounds);
    painter.restore();
  };
  if (!deferWater) {
    ctx.save();
    ctx.scale(tile, tile);
    canvas.paintWater(ctx, {x:minX, y:minY, w:spanX, h:spanY});
    ctx.restore();
  }

  const crossingAt = (x, y) => plan.bridges.some(bridge => inside(x, y, bridge));
  const hardEdge = (x, y) => [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([dx, dy]) => {
    const type = kind(x + dx, y + dy);
    return type === 2 || type === 3 || crossingAt(x + dx, y + dy);
  });
  const coasts = traceSongCoast({left: minX, right: maxX, top: minY, bottom: maxY},
    (x, y) => kind(x, y) === 1, hardEdge);
  const land = new Path2D();
  for (const {points} of coasts) {
    land.moveTo(points[0].x * tile, points[0].y * tile);
    for (const point of points.slice(1)) land.lineTo(point.x * tile, point.y * tile);
    land.closePath();
  }
  const sod = makePattern('grass', 1.63);
  const sodAlt = makePattern('grassAlt', 1.22);
  ctx.save();
  ctx.clip(land, 'evenodd');
  fill(sod, ...mapPixels);
  ctx.globalAlpha = .48;
  fill(sodAlt, ...mapPixels);
  ctx.globalAlpha = 1;
  for (let y = minY; y < maxY; y += 1) {
    for (let x = minX; x < maxX; x += 1) {
      if (kind(x, y) !== 0) continue;
      const light = Math.sin(x * .35 + y * .66) + Math.cos(y * .48 - x * .76);
      const grade = light > .34 ? '#d5d87c25' : '#0b3c1a20';
      const gradient = ctx.createRadialGradient((x + .52) * tile, (y + .54) * tile, 0,
        (x + .52) * tile, (y + .54) * tile, tile * .77);
      gradient.addColorStop(0, grade);
      gradient.addColorStop(1, '#b4ce6c00');
      fill(gradient, (x - .24) * tile, (y - .24) * tile, tile * 1.52, tile * 1.52);
    }
  }
  ctx.restore();

  function byBridge(point) {
    const x = Math.floor(point.x + point.nx * .16);
    const y = Math.floor(point.y + point.ny * .16);
    return crossingAt(x, y) && kind(Math.floor(point.x - point.nx * .12), Math.floor(point.y - point.ny * .12)) === 2;
  }
  for (const coast of coasts) paintSongSeawall(ctx, coast, tile, noise, byBridge);

  const cobbles = makePattern('road', 1.3);
  ctx.save();
  ctx.clip(land, 'evenodd');
  const roadShape = new Path2D();
  for (const road of plan.roads) roadShape.rect(road.x * tile, road.y * tile, road.w * tile, road.h * tile);

  function rim(x1, y1, x2, y2, height) {
    const horizontal = y1 === y2;
    const length = Math.hypot(x2 - x1, y2 - y1);
    const columns = Math.max(1, Math.round(length / 17));
    const slot = length / columns;
    const line = new Path2D();
    line.moveTo(x1, y1);
    line.lineTo(x2, y2);
    ctx.lineCap = 'round';
    ctx.lineWidth = height + 4;
    ctx.strokeStyle = '#5f574d9e';
    ctx.stroke(line);
    const hues = ['#c9c3b4', '#d5cdbb', '#d9d2c2', '#bcb8ad', '#ccc7b5'];
    for (let index = 0; index < columns; index += 1) {
      const start = index * slot + 1;
      const color = hues[Math.floor(noise(x1 + y1, index, horizontal ? 28 : 29) * hues.length)];
      const x = horizontal ? x1 + start : x1 - height / 2;
      const y = horizontal ? y1 - height / 2 : y1 + start;
      const w = horizontal ? slot - 1.8 : height;
      const h = horizontal ? height : slot - 1.8;
      const rock = new Path2D();
      rock.roundRect(x, y, w, h, 2.15);
      ctx.fillStyle = color;
      ctx.fill(rock);
      fill('#f3e8d3', x + 2, y + 1, w - 4, 1.35);
      fill('#9d998d', x + 2, y + h - 1.3, w - 4, 1);
      if (noise(x1 + x2, index, 49) > .82) fill('#a0a084', x + w - 3, y + h * .47, 1.65, 2.1);
    }
  }

  ctx.save();
  ctx.strokeStyle = '#5c543d3d';
  ctx.lineWidth = 12;
  ctx.stroke(roadShape);
  ctx.fillStyle = cobbles;
  ctx.fill(roadShape);
  ctx.restore();
  for (const road of plan.roads) {
    for (let y = road.y; y < road.y + road.h; y += 1) {
      for (let x = road.x; x < road.x + road.w; x += 1) {
        if (kind(x, y - 1) === 0) rim(x * tile, y * tile + 1, (x + 1) * tile, y * tile + 1, 6.7);
        if (kind(x, y + 1) === 0) rim(x * tile, (y + 1) * tile - 1, (x + 1) * tile, (y + 1) * tile - 1, 6.7);
        if (kind(x - 1, y) === 0) rim(x * tile + 1, y * tile, x * tile + 1, (y + 1) * tile, 6.7);
        if (kind(x + 1, y) === 0) rim((x + 1) * tile - 1, y * tile, (x + 1) * tile - 1, (y + 1) * tile, 6.7);
      }
    }
  }

  const sand = makePattern('sand', 1.62);
  const outsidePlots = new Path2D();
  outsidePlots.rect(...mapPixels);
  for (const plot of plan.plots) {
    const x = plot.x * tile;
    const y = plot.y * tile;
    const w = plot.w * tile;
    const h = plot.h * tile;
    fill(sand, x, y, w, h);
    const light = ctx.createLinearGradient(x, y, x + w * .25, y + h);
    light.addColorStop(0, '#fff2cc3a');
    light.addColorStop(.43, '#ffd49000');
    light.addColorStop(1, '#b2773d26');
    fill(light, x, y, w, h);
    outsidePlots.rect(x, y, w, h);
  }

  ctx.save();
  ctx.clip(outsidePlots, 'evenodd');
  const trim = 9.4;
  const offset = (trim + 4) / 2;
  for (const plot of plan.plots) {
    const left = plot.x * tile - offset;
    const right = (plot.x + plot.w) * tile + offset;
    const top = plot.y * tile - offset;
    const bottom = (plot.y + plot.h) * tile + offset;
    rim(left, top, right, top, trim);
    rim(left, bottom, right, bottom, trim);
    rim(left, top, left, bottom, trim);
    rim(right, top, right, bottom, trim);
  }
  ctx.restore();
  ctx.restore();

  const plantingLayer = paintSongPlanting(ctx, plan, tile, {minX, minY, maxX, maxY}, kind, crossingAt, noise, activeRegions, deferPlanting);
  canvas.foregroundPlantings = plantingLayer.items;
  canvas.foregroundPlantMask = plantingLayer.mask;
  plan.paintWaterfront?.(ctx, plan, tile, noise);
  plan.cityScene?.drawWorld(ctx, tile);
  plan.expansionPreview?.paintLocked(ctx, plan, tile, coasts, plan.expansionPreview.openThrough);
  return canvas;
}

const songGrayPlantAtlases = new WeakMap();

function songGrayPlantAtlas(atlas) {
  let gray = songGrayPlantAtlases.get(atlas);
  if (gray) return gray;
  gray = document.createElement('canvas');
  gray.width = atlas.naturalWidth || atlas.width;
  gray.height = atlas.naturalHeight || atlas.height;
  const painter = gray.getContext('2d', {willReadFrequently: true});
  painter.drawImage(atlas, 0, 0);
  const pixels = painter.getImageData(0, 0, gray.width, gray.height);
  for (let index = 0; index < pixels.data.length; index += 4) {
    const value = Math.round(pixels.data[index] * .2126 + pixels.data[index + 1] * .7152 + pixels.data[index + 2] * .0722);
    pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = value;
  }
  painter.putImageData(pixels, 0, 0);
  songGrayPlantAtlases.set(atlas, gray);
  return gray;
}

function paintSongPlanting(ctx, plan, tile, bounds, kind, crossingAt, noise, activeRegions, deferPlanting = false) {
  const {minX, minY, maxX, maxY} = bounds;
  const plantings = [];
  const foreground = [];
  const regionAt = (x, y) => plan.regionAt?.(Math.floor(x), Math.floor(y)) ?? -1;
  const add = (name, x, y, w, flip = false, shadow = 1, region = regionAt(x, y)) =>
    plantings.push({name, x, y, w, flip, shadow, region});
  const rocks = [];
  const trees = [];
  const compass = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const moreColor = plan.colorPlants;
  const groundAccents = ['peony', 'iris', 'azalea', 'autumnReeds'];
  const canopyAccents = ['redMaple', 'ginkgo', 'wisteria', 'whitePlum'];

  for (let y = minY; y < maxY; y += 1) {
    for (let x = minX; x < maxX; x += 1) {
      const type = kind(x, y);
      const n = noise(x, y, 770);
      if (type === 1) {
        if (crossingAt(x, y) || plan.specialSlots.some(slot => x >= slot.x && x < slot.x + slot.w && y >= slot.y && y < slot.y + slot.h)) continue;
        const bank = compass.find(([dx, dy]) => kind(x + dx, y + dy) === 0 || kind(x + dx, y + dy) === 2);
        if (!bank || n < .76) continue;
        const [dx, dy] = bank;
        const s = .59 + noise(x, y, 58) * .55;
        const name = moreColor && n > .91 ? 'lotusColors' : 'lotus';
        add(name, x + .48 + dx * .14, y + .67 + dy * .11, s, n > .87, 0, regionAt(x + dx, y + dy));
        continue;
      }
      if (type !== 0) continue;
      const open = compass.filter(([dx, dy]) => kind(x + dx, y + dy) === 0).length;
      const shore = compass.some(([dx, dy]) => kind(x + dx, y + dy) === 1);
      const px = x + .37 + noise(x, y, 63) * .28;
      const py = y + .53 + noise(x, y, 65) * .36;
      if (n < .53) {
        const hue = Math.floor(noise(x, y, 304) * groundAccents.length);
        const name = moreColor && n < .18 ? groundAccents[hue] : shore && n < .26 ? 'reeds' : 'meadow';
        add(name, px, py, .54 + noise(x, y, 68) * .65, n < .20, .36);
      }
      if (n > .69 || (open >= 2 && n > .60)) {
        const crowd = (shore ? .15 : 0) + .1 * open;
        trees.push({x: px, y: py, score: n + crowd, shore, open, seed: noise(x, y, 71)});
      } else if (n > .45 && n < .56 && open >= 1) {
        rocks.push({x: px, y: py, w: .89 + noise(x, y, 73) * .58});
      }
    }
  }

  const anchored = [];
  for (const item of trees.sort((a, b) => b.score - a.score)) {
    const {x, y, shore, open, seed} = item;
    const close = anchored.some(other => distance(other, item) < (shore ? 1.43 : 1.72));
    if (close || (open === 0 && !shore)) continue;
    anchored.push(item);
    const hue = Math.floor(noise(Math.round(x * 32), Math.round(y * 32), 106) * canopyAccents.length);
    const name = moreColor && (shore ? seed > .82 : seed < .5) ? canopyAccents[hue]
      : shore ? (seed < .6 ? 'willow' : 'willowPair')
      : seed < .14 ? 'blossom' : seed < .67 ? 'maple' : 'willow';
    const s = (shore ? 1.78 : 1.7) + seed * .81 + Math.max(0, open - 1) * .14;
    add(name, x, y, s, seed < .48);
    const region = regionAt(x, y);
    if (seed > .43) add('rock', x - .55, y + .15, .72 + seed * .35, seed > .8, .32, region);
    if (seed < .65) add('meadow', x + .58, y + .27, .91 + seed * .42, seed > .43, .20, region);
  }
  for (const spur of rocks) {
    if (anchored.some(tree => distance(tree, spur) < .65)) continue;
    add('rock', spur.x, spur.y, spur.w, spur.w < 1.1, .50);
  }

  for (const bridge of plan.bridges) {
    if (plan.paintWaterfront || bridge.axis !== 'y') continue;
    add('stairs', bridge.x + bridge.w / 2, bridge.y + .35, bridge.w * .95, false, 0);
  }

  const forestMask = new Path2D();
  forestMask.rect(minX * tile, minY * tile, (maxX - minX) * tile, (maxY - minY) * tile);
  for (const plot of plan.plots) forestMask.rect(plot.x * tile, plot.y * tile, plot.w * tile, plot.h * tile);
  for (const bridge of plan.bridges) {
    const approach = plan.paintWaterfront ? -.21 : bridge.axis === 'y' ? .32 : 0;
    if (bridge.axis === 'x') {
      forestMask.rect((bridge.x + approach) * tile, bridge.y * tile, (bridge.w - approach * 2) * tile, bridge.h * tile);
    } else {
      forestMask.rect(bridge.x * tile, (bridge.y + approach) * tile, bridge.w * tile,
        (bridge.h - approach * (plan.paintWaterfront ? 2 : 1)) * tile);
    }
  }
  for (const dock of plan.specialSlots.filter(slot => slot.face)) {
    forestMask.rect(dock.x * tile, dock.y * tile, dock.w * tile, dock.h * tile);
  }
  const foregroundMask = deferPlanting ? new Path2D() : null;
  if (foregroundMask) foregroundMask.addPath(forestMask, new DOMMatrix().scale(1 / tile));
  ctx.save();
  ctx.clip(forestMask, 'evenodd');
  ctx.imageSmoothingEnabled = true;
  for (const {name, x, y, w, flip, shadow, region} of plantings.sort((a, b) => a.y - b.y)) {
    const colorRect = moreColor?.rects[name];
    const [sx, sy, sourceW, sourceH] = colorRect ?? songSpriteRects[name];
    const source = colorRect ? moreColor.image : songSpriteImage;
    // Tint the complete planting by the bank it belongs to, including foliage over open water.
    const locked = activeRegions && region >= 0 && !activeRegions.has(region);
    const atlas = locked ? songGrayPlantAtlas(source) : source;
    const width = w * tile;
    const height = width * sourceH / sourceW;
    ctx.save();
    ctx.translate(x * tile, y * tile);
    if (flip) ctx.scale(-1, 1);
    if (shadow) {
      const radius = width * .49;
      ctx.save();
      ctx.translate(width * .09, -width * .03);
      ctx.scale(1, .34);
      const gradient = ctx.createRadialGradient(0, 0, radius * .1, 0, 0, radius);
      gradient.addColorStop(0, `rgba(${locked ? '42,42,42' : '23,58,39'},${.38 * shadow})`);
      gradient.addColorStop(1, locked ? '#2a2a2a00' : '#173a2700');
      ctx.fillStyle = gradient;
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
      ctx.restore();
    }
    if (deferPlanting) {
      foreground.push({name, x, y, width:w, height:height / tile, flip, region,
        image:atlas, rect:[sx, sy, sourceW, sourceH]});
    } else {
      ctx.drawImage(atlas, sx, sy, sourceW, sourceH, -width / 2, -height, width, height);
    }
    ctx.restore();
  }
  ctx.restore();
  return {items:foreground, mask:foregroundMask};
}
