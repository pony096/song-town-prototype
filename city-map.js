(() => {
  'use strict';

  const influenceSourceColors = {edge:'#164938', rim:'#b6ffdf', wash:'#80dbb125'};
  const influenceBenefitColors = {edge:'#593414', rim:'#ffe37c', wash:'#ffd54d36'};

  function create({canvas, plan, terrain, art, people, fit, onTap, banks, initialActive, repaintTerrain, regionAt, onRegionChange}) {
    const ctx = canvas.getContext('2d', {alpha: false});
    const size = {width: 0, height: 0, dpr: 1};
    const insets = terrain.worldInsets || {};
    const left = -(insets.left || 0);
    const top = -(insets.top || 0);
    const worldWidth = plan.width - left + (insets.right || 0);
    const worldHeight = plan.height - top + (insets.bottom || 0);
    const cameraInsets = terrain.cameraInsets || insets;
    const cameraLeft = -(cameraInsets.left || 0);
    const cameraTop = -(cameraInsets.top || 0);
    const cameraWidth = plan.width - cameraLeft + (cameraInsets.right || 0);
    const cameraHeight = plan.height - cameraTop + (cameraInsets.bottom || 0);
    const camera = {x: plan.width / 2, y: plan.height / 2, zoom: 1};
    const coastlines = plan.regions.map(region => {
      const bank = banks?.[region.id];
      const path = new Path2D();
      const footprints = plan.plots.filter(plot => plot.region === region.id);
      if (bank?.rows.length) {
        const {top: bankTop, rows} = bank;
        path.moveTo(rows[0][0], bankTop);
        rows.forEach(([west], i) => {
          path.lineTo(west, bankTop + i);
          path.lineTo(west, bankTop + i + 1);
        });
        for (let index = rows.length - 1; index >= 0; index -= 1) {
          const east = rows[index][1] + 1;
          path.lineTo(east, bankTop + index + 1);
          path.lineTo(east, bankTop + index);
        }
        path.closePath();
        const west = Math.min(...rows.map(row => row[0]));
        const east = Math.max(...rows.map(row => row[1])) + 1;
        return {path, width: east - west, height: rows.length};
      }
      for (const plot of footprints) path.rect(plot.x, plot.y, plot.w, plot.h);
      const x0 = Math.min(...footprints.map(plot => plot.x));
      const x1 = Math.max(...footprints.map(plot => plot.x + plot.w));
      const y0 = Math.min(...footprints.map(plot => plot.y));
      const y1 = Math.max(...footprints.map(plot => plot.y + plot.h));
      return {path, width: x1 - x0, height: y1 - y0};
    });

    const pointers = new Map();
    const lockedLabels = [];
    const controller = new AbortController();
    let gesture = null;
    let tap = null;
    let frame = 0;
    let state = null;
    let placement = null;
    let influence = null;
    let populationShortfalls = null;
    let pendingFocus = plan.regions[0].id;
    let reportCameraRegion = false;
    let lastWheelAt = -Infinity;
    let active = initialActive ?? new Set([plan.regions[0].id]);
    canvas.style.touchAction = 'none';

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function view() {
      const base = Math.min(size.width / cameraWidth, size.height / cameraHeight);
      const scale = base * camera.zoom;
      const halfX = size.width / (2 * scale);
      const halfY = size.height / (2 * scale);
      camera.x = halfX * 2 >= cameraWidth ? cameraLeft + cameraWidth / 2 :
        clamp(camera.x, cameraLeft + halfX, cameraLeft + cameraWidth - halfX);
      camera.y = halfY * 2 >= cameraHeight ? cameraTop + cameraHeight / 2 :
        clamp(camera.y, cameraTop + halfY, cameraTop + cameraHeight - halfY);
      return {base, scale, x: size.width / 2 - camera.x * scale, y: size.height / 2 - camera.y * scale};
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function focus(regionId, sites = []) {
      const region = plan.regions.find(item => item.id === regionId);
      if (!region) return;
      if (!size.width || !size.height) {
        pendingFocus = regionId;
        return;
      }
      let {width, height} = coastlines[region.id];
      let center = region.view || region.marker;
      if (sites.length) {
        const minX = Math.min(...sites.map(site => site.x));
        const maxX = Math.max(...sites.map(site => site.x + site.w));
        const minY = Math.min(...sites.map(site => site.y));
        const maxY = Math.max(...sites.map(site => site.y + site.h));
        width = maxX - minX;
        height = maxY - minY;
        center = [(minX + maxX) / 2, (minY + maxY) / 2];
      }
      const {base} = view();
      camera.zoom = clamp(Math.min(size.width / (width + 3), size.height / (height + 4)) / base, 1, 4.8);
      [camera.x, camera.y] = center;
      pendingFocus = null;
      reportCameraRegion = false;
      onRegionChange?.(region.id);
      queue();
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      size.width = bounds.width;
      size.height = bounds.height;
      size.dpr = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(size.width * size.dpr);
      const height = Math.round(size.height * size.dpr);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      if (pendingFocus !== null) focus(pendingFocus);
      queue();
    }

    function bridgeBuilt(index) {
      const bridge = state?.bridges?.[index];
      return Boolean(bridge && (typeof bridge !== 'object' || bridge.built !== false));
    }

    function unlocked(id) {
      return active.has(id);
    }

    function sprite(assetId, x, y, w, h) {
      const source = art.rects[assetId];
      if (source) ctx.drawImage(art.image, ...source, x, y, w, h);
    }

    function drawBridges(scale) {
      for (const [index, bridge] of plan.bridges.entries()) {
        const {x, y, w, h, axis} = bridge;
        if (bridgeBuilt(index)) {
          ctx.save();
          ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
          const inset = .085;
          ctx.fillStyle = '#19434b75';
          ctx.fillRect(x + inset, y + inset, w - inset, h - inset);
          const type = state.bridges[index]?.type ?? state.bridges[index]?.variant;
          if (type === 'wood') {
            const breadth = (axis === 'x' ? h : w) - inset * 2;
            const length = (axis === 'x' ? w : h) + .15;
            ctx.save();
            ctx.translate(x + w / 2, y + h / 2);
            if (axis === 'x') ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = '#523723';
            ctx.fillRect(-breadth / 2, -length / 2, breadth, length);
            for (let step = .044; step < length - .08; step += .168) {
              const board = Math.min(.143, length - step - .03);
              ctx.fillStyle = step % .34 < .17 ? '#bc8b55' : '#a97543';
              ctx.fillRect(-breadth / 2 + .045, step - length / 2, breadth - .09, board);
              ctx.fillStyle = '#e2ab70';
              ctx.fillRect(-breadth / 2 + .045, step - length / 2, breadth - .09, .021);
            }
            for (const side of [-1, 1]) {
              const rail = side * (breadth / 2 - .075);
              ctx.fillStyle = '#69452c';
              ctx.fillRect(rail - .06, -length / 2, .12, length);
              ctx.fillStyle = '#d6a269';
              ctx.fillRect(rail - .023, -length / 2, .046, length);
              for (const phase of [.04, .35, .65, .96]) {
                ctx.fillStyle = '#66462d';
                ctx.fillRect(rail - .08, (phase - .5) * length - .055, .16, .11);
                ctx.fillStyle = '#e1b77c';
                ctx.fillRect(rail - .048, (phase - .5) * length - .043, .096, .058);
              }
            }
            ctx.restore();
          } else if (art.rects.bridgeDeck) {
            if (axis === 'x') {
              ctx.save();
              ctx.translate(x + w / 2, y + h / 2);
              ctx.rotate(-Math.PI / 2);
              sprite('bridgeDeck', -h / 2 + inset, -w / 2 - .12, h - inset * 2, w + .24);
              ctx.restore();
            } else {
              sprite('bridgeDeck', x + inset, y - .12, w - inset * 2, h + .24);
            }
          } else {
            ctx.fillStyle = '#c4b39a';
            ctx.fillRect(x + inset, y + inset, w - inset * 2, h - inset * 2);
          }
          ctx.restore();
          continue;
        }
        ctx.strokeStyle = index === 0 || unlocked(bridge.from) ? '#fff1c0' : '#c3d9ce';
        ctx.lineWidth = 1.25 / scale;
        ctx.setLineDash([3.2 / scale, 2.8 / scale]);
        ctx.beginPath();
        const gap = .19;
        if (axis === 'x') {
          ctx.moveTo(x, y + gap);
          ctx.lineTo(x + w, y + gap);
          ctx.moveTo(x, y + h - gap);
          ctx.lineTo(x + w, y + h - gap);
        } else {
          ctx.moveTo(x + gap, y);
          ctx.lineTo(x + gap, y + h);
          ctx.moveTo(x + w - gap, y);
          ctx.lineTo(x + w - gap, y + h);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    const walkingLanes = [[3,18,54.05],[16.5,33,43.8],[2.8,9.65,30.8],[21,34.7,28.85],[6.5,32,15.4]];
    // These lanes stay inside the existing north/south road segments.
    const verticalWalkingLanes = [[19.55,51.35,54.15],[15.65,41.35,44.1],[10.65,24.45,35.8],[28.65,19.45,34.25],[15.65,1.45,12.6]];
    const citizenTypes = ['residentWoman','residentMan','girl','server','shopkeeperWoman','porter','medic','elderMan','fisherman','boy','scholar'];

    function drawPeople(buildings, scene) {
      if (!people) return;
      const counts = Array(plan.regions.length).fill(0);
      for (const site of buildings) {
        const {region,type} = site;
        if (!unlocked(region)) continue;
        if (type === 'produce') counts[region] += 3;
        else counts[region] += 1;
      }
      const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : performance.now() / 1000;
      counts.forEach((count, region) => {
        const [start,end,y] = walkingLanes[region] || [];
        if (start === undefined) return;
        for (let i = 0; i < Math.min(6,count); i += 1) {
          const vertical = i % 3 === 1;
          const id = vertical ? (i % 2 ? 'residentWoman' : 'residentMan') : citizenTypes[(region*3+i)%citizenTypes.length];
          const src = people.rects[id];
          if (!src) continue;
          const [laneX, north, south] = verticalWalkingLanes[region];
          const phase = vertical
            ? (time * (.46 + (i % 3) * .08) / (south-north) + (i+.55) / Math.min(6,count)) % 2
            : (time * (.045 + (i % 3) * .008) + (i+.55) / Math.min(6,count)) % 2;
          const along = 1-Math.abs(1-phase);
          const x = vertical ? laneX + (i >= 4 ? .28 : 0) : start + (end-start) * along;
          const height = src[3]*.0066;
          const rear = vertical && phase >= 1 && people.backImage && people.backRects?.[id];
          const sprite = rear ? people.backRects[id] : src;
          const width = height * sprite[2] / sprite[3];
          const foot = (vertical ? north + (south-north) * along : y + (i%2)*.21) + Math.sin(time*12+i)*.021;
          scene.push({depth:foot, order:1, paint() {
            ctx.save();
            ctx.translate(x,foot);
            if (!vertical && phase < 1) ctx.scale(-1,1);
            ctx.drawImage(rear ? people.backImage : people.image,...sprite,-width/2,-height,width,height);
            ctx.restore();
          }});
        }
      });
    }

    function drawGrid(scale, buildings) {
      const occupied = new Map();
      for (const building of buildings) {
        for (let y = building.y; y < building.y + building.h; y += 1) {
          for (let x = building.x; x < building.x + building.w; x += 1) occupied.set(y * plan.width + x, building);
        }
      }
      for (const plot of plan.plots) {
        ctx.strokeStyle = unlocked(plot.region) ? '#85613d88' : '#554d4083';
        ctx.lineWidth = Math.max(.65 / scale, .018);
        ctx.beginPath();
        ctx.rect(plot.x, plot.y, plot.w, plot.h);
        for (let row = 0; row < plot.h; row += 1) {
          for (let col = 0; col < plot.w; col += 1) {
            const x = plot.x + col;
            const y = plot.y + row;
            const key = y * plan.width + x;
            const site = occupied.get(key);
            if (col > 0 && !(site && occupied.get(key - 1) === site)) {
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + 1);
            }
            if (row > 0 && !(site && occupied.get(key - plan.width) === site)) {
              ctx.moveTo(x, y);
              ctx.lineTo(x + 1, y);
            }
          }
        }
        ctx.stroke();
      }
    }

    function buildingLayer(item, opacity = 1) {
      const assetId = item.type || item.id;
      if (!art.rects[assetId]) return null;
      const {x, y, w, h} = item;
      const {width, height, baseInset = .15} = fit({id:assetId, w, h}, art.rects, {assetId});
      const spriteX = x + w / 2;
      const baseline = y + h - baseInset;
      const spriteTop = Math.max(y, baseline - height);
      return {depth:baseline, order:0, spriteX, spriteTop, paint() {
        ctx.save();
        ctx.globalAlpha *= opacity;
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.fillStyle = '#55402d39';
        ctx.beginPath();
        ctx.ellipse(spriteX + .03, baseline, width * .47, Math.min(.105, baseInset), 0, 0, Math.PI * 2);
        ctx.fill();
        if (assetId === 'boat' && !unlocked(item.region)) ctx.filter = 'grayscale(1) brightness(.8)';
        sprite(assetId, spriteX - width / 2, baseline - height, width, height);
        ctx.restore();
      }};
    }

    function drawPlantings(scene, position) {
      const minX = -position.x / position.scale;
      const minY = -position.y / position.scale;
      const maxX = (size.width - position.x) / position.scale;
      const maxY = (size.height - position.y) / position.scale;
      for (const item of terrain.foregroundPlantings || []) {
        if (item.x + item.width/2 < minX || item.x - item.width/2 > maxX || item.y < minY || item.y-item.height > maxY) continue;
        scene.push({depth:item.y, order:2, paint() {
          ctx.save();
          if (terrain.foregroundPlantMask) ctx.clip(terrain.foregroundPlantMask, 'evenodd');
          ctx.translate(item.x,item.y);
          if (item.flip) ctx.scale(-1,1);
          ctx.drawImage(item.image,...item.rect,-item.width/2,-item.height,item.width,item.height);
          ctx.restore();
        }});
      }
    }

    function highlight(rect, line, fill, scale) {
      if (!rect || !Number.isFinite(rect.x) || !Number.isFinite(rect.y)) return;
      const {x, y, w = 1, h = 1} = rect;
      ctx.strokeStyle = line;
      ctx.fillStyle = fill;
      ctx.lineWidth = 1.8 / scale;
      ctx.strokeRect(x + .05, y + .05, w - .1, h - .1);
      ctx.fillRect(x + .06, y + .06, w - .12, h - .12);
    }

    function drawInfluenceFrame(site, colors, scale) {
      const {x, y, w, h} = site;
      const inset = .07;
      const innerW = w - inset * 2;
      const innerH = h - inset * 2;
      ctx.fillStyle = colors.wash;
      ctx.fillRect(x + inset, y + inset, innerW, innerH);
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 5.4 / scale;
      ctx.strokeRect(x + inset, y + inset, innerW, innerH);
      ctx.strokeStyle = colors.rim;
      ctx.lineWidth = 2.8 / scale;
      ctx.strokeRect(x + inset, y + inset, innerW, innerH);
    }

    function drawInfluenceMarker(site, position, source = false) {
      const {scale} = position;
      const x = Math.round(position.x + (site.x + site.w / 2) * scale);
      const y = Math.round(position.y + (site.y + site.h - .07) * scale);
      if (x < 0 || x > size.width || y < 0 || y > size.height) return;
      const r = site.w * scale < 16 ? 4 : 6;
      const colors = source ? influenceSourceColors : influenceBenefitColors;
      ctx.beginPath();
      if (source) {
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
        ctx.closePath();
      } else {
        ctx.roundRect(x - r, y - r, r * 2, r * 2, Math.min(2, r - 1));
      }
      ctx.fillStyle = colors.rim;
      ctx.fill();
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (!source) {
        ctx.fillStyle = colors.edge;
        ctx.fillRect(x - 2.5, y - .65, 5, 1.3);
        ctx.fillRect(x - .65, y - 2.5, 1.3, 5);
      }
    }

    function drawLocked(scale) {
      const next = plan.bridges.find(bridge => unlocked(bridge.from) && !unlocked(bridge.to));
      for (const region of plan.regions) {
        if (unlocked(region.id)) continue;
        const {path} = coastlines[region.id];
        ctx.globalCompositeOperation = 'saturation';
        ctx.fillStyle = '#888';
        ctx.fill(path);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#28282837';
        ctx.fill(path);
        if (region.id === next?.to) {
          ctx.save();
          ctx.clip(path);
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#d3e9b7';
          ctx.lineWidth = Math.max(1.6 / scale, .10);
          ctx.stroke(path);
          ctx.restore();
        }
      }
    }

    function drawRegionLabels(position) {
      lockedLabels.length = 0;
      const {scale} = position;
      const fontSize = clamp(Math.round(10 + scale * .32), 12, 15);
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      const fontFamily = '"QingNiaoHuaGuangJianFangSong", "Songti SC", SimSun, serif';
      const titleFont = `700 ${fontSize}px ${fontFamily}`;
      const statusSize = fontSize - 3;
      const statusFont = `400 ${statusSize}px ${fontFamily}`;
      const stackedHeight = fontSize + statusSize + 7;
      for (const region of plan.regions) {
        const locked = !unlocked(region.id);
        const marker = region.marker || region.view;
        const zone = region.label;
        const [wx, wy] = zone ? [zone.x + zone.w / 2, zone.y + zone.h / 2] : marker;
        const x = position.x + wx * scale;
        const y = position.y + wy * scale;
        if (x < -80 || x > size.width + 80 || y < -30 || y > size.height + 30) continue;
        const index = locked ? plan.bridges.findIndex(bridge => bridge.to === region.id) : -1;
        const adjacent = index >= 0 && unlocked(plan.bridges[index].from);
        const maxWidth = zone ? zone.w * scale - 2 : Infinity;
        const maxHeight = zone ? zone.h * scale - 2 : Infinity;
        const padding = 12;
        const status = state?.owned?.[region.id] ? '失联'
          : adjacent ? bridgeBuilt(index) ? '待购地' : '待建桥' : '未解锁';
        const fullLabel = `${region.name} · ${status}`;
        ctx.font = titleFont;
        const showInline = locked && ctx.measureText(fullLabel).width + padding <= maxWidth;
        const showStacked = locked && !showInline && maxHeight >= stackedHeight;
        const text = showInline ? fullLabel : region.name;
        const width = Math.min(ctx.measureText(text).width + padding, maxWidth);
        const height = Math.min(showStacked ? stackedHeight : fontSize + 7, maxHeight);
        if (width <= padding || height <= 5) continue;
        const left = x - width / 2;
        const top = y - height / 2;
        ctx.beginPath();
        ctx.roundRect(left, top, width, height, 4);
        ctx.fillStyle = adjacent ? '#3e654a' : locked ? '#e5d6b9' : '#f9ebcb';
        ctx.fill();
        ctx.strokeStyle = adjacent ? '#d9e1a8' : locked ? '#886f52' : '#775132';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = adjacent ? '#fff2d0' : locked ? '#4f3d2d' : '#493822';
        ctx.fillText(text, x, y + (showStacked ? -(statusSize + 3) / 2 : .45), width - padding);
        if (showStacked) {
          ctx.font = statusFont;
          ctx.fillText(status, x, y + (fontSize + 3) / 2, width - padding);
        }
        if (locked) lockedLabels.push({left, top, width, height, marker, id:region.id});
      }
      ctx.restore();
    }

    function drawClosedLabels(position, labels) {
      ctx.save();
      ctx.font = '700 10px "QingNiaoHuaGuangJianFangSong", "Songti SC", SimSun, serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      for (const {spriteX, spriteTop, w} of labels) {
        const x = position.x + spriteX * position.scale;
        const top = position.y + spriteTop * position.scale;
        if (x < 0 || x > size.width || top + position.scale < 0 || top > size.height) continue;
        const compact = w * position.scale < 14;
        const width = compact ? 9 : 27;
        const height = compact ? 9 : 14;
        const y = Math.max(height / 2 + 1, top - height / 2 + 2);
        ctx.beginPath();
        ctx.roundRect(x - width / 2, y - height / 2, width, height, compact ? 4 : 2.5);
        ctx.fillStyle = '#913f30';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#ffedc0';
        ctx.stroke();
        ctx.fillStyle = '#fff4d7';
        if (compact) ctx.fillRect(x - 2.35, y - .6, 4.7, 1.2);
        else ctx.fillText('停业', x, y + .5);
      }
      ctx.restore();
    }

    function paint() {
      frame = 0;
      if (!size.width || !size.height) return;
      const position = view();
      if (reportCameraRegion) {
        reportCameraRegion = false;
        const regionId = regionAt?.(Math.floor(camera.x), Math.floor(camera.y));
        if (regionId >= 0) onRegionChange?.(regionId);
      }
      const {scale} = position;
      ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      ctx.fillStyle = '#449da9';
      ctx.fillRect(0, 0, size.width, size.height);
      ctx.save();
      ctx.translate(position.x, position.y);
      ctx.scale(scale, scale);
      ctx.imageSmoothingEnabled = true;
      terrain.paintWater?.(ctx, {x:-position.x / scale, y:-position.y / scale,
        w:size.width / scale, h:size.height / scale});
      terrain.paintScenery?.(ctx);
      ctx.drawImage(terrain, left, top, worldWidth, worldHeight);
      const buildings = [...(state?.buildings || [])].sort((a, b) => a.y + a.h - b.y - b.h);
      drawGrid(scale, buildings);
      drawBridges(scale);
      const scene = [];
      const closedLabels = [];
      drawPeople(buildings, scene);
      for (const item of buildings) {
        const layer = buildingLayer(item);
        if (!layer) continue;
        scene.push(layer);
        if (populationShortfalls?.has(item.id)) {
          closedLabels.push({spriteX:layer.spriteX, spriteTop:layer.spriteTop, w:item.w});
        }
      }
      drawPlantings(scene, position);
      scene.sort((a,b) => a.depth-b.depth || a.order-b.order);
      for (const item of scene) item.paint();
      drawLocked(scale);
      highlight(state?.pending, '#bc7f31', '#d9a65b36', scale);
      if (influence) {
        if (!placement) drawInfluenceFrame(influence.source, influenceSourceColors, scale);
        for (const {site} of influence.affected) {
          drawInfluenceFrame(site, influenceBenefitColors, scale);
        }
      }
      if (placement) {
        const stroke = placement.valid ? '#287455' : '#af4938';
        highlight(placement, stroke, placement.valid ? '#56a67770' : '#c3605060', scale);
        const {x, y, w, h} = placement;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1 / scale;
        ctx.beginPath();
        for (let col = 1; col < w; col += 1) {
          ctx.moveTo(x + col, y + .05);
          ctx.lineTo(x + col, y + h - .05);
        }
        for (let row = 1; row < h; row += 1) {
          ctx.moveTo(x + .05, y + row);
          ctx.lineTo(x + w - .05, y + row);
        }
        ctx.stroke();
        if (placement.valid) buildingLayer(placement, .64)?.paint();
      }
      ctx.restore();
      drawRegionLabels(position);
      drawClosedLabels(position, closedLabels);
      if (influence?.inspection) {
        for (const {site} of influence.affected) drawInfluenceMarker(site, position);
        drawInfluenceMarker(influence.source, position, true);
      }
      canvas.dataset.mapZoom = camera.zoom.toFixed(3);
    }

    function local(event) {
      const box = canvas.getBoundingClientRect();
      return {x: event.clientX - box.left, y: event.clientY - box.top};
    }

    function pair() {
      const [first, second] = pointers.values();
      return {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2,
        span: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y))};
    }

    function worldPoint(point, position) {
      return {x: (point.x - position.x) / position.scale, y: (point.y - position.y) / position.scale};
    }

    function zoomAt(zoom, anchor, point, base) {
      camera.zoom = clamp(zoom, 1, 5.5);
      camera.x = anchor.x + (size.width / 2 - point.x) / (base * camera.zoom);
      camera.y = anchor.y + (size.height / 2 - point.y) / (base * camera.zoom);
      reportCameraRegion = true;
      queue();
    }

    const listen = (name, callback, options) => canvas.addEventListener(name, callback, {signal: controller.signal, ...options});

    listen('pointerdown', event => {
      if ((event.pointerType !== 'touch' && event.button !== 0) || pointers.size >= 2 || !size.width) return;
      const point = local(event);
      tap = null;
      pointers.set(event.pointerId, point);
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // The pointer may already have ended before capture on some devices.
      }
      if (pointers.size === 1) {
        gesture = {start: point, last: point, moved: false};
      } else {
        if (!gesture?.moved) window.SongTownSfx?.play('map-pinch');
        const center = pair();
        gesture = {pinch: true, zoom: camera.zoom, span: center.span, anchor: worldPoint(center, view())};
      }
    });
    listen('pointermove', event => {
      if (!pointers.has(event.pointerId) || !gesture) return;
      const point = local(event);
      pointers.set(event.pointerId, point);
      if (gesture.pinch) {
        const center = pair();
        zoomAt(gesture.zoom * center.span / gesture.span, gesture.anchor, center, view().base);
        return;
      }
      if (!gesture.moved && Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) < 5) return;
      if (!gesture.moved) window.SongTownSfx?.play('map-drag');
      const {scale} = view();
      camera.x -= (point.x - gesture.last.x) / scale;
      camera.y -= (point.y - gesture.last.y) / scale;
      gesture.last = point;
      gesture.moved = true;
      reportCameraRegion = true;
      queue();
    });
    function endPointer(event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);
      if (event.type === 'pointerup' && gesture && !gesture.pinch && !gesture.moved) {
        const point = local(event);
        if (Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) < 5) {
          // Labels on the shore still open the locked district they name.
          const label = !placement && lockedLabels.find(({left, top, width, height, id}) =>
            !unlocked(id) && point.x >= left && point.x <= left + width && point.y >= top && point.y <= top + height);
          const hit = label ? {x:label.marker[0], y:label.marker[1]} : worldPoint(point, view());
          const x = Math.floor(hit.x);
          const y = Math.floor(hit.y);
          if (x >= 0 && y >= 0 && x < plan.width && y < plan.height) tap = {x, y};
        }
      }
      const remaining = pointers.values().next().value;
      gesture = remaining ? {start: remaining, last: remaining, moved: true} : null;
    }
    listen('pointerup', endPointer);
    listen('pointercancel', endPointer);
    listen('lostpointercapture', endPointer);
    listen('click', () => {
      const target = tap;
      tap = null;
      if (target) onTap?.(target);
    });
    listen('wheel', event => {
      if (!size.width) return;
      event.preventDefault();
      if (event.deltaY && event.timeStamp - lastWheelAt > 180) window.SongTownSfx?.play('map-pinch');
      lastWheelAt = event.timeStamp;
      const point = local(event);
      const position = view();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1;
      const rate = clamp(-event.deltaY * unit * .0023, -.5, .5);
      zoomAt(camera.zoom * Math.exp(rate), worldPoint(point, position), point, position.base);
    }, {passive: false});

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    return {
      draw(nextState, nextPlacement, nextInfluence = null, nextPopulationShortfalls = null) {
        state = nextState;
        placement = nextPlacement;
        influence = nextInfluence;
        populationShortfalls = nextPopulationShortfalls;
        const previous = active;
        const first = plan.regions[0].id;
        const reachable = [first];
        active = new Set(reachable);
        for (let offset = 0; offset < reachable.length; offset += 1) {
          const ready = reachable[offset];
          plan.bridges.forEach(({from, to}, index) => {
            const neighbor = from === ready ? to : to === ready ? from : null;
            if (neighbor === null || active.has(neighbor) || !bridgeBuilt(index) || !state?.owned?.[neighbor]) return;
            active.add(neighbor);
            reachable.push(neighbor);
          });
        }
        if (previous.size !== active.size || reachable.some(id => !previous.has(id))) repaintTerrain?.(active);
        queue();
      },
      focus,
      resize,
      screenY({y, h}) {
        const position = view();
        return canvas.getBoundingClientRect().top + position.y + (y + h / 2) * position.scale;
      },
      destroy() {
        controller.abort();
        observer.disconnect();
        cancelAnimationFrame(frame);
      },
    };
  }

  window.SongTownMap = {create};
})();
