// Bridge approaches and berth blocks share the same light, weathered limestone.
// Local u runs across the waterfront and local v goes from land toward water.
function paintSongWaterfront(ctx, plan, tile, noise) {
  const directions = {
    north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0],
  };
  const cream = ['#e4d6c3', '#d9cebf', '#e7dccb', '#d8cbb8', '#e0d3c1'];
  const shade = ['#777564', '#8b8370', '#9b8e7b', '#ac9f8c'];

  function edge(orientation, x, y, draw) {
    const [faceX, faceY] = directions[orientation];
    ctx.save();
    ctx.translate(x * tile, y * tile);
    ctx.transform(faceY, -faceX, faceX, faceY, 0, 0);
    draw();
    ctx.restore();
  }

  function rect(x, y, w, h, ink) {
    if (w <= 0 || h <= 0) return;
    const left = Math.round(x * tile);
    const top = Math.round(y * tile);
    ctx.fillStyle = ink;
    ctx.fillRect(left, top, Math.round((x + w) * tile) - left, Math.round((y + h) * tile) - top);
  }

  function masonryRun(left, top, width, depth, number, style, seed, jointOffset = 0) {
    const block = width / number;
    rect(left, top, width, depth, '#8e8474');
    for (let i = -1; i <= number; i += 1) {
      const begin = Math.max(left, left + i * block + jointOffset);
      const finish = Math.min(left + width, left + (i + 1) * block + jointOffset);
      if (finish - begin < .05) continue;
      const pigment = Math.floor(noise(seed, i, number + style) * cream.length);
      const face = cream[(pigment + (style > 2 ? 2 : 0)) % cream.length];
      rect(begin + .012, top, finish - begin - .024, depth, face);
      rect(begin + .025, top + .008, finish - begin - .050, .016, '#f4e8d3');
      rect(begin + .014, top + depth - .019, finish - begin - .028, .019, shade[style]);
      if (finish - begin > .22 && noise(i, seed, style + 28) > .55) {
        rect(begin + .075, top + depth * .40, .055, .012, '#b6a995');
      }
    }
  }

  function stairSide(u0, xSeed, salt) {
    const w = .13;
    rect(u0 - .014, -.14, w + .026, .548, '#32575d62');
    rect(u0, -.14, w, .512, '#777665');
    rect(u0 + .012, -.14, w - .024, .452, '#b3a791');
    for (let block = 0; block !== 3; block += 1) {
      const v = -.14 + .159 * block;
      const color = cream[Math.floor(noise(xSeed, block, salt) * cream.length)];
      rect(u0 + .016, v, w - .032, .135, color);
      rect(u0 + .019, v, w - .040, .020, '#f5ead6');
      rect(u0 + .021, v + .133, w - .038, .020, '#8f8976');
      if (block === 2) rect(u0 + .017, v + .098, .050, .021, '#8d9a6d');
    }
    rect(u0 + .012, .309, w - .024, .056, '#938873');
  }

  function stairs(x, y, face, span, seed) {
    const outer = span * .455;
    const inner = outer - .13;
    edge(face, x, y, () => {
      ctx.scale(1, 1.48);
      rect(-outer, .20, outer * 2, .218, '#254e5754');
      rect(-outer, .386, outer * 2, .044, '#163d4c48');
      rect(-inner, .363, inner * 2, .068, '#29727a84');
      rect(-inner, -.14, inner * 2, .516, '#918471');

      masonryRun(-inner, -.14, inner * 2, .158, 5, 3, seed);
      for (let step = 0; step < 4; step += 1) {
        const top = .018 + step * .087;
        masonryRun(-inner, top, inner * 2, .075, 4, 3 - step, seed + 5 + step, (step % 2) * .15);
        rect(-inner + .021, top + .071, inner * 2 - .042, .019, '#8c8170');
        rect(-inner + .050, top + .083, inner * 2 - .100, .008, '#f3e8d066');
      }
      stairSide(-outer, seed, 73);
      stairSide(inner, seed, 74);
      rect(-inner + .045, .414, inner * 2 - .090, .013, '#d3f4e87b');
    });
  }

  function dockFace(slot) {
    if (directions[slot.face]) return slot.face;
    if (typeof plan.waterAt !== 'function') return 'north';
    const candidates = [
      ['north', slot.w, i => [slot.x + i, slot.y + slot.h]],
      ['south', slot.w, i => [slot.x + i, slot.y - 1]],
      ['west', slot.h, i => [slot.x + slot.w, slot.y + i]],
      ['east', slot.h, i => [slot.x - 1, slot.y + i]],
    ];
    let bestFace = 'north';
    let bestScore = -1;
    for (const [name, size, adjacent] of candidates) {
      let land = 0;
      for (let i = 0; i < size; i += 1) {
        const [x, y] = adjacent(i);
        if (x >= 0 && x < plan.width && y >= 0 && y < plan.height && !plan.waterAt(x, y)) land += 1;
      }
      const score = land / size + size * .02;
      if (score > bestScore) {
        bestFace = name;
        bestScore = score;
      }
    }
    return bestFace;
  }

  function tiePost(u, v) {
    rect(u - .051, v - .050, .127, .159, '#1b4a4c54');
    rect(u - .051, v - .049, .102, .102, '#79523a');
    rect(u - .049, v - .046, .024, .088, '#ab8260');
    rect(u - .033, v - .052, .066, .039, '#d2a674');
    rect(u - .048, v + .012, .097, .018, '#dcc19c');
    rect(u - .041, v + .053, .084, .016, '#785d48');
  }

  function mooringOutline(half, depth) {
    const begin = .455;
    const end = depth - .088;
    const step = .172;
    for (let d = begin; d < end - .012; d += step) {
      const length = Math.min(.093, end - d);
      rect(-half, d, .024, length, '#e9e0b7');
      rect(half - .024, d, .024, length, '#e9e0b7');
    }
    for (let u = -half; u < half - .012; u += step) {
      rect(u, end - .017, Math.min(.090, half - u), .024, '#e9e0b7');
    }
  }

  function drawDock(slot, seed) {
    const face = dockFace(slot);
    const horizontal = face === 'north' || face === 'south';
    const along = horizontal ? slot.w : slot.h;
    const depth = horizontal ? slot.h : slot.w;
    const x = horizontal ? slot.x + slot.w / 2 : slot.x + (face === 'west' ? slot.w : 0);
    const y = horizontal ? slot.y + (face === 'north' ? slot.h : 0) : slot.y + slot.h / 2;
    const half = along * .45;
    edge(face, x, y, () => {
      const reflection = ctx.createLinearGradient(0, .147 * tile, 0, (depth - .065) * tile);
      reflection.addColorStop(0, '#344a4433');
      reflection.addColorStop(.62, '#344a440e');
      reflection.addColorStop(1, '#344a4400');
      rect(-half, .147, half * 2, depth - .212, reflection);
      rect(-half, .165, half * 2, .118, '#284f5169');
      rect(-half, -.13, half * 2, .364, '#786e5d');
      masonryRun(-half, -.13, half * 2, .132, 5, 3, seed);
      masonryRun(-half, .004, half * 2, .083, 6, 2, seed + 1, .119);
      masonryRun(-half, .091, half * 2, .088, 5, 1, seed + 2);
      rect(-half + .020, .179, half * 2 - .040, .058, '#a69f88');
      rect(-half + .065, .20, half * 2 - .130, .224, '#716451');
      for (let start = -half + .074; start < half - .071; start += .108) {
        const width = Math.min(.096, half - .071 - start);
        rect(start, .205, width, .181, start > 0 ? '#aa8058' : '#ba956a');
        rect(start, .207, width, .021, '#d2ad7b');
        rect(start, .363, width, .020, '#8d6a50');
      }
      rect(-half + .060, .432, half * 2 - .120, .018, '#c7ead47c');
      for (const stem of [-half + .092, half - .092]) tiePost(stem, .25);
      mooringOutline(half - .047, depth);
    });
  }

  for (const [index, bridge] of plan.bridges.entries()) {
    const seed = 11 + index * 17;
    if (bridge.axis === 'y') {
      const x = bridge.x + bridge.w / 2;
      stairs(x, bridge.y, 'south', bridge.w, seed);
      stairs(x, bridge.y + bridge.h, 'north', bridge.w, seed + 8);
    } else {
      const y = bridge.y + bridge.h / 2;
      stairs(bridge.x, y, 'east', bridge.h, seed);
      stairs(bridge.x + bridge.w, y, 'west', bridge.h, seed + 8);
    }
  }
  for (const [index, slot] of (plan.specialSlots || []).entries()) {
    if (/泊位|码头|船位/.test(slot.kind || '')) drawDock(slot, 163 + index * 13);
  }
}
