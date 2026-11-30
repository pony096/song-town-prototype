(() => {
  'use strict';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smooth = value => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); };

  // Two bending waves plus a short impact recoil. Each storey remains a rigid
  // square and rests on the preceding storey's actual rotated top edge.
  function layout(run, {edge, width, viewHeight, foundationWidth, floor, focus, settling}) {
    const pieces = run?.pieces || [];
    const count = pieces.length;
    const span = Math.max(1, count - 1 + settling);
    const height = Math.max(0, count - 2 + settling);
    const time = (run?.swayTime || 0) / 1000;
    const unloading = run?.phase === 'settle' ? Math.abs(run.landing.offset) * (1 - settling) : 0;
    const stress = Math.max(0, (run?.stress || 0) - unloading);
    const gain = smooth(height / 5);
    const amplitude = Math.min(66, height * 2.1) * gain * (1 + Math.min(.2, stress / Math.max(1, count) * .45));
    let moment = 0, weight = 0;
    pieces.forEach((piece, i) => {
      const mass = (i + 1) * (i === count - 1 ? settling : 1);
      moment += piece.x * mass; weight += mass;
    });
    const bias = count > 1 ? Math.tanh((weight ? moment / weight : 0) * .5) * 9 * gain : 0;
    const age = run?.impact ? ((run.swayTime || 0) - run.impact.time) / 1000 : -1;
    const kick = count > 1 && age >= 0 && age < .75
      ? Math.tanh(run.impact.offset * 1.7) * Math.sin(age * 16) * Math.exp(-age * 6) : 0;
    const bendAt = level => {
      if (count <= 1) return 0;
      const s = clamp(level / span, 0, 1);
      const shape = s * s * (1.4 - .4 * s);
      return amplitude * (.84 * Math.sin(time * 2.15 - s * .42) * shape
        + .16 * Math.sin(time * 3.7 - s * .9) * s ** 2.5)
        + bias * s ** 1.7 + edge * .5 * kick * s ** 3;
    };
    const foundationCenter = width / 2 - focus * edge;
    const foundationLeft = foundationCenter - foundationWidth / 2;
    let support = {x:foundationCenter, y:floor, angle:0, width:foundationWidth};
    let previousTop = support;
    let previousX = 0;
    let previousLevel = 0;
    const blocks = [];
    for (let i = 0; i < count; i++) {
      const piece = pieces[i];
      const level = i === count - 1 ? count - 1 + settling : i + 1;
      const slope = (bendAt(level) - bendAt(previousLevel)) / edge;
      const impactWeight = Math.max(0, 1 - (count - 1 - i) / 2) ** 2;
      const angle = count <= 1 ? 0 : clamp(Math.asin(clamp(slope, -.28, .28))
        + .55 * kick * impactWeight * (i === count - 1 ? settling : 1), -.35, .35);
      const overlapLimit = (support.width + edge) / 2 - .75;
      const offset = clamp((piece.x - previousX) * edge, -overlapLimit, overlapLimit);
      const difference = angle - support.angle;
      const projection = Math.cos(difference);
      const low = Math.max(-edge / 2, (-support.width / 2 - offset) / projection);
      const high = Math.min(edge / 2, (support.width / 2 - offset) / projection);
      const contact = Math.sin(difference) >= 0 ? high : low;
      const lift = contact * Math.sin(difference);
      const x = support.x + offset * Math.cos(support.angle) + lift * Math.sin(support.angle);
      const y = support.y + offset * Math.sin(support.angle) - lift * Math.cos(support.angle);
      const top = {x:x + edge * Math.sin(angle), y:y - edge * Math.cos(angle), angle, width:edge};
      if (y + edge > 0 && top.y - edge < viewHeight) blocks.push({x, y, angle, top, contact, term:piece.term});
      previousTop = support;
      support = top;
      previousX = piece.x;
      previousLevel = level;
    }
    return {blocks, foundationLeft, support, previousTop};
  }
  window.SongTownTowerMotion = Object.freeze({layout});
})();
