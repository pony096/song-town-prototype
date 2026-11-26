function traceSongCoast(bounds, wet, exactCorner) {
  const {left, right, top, bottom} = bounds;
  const outgoing = new Map();
  const edges = [];
  const key = (x, y) => `${x},${y}`;
  function edge(x, y, dx, dy, heading) {
    const item = {x, y, dx, dy, heading, used: false};
    const start = key(x, y);
    if (!outgoing.has(start)) outgoing.set(start, []);
    outgoing.get(start).push(item);
    edges.push(item);
  }
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      if (wet(x, y)) continue;
      if (wet(x, y - 1)) edge(x, y, 1, 0, 0);
      if (wet(x + 1, y)) edge(x + 1, y, 0, 1, 1);
      if (wet(x, y + 1)) edge(x + 1, y + 1, -1, 0, 2);
      if (wet(x - 1, y)) edge(x, y + 1, 0, -1, 3);
    }
  }

  const curves = [];
  for (const first of edges) {
    if (first.used) continue;
    const ring = [];
    let active = first;
    while (active && !active.used) {
      active.used = true;
      ring.push(active);
      const next = outgoing.get(key(active.x + active.dx, active.y + active.dy)) || [];
      const order = [1, 0, 3, 2];
      active = order.map(turn => next.find(candidate =>
        candidate.heading === (active.heading + turn) % 4 && (!candidate.used || candidate === first)))
        .find(Boolean);
    }
    if (ring.length < 3) continue;
    const points = [];
    for (let index = 0; index < ring.length; index += 1) {
      const node = ring[index];
      const previous = ring[(index + ring.length - 1) % ring.length];
      const {x, y} = node;
      const isTurn = previous.heading !== node.heading;
      const protectedVertex = exactCorner(x, y);
      if (isTurn && !protectedVertex) {
        const r = .40;
        for (let sample = 0; sample <= 6; sample += 1) {
          const t = sample / 6;
          const inbound = (1 - t) ** 2 * r;
          const outbound = t * t * r;
          points.push({x: x - previous.dx * inbound + node.dx * outbound,
            y: y - previous.dy * inbound + node.dy * outbound});
        }
      } else {
        const ripple = protectedVertex ? 0 : Math.sin(x * 18.233 + y * 2.59) * .055;
        points.push({x: x + node.dy * ripple, y: y - node.dx * ripple});
      }
    }
    let length = 0;
    for (let index = 0; index < points.length; index += 1) {
      const point = points[index];
      const next = points[(index + 1) % points.length];
      point.start = length;
      point.length = Math.hypot(next.x - point.x, next.y - point.y);
      length += point.length;
    }
    curves.push({points, length});
  }
  return curves;
}

function paintSongSeawall(context, coast, tile, noise, nearBridge) {
  const xy = (point, depth = 0) => [
    (point.x + point.nx * depth) * tile,
    (point.y + point.ny * depth) * tile,
  ];
  function surface(corners, color) {
    const shape = new Path2D();
    shape.moveTo(...corners[0]);
    for (const corner of corners.slice(1)) shape.lineTo(...corner);
    shape.closePath();
    context.fillStyle = color;
    context.fill(shape);
  }

  function trace(distance) {
    const end = coast.length;
    const target = (distance + end) % end;
    const {points} = coast;
    let first = 0;
    let last = points.length - 1;
    while (first < last) {
      const middle = Math.floor((first + last + 1) / 2);
      if (points[middle].start <= target) first = middle;
      else last = middle - 1;
    }
    const a = points[first];
    const b = points[(first + 1) % points.length];
    const t = a.length ? (target - a.start) / a.length : 0;
    return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
      nx: a.length ? (b.y - a.y) / a.length : 0,
      ny: a.length ? (a.x - b.x) / a.length : 0};
  }

  function segment(from, to, upper, lower, color) {
    surface([xy(from, upper(from)), xy(to, upper(to)), xy(to, lower(to)), xy(from, lower(from))], color);
  }
  const faceTop = p => nearBridge(p) ? .055 : .092;
  const faceBottom = p => nearBridge(p) ? .22 : (.15 + Math.max(0, p.ny) * .25 + Math.abs(p.nx) * .095);
  const faceAt = amount => p => faceTop(p) + (faceBottom(p) - faceTop(p)) * amount;
  const limestone = ['#aaad98', '#bac0a7', '#c0bfa8', '#bfbaa6', '#abae9a', '#c5c1aa'];
  const foundation = ['#7c8d79', '#899881', '#91a08a', '#82977f', '#8f9a86'];
  const caps = ['#d3cbaf', '#ded5bd', '#c9c5ab', '#d5cfb4', '#e1d7be', '#c8c1aa'];
  const ringIndex = Math.round(coast.length * 12);
  const seam = p => faceBottom(p) + .034;
  const width = coast.length / Math.round(coast.length / .28);
  for (let from = 0; from < coast.length; from += .12) {
    const a = trace(from);
    const b = trace(Math.min(coast.length, from + .126));
    segment(a, b, p => faceBottom(p) - .018, p => faceBottom(p) + .16, '#07576149');
    segment(a, b, () => -.028, seam, '#707963');
  }
  for (let row = 2; row >= 0; row -= 1) {
    let index = 0;
    for (let from = 0; from < coast.length - .01; from += width) {
      const position = from + (row % 2) * width * .51;
      const shift = noise(index, ringIndex, row + 25) * .038;
      const a = trace(position + .014 + shift);
      const b = trace(position + width - .014 + shift);
      const mix = noise(index++, ringIndex, 46 + row);
      const set = row === 2 ? foundation : limestone;
      segment(a, b, faceAt(row / 3), faceAt((row + .86) / 3), set[Math.floor(mix * set.length)]);
      segment(a, b, faceAt(row / 3), faceAt((row + .15) / 3), row === 2 ? '#a9ad92' : '#d0cdb4');
      if (row === 2 && mix > .63) {
        segment(a, b, faceAt(.88), faceAt(.98), mix > .8 ? '#77946b' : '#869970');
      }
    }
  }
  let index = 0;
  for (let from = 0; from < coast.length - .01; from += width) {
    const shift = Math.sin(index * Math.PI / 4) * .011;
    const a = trace(from + shift + .013);
    const b = trace(from + shift + width - .013);
    const mix = noise(index++, ringIndex, 87);
    segment(a, b, () => -.066, faceTop, caps[Math.floor(mix * caps.length)]);
    segment(a, b, () => -.060, () => -.038, '#ede3c4');
    segment(a, b, p => faceTop(p) - .016, faceTop, '#9b9d85');
  }
}
