(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const game = byId('song-game');
  const assets = window.songPrototypeAssets;
  const screens = Object.fromEntries(['home', 'city', 'build', 'challenge'].map(name => [name, byId(`${name}-screen`)]));
  const drawer = byId('drawer-backdrop');
  const drawerBody = byId('drawer-body');
  const drawerTitle = byId('drawer-title');
  const core = window.SongTownCore.create({plan: mapPlan});
  const formatter = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});
  const currency = value => formatter.format(Math.max(0, value));
  const groupTypes = {
    住宅: ['house1', 'house2', 'house3'],
    商业: ['produce', 'snack', 'food', 'rice', 'goods', 'shophouse', 'cloth', 'tea', 'medicine', 'books', 'inn', 'tavern'],
    设施: ['pavilion', 'stage', 'boat', 'cart', 'wood', 'arch'],
  };
  const milestones = [
    { amount: 50, name: '初开市集' },
    { amount: 100, name: '街巷渐兴' },
    { amount: 250, name: '商贾云集' },
    { amount: 500, name: '小试牛刀' },
    { amount: 1000, name: '日进斗金' },
    { amount: 2000, name: '百业兴旺' },
    { amount: 5000, name: '一城繁华' },
  ];
  const saveKey = 'song-town-achievements-v1';
  function stored(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function persist(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Current session remains playable. */ }
  }
  const savedAwards = stored(saveKey, []);
  // Preserve the third tier for players who earned it at the old prototype threshold.
  const awards = new Set(Array.isArray(savedAwards) ? savedAwards.map(amount => amount === 200 ? 250 : amount) : []);
  const awardSeconds = new Map();
  let page = 'home';
  let tab = '住宅';
  let chosen = null;
  let anchor = null;
  let placement = null;
  let placing = false;
  let movingSite = null;
  let map = null;
  let mapData;
  let blueprintSheet;
  let challenge = null;
  let cityFocus = false;
  let previousFocus;
  let toastTimer;

  const images = [assets.buildings, assets.landscape, assets.textures, assets.colors, assets.people];
  if (assets.blueprints) images.push(assets.blueprints);
  const artReady = Promise.all(images.map(src => {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image);
  })).then(([image, landscape, textures, colors, people, blueprints]) => {
    window.songSpriteImage = landscape;
    window.songTextureImage = textures;
    window.songSpriteRects = assets.landscapeRects;
    window.songTextureRects = assets.textureRects;
    blueprintSheet = blueprints;
    mapData = {art: {image, rects: assets.buildingRects}, people: {image:people, rects:assets.peopleRects},
      landscape: {...mapPlan, paintWaterfront: paintSongWaterfront, colorPlants: {image: colors, rects: assets.colorRects}}};
  });

  function button(key, label, {primary = false, disabled = false} = {}) {
    return `<button class="game-button${primary ? ' game-button--green' : ''}" type="button" data-action="${key}"${disabled ? ' disabled' : ''}>${label}</button>`;
  }

  function closeDrawer(restore = true) {
    drawer.hidden = true;
    if (restore && previousFocus?.isConnected) previousFocus.focus({preventScroll: true});
  }

  function panel(title, markup, actions = {}) {
    if (drawer.hidden) previousFocus = document.activeElement;
    drawerTitle.textContent = title;
    drawerBody.innerHTML = markup;
    drawerBody.scrollTop = 0;
    drawer.hidden = false;
    for (const element of drawerBody.querySelectorAll('[data-action]')) {
      element.addEventListener('click', () => actions[element.dataset.action]?.());
    }
    byId('close-drawer').focus({preventScroll: true});
  }

  function toast(message) {
    const el = byId('city-toast');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2900);
  }

  function reportError(message) {
    if (drawer.hidden && page === 'city') return toast(message);
    if (drawer.hidden) panel('提示', '<p class="warning" data-error></p>');
    let slot = drawerBody.querySelector('[data-error]');
    if (!slot) {
      slot = document.createElement('p');
      slot.className = 'warning';
      slot.dataset.error = '';
      drawerBody.append(slot);
    }
    slot.textContent = message;
  }

  function run(result, success) {
    if (!result.ok) return reportError(result.error);
    success?.(result);
    return result;
  }

  function updateCity() {
    const city = core.summary();
    byId('city-cash').textContent = currency(Math.floor(city.cash));
    byId('city-pop').textContent = currency(city.population);
    byId('city-income').textContent = `+${currency(city.income)}`;
    byId('resume-city-build').hidden = !core.state.pending || placing;
    byId('enter-city').textContent = core.state.savedAt ? '继续营造' : '开始营造';
  }

  function redraw() {
    updateCity();
    map?.draw(core.state, placement);
  }

  function show(name) {
    if (page === 'challenge' && name !== 'challenge') challenge?.hide();
    closeDrawer(false);
    page = name;
    for (const [id, screen] of Object.entries(screens)) screen.hidden = id !== name;
    updateCity();
    if (name === 'city') {
      requestAnimationFrame(() => { map?.resize(); redraw(); });
    } else if (name === 'build') {
      resetBoard();
    }
  }

  async function enterCity() {
    const launch = byId('enter-city');
    try {
      launch.disabled = true;
      await artReady;
      show('city');
      if (!map) {
        const landscape = {...mapData.landscape, regionAt};
        const initialActive = new Set(core.summary().regions.filter(region => region.active).map(region => region.id));
        const terrain = makeRiverTerrain(landscape, {activeRegions: initialActive});
        const repaintTerrain = activeRegions => makeRiverTerrain(landscape, {canvas: terrain, activeRegions});
        map = window.SongTownMap.create({canvas: byId('city-map'), plan: mapPlan, terrain, initialActive, repaintTerrain,
          art: mapData.art, people: mapData.people, fit: fitSongTownSprite, onTap: tapMap, banks: songTownProgressiveBanks});
      }
      if (!cityFocus) {
        map.focus(0);
        cityFocus = true;
      }
      redraw();
    } catch (error) {
      console.error(error);
      reportError('城市地图读取失败，请重新打开页面再试。');
    } finally { launch.disabled = false; }
  }

  function regionAt(x, y) {
    return songTownProgressiveBanks.findIndex(({top, rows}) => {
      const row = rows[y - top];
      return row && x >= row[0] && x <= row[1];
    });
  }

  const inside = (rect, x, y) => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
  const entryOf = () => core.catalog[chosen];

  function endPlacement() {
    placing = false;
    movingSite = null;
    chosen = null;
    anchor = null;
    placement = null;
    byId('placement-bar').hidden = true;
    redraw();
  }

  function candidateAt(type, at) {
    const entry = core.catalog[type];
    const spaces = entry.kind === 'dock' ? mapPlan.specialSlots : entry.kind === 'road' ? mapPlan.roads : mapPlan.plots;
    const space = spaces.find(plot => inside(plot, at.x, at.y));
    const checkAt = (x,y) => movingSite ? core.canMove(movingSite.id,x,y) : core.canPlace(type,x,y);
    if (!space || space.w < entry.w || space.h < entry.h) {
      const check = checkAt(at.x,at.y);
      return {x: at.x, y: at.y, w: entry.w, h: entry.h, valid: false, reason: check.error || '这块地放不下该建筑。'};
    }
    const settle = (origin, size, span, spot) => Math.max(origin, Math.min(origin + size - span, spot));
    const x = settle(space.x, space.w, entry.w, at.x);
    const y = settle(space.y, space.h, entry.h, at.y);
    const check = checkAt(x,y);
    return {x, y, w: entry.w, h: entry.h, valid: check.ok, reason: check.error, cost: check.cost, free: check.free};
  }

  function showPlacement() {
    const entry = entryOf();
    closeDrawer();
    placing = true;
    placement = null;
    byId('placement-note').textContent = `${movingSite ? '移动' : '选择'}${entry.label}${movingSite ? '到新位置' : `的${entry.kind === 'dock' ? '泊位' : entry.kind === 'road' ? '道路格' : '地块'}`}`;
    byId('placement-bar').hidden = false;
    redraw();
  }

  const thumbs = new Map();
  function thumbnail(type) {
    if (thumbs.has(type)) return thumbs.get(type);
    const rect = mapData?.art.rects[type];
    if (!rect) return '';
    const canvas = document.createElement('canvas');
    canvas.width = rect[2];
    canvas.height = rect[3];
    canvas.getContext('2d').drawImage(mapData.art.image, ...rect, 0, 0, canvas.width, canvas.height);
    const uri = canvas.toDataURL('image/png');
    thumbs.set(type, uri);
    return uri;
  }

  function openCatalog(initial = null) {
    if (core.state.pending) return show('build');
    anchor = initial;
    if (!chosen || !groupTypes[tab].includes(chosen)) chosen = groupTypes[tab][0];
    const entry = entryOf();
    const width = `${entry.w}×${entry.h} 格`;
    const rate = entry.income ? `普通品质 +${entry.income} 钱／分钟。` : '';
    const pop = entry.population ? `普通品质 +${entry.population} 人。` : '';
    const requirement = entry.minPopulation ? `本区需 ${entry.minPopulation} 人。` : '';
    const free = core.canStartFree(chosen);
    const keys = groupTypes[tab];
    const tabs = Object.keys(groupTypes);
    const actions = Object.fromEntries(tabs.map((kind, index) => [`tab-${index}`, () => {
      tab = kind;
      chosen = groupTypes[tab][0];
      openCatalog(anchor);
    }]));
    keys.forEach(type => { actions[`pick-${type}`] = () => { chosen = type; openCatalog(anchor); }; });
    actions.place = () => {
      if (entry.kind === 'bridge') return openExpansion(chosen);
      if (anchor) return confirmPlacement(anchor);
      showPlacement();
    };
    const typeCards = keys.map(type => {
      const info = core.catalog[type];
      return `<button type="button" class="catalog-card" data-action="pick-${type}" aria-pressed="${type === chosen}"><b>${info.label}</b><img alt="" src="${thumbnail(type)}"><span>${core.canStartFree(type) ? '首次可免费' : `${info.cost} 钱`}</span></button>`;
    }).join('');
    panel('选择建筑', `<div class="tabs">${tabs.map((kind, index) => button(`tab-${index}`, kind, {primary: kind === tab})).join('')}</div>
      <div class="catalog-grid">${typeCards}</div><div class="catalog-details"><p><strong>${entry.label}</strong> · ${entry.kind === 'bridge' ? '预设桥位' : width}</p>
      <p>${free ? '可使用本城一次免费开工机会。' : `开工 ${entry.cost} 钱。`}${pop}${rate}${requirement}</p></div>
      <div class="action-row">${button('place', entry.kind === 'bridge' ? '查看桥位' : anchor ? '确认选址' : '在地图选址', {primary:true})}</div>`, actions);
  }

  function confirmPlacement(at) {
    anchor = at;
    placement = candidateAt(chosen, at);
    placing = true;
    map?.draw(core.state, placement);
    const site = placement;
    const entry = entryOf();
    if (movingSite && site.valid) {
      const old = movingSite;
      const preview = window.SongTownCore.create({plan:mapPlan,store:{getItem:() => JSON.stringify(core.state)}});
      const before = core.summary();
      preview.move(old.id,site.x,site.y);
      const after = preview.summary();
      const delta = after.income - before.income;
      const sign = delta < 0 ? '−' : '+';
      panel(`移动${entry.label}`, `<p>预计全城收益 ${sign}${currency(Math.abs(delta))} 钱／分钟</p>
        <div class="action-row">${button('retry','另选位置')}${button('move','确认移动',{primary:true})}</div>`, {
        retry: showPlacement,
        move: () => run(core.move(old.id,site.x,site.y), () => {endPlacement(); closeDrawer(); toast('已移到新地块');}),
      });
      return;
    }
    panel(entry.label, `<p>占地 ${entry.w}×${entry.h} 格</p>
      ${site.valid ? `<p>${site.free ? '本次开工免费，将使用本城的免费机会。' : `开工 ${site.cost} 钱`}</p>` : '<p class="warning" data-error></p>'}
      <div class="action-row">${button('retry', '另选位置')}${button('start', movingSite ? '确认移动' : '开始搭建', {primary:true, disabled: !site.valid})}</div>`, {
      retry: showPlacement,
      start: () => run(core.start(chosen, site.x, site.y), () => { endPlacement(); show('build'); }),
    });
    if (!site.valid) reportError(site.reason);
  }

  function tapMap({x, y}) {
    if (placing && chosen) return confirmPlacement({x,y});
    const bridgeIndex = mapPlan.bridges.findIndex(item => inside(item,x,y));
    if (bridgeIndex >= 0) return openBridge(bridgeIndex);
    const zone = regionAt(x, y);
    if (zone >= 0 && !core.summary().active[zone]) return openRegion(zone);
    const building = core.state.buildings.find(item => inside(item,x,y));
    if (building) return openBuilding(building);
    if (core.state.pending) return show('build');
    if (mapPlan.plots.some(item => inside(item,x,y))) {
      chosen = null;
      tab = '住宅';
      return openCatalog({x,y});
    }
    if (mapPlan.specialSlots.some(item => inside(item,x,y))) {
      tab = '设施';
      chosen = 'boat';
      return openCatalog({x,y});
    }
    if (mapPlan.roads.some(item => inside(item,x,y))) {
      tab = '设施';
      chosen = 'cart';
      return openCatalog({x,y});
    }
    toast('点选方格地块或预留桥位');
  }

  function openBuilding(site) {
    const entry = core.catalog[site.type];
    const upgrade = site.quality === '精品' && entry.upgrade;
    const upgradeCost = upgrade ? core.catalog[entry.upgrade].cost - entry.cost : 0;
    panel(entry.label, `<p>${site.quality} · 占地 ${site.w}×${site.h} 格</p>
      ${upgrade ? `<p>可升为${core.catalog[entry.upgrade].label}，补 ${upgradeCost} 钱。</p>` : ''}
      <div class="action-row">${button('remove', '拆除')}${button('move', '移动建筑')}${upgrade ? button('upgrade', '原址加层', {primary:true}) : ''}</div>`, {
      remove: () => confirmRemoval(site),
      move: () => { movingSite = site; chosen = site.type; showPlacement(); },
      upgrade: () => run(core.startUpgrade(site.id), () => show('build')),
    });
  }

  function confirmRemoval(site, index = -1) {
    const bridge = index >= 0;
    const city = core.summary();
    const lost = bridge ? city.regions.filter(r => r.id >= site.to && r.active) : [];
    const revenue = lost.reduce((sum, r) => sum + r.income, 0);
    const refund = (site.invested ?? core.catalog[site.type].cost) / 2;
    panel(`拆除${core.catalog[site.type].label}`, `<p>返还 ${currency(refund)} 钱。</p>
      ${lost.length ? `<p class="warning">${lost.map(r => r.name).join('、')}会失联，每分钟减少 ${currency(revenue)} 钱。修通桥梁后恢复营业。</p>` : ''}
      <div class="action-row">${button('cancel', '取消')}${button('remove', '确认拆除', {primary:true})}</div>`, {
      cancel: () => bridge ? openBridge(index) : openBuilding(site),
      remove: () => run(core.remove(site.id), result => { closeDrawer(); redraw(); toast(`已拆除，返还 ${currency(result.refund)} 钱`); }),
    });
  }

  function openBridge(index, preferred = null) {
    const data = mapPlan.bridges[index];
    const built = core.state.bridges[index];
    const summary = core.summary();
    const canBuild = summary.active[data.from] || summary.active[data.to];
    const near = mapPlan.regions[data.from].name;
    const far = mapPlan.regions[data.to].name;
    const price = core.catalog.wood.cost;
    panel(`${index + 1} 号桥`, `<p>${near} · ${far}</p><p>${built ? `已建${core.catalog[built.type].label}` : `造桥 ${price} 钱`}</p>
      ${!canBuild && !built ? '<p class="warning">请先开放相邻城区。</p>' : ''}
      <div class="action-row">${built ? button('remove', '拆桥') + button('replace', built.type === 'wood' ? '换石拱桥' : '换木平桥', {primary:true,disabled:!canBuild}) : button('wood', '建木平桥', {primary:preferred !== 'arch', disabled:!canBuild}) +
        button('arch', '建石拱桥', {primary:preferred === 'arch', disabled:!canBuild})}</div>`, {
      wood: () => run(core.startBridge(index, 'wood'), () => show('build')),
      arch: () => run(core.startBridge(index, 'arch'), () => show('build')),
      remove: () => confirmRemoval(built, index),
      replace: () => run(core.replaceBridge(index,built.type === 'wood' ? 'arch' : 'wood'), () => {redraw(); openBridge(index);}),
    });
  }

  function openRegion(id, preferred = null) {
    const current = core.summary();
    const region = current.regions[id];
    const inbound = mapPlan.bridges.findIndex(item => item.to === id);
    const crossing = mapPlan.bridges[inbound];
    const bridge = core.state.bridges[inbound];
    const canBuy = Boolean(bridge && current.active[crossing?.from]);
    const area = mapPlan.plots.filter(p => p.region === id).reduce((sum,p) => sum + p.w * p.h, 0);
    const stateLabel = region.active ? '已连通' : region.owned ? '已购入 · 待恢复连通' : '未解锁';
    panel(region.name, `<p>${stateLabel} · ${area} 格可建</p>
      ${region.owned ? `<p>本区人口 ${region.population} · 收益 +${currency(region.income)}／分钟</p>` : `<p>建通桥梁后可购地。地价 ${region.price} 钱。</p>
        <p class="${region.qualified ? 'ok' : 'warning'}">${region.qualified ? '收入资格已达成' : `全城收益需达 ${region.incomeTarget} 钱／分钟并持续 ${region.qualificationSeconds} 秒。`}</p>`}
      <div class="action-row">${button('show', '查看位置')}
      ${inbound >= 0 && !region.active ? button('bridge', `查看 ${inbound + 1} 号桥`) : ''}
      ${!region.owned && canBuy ? button('buy', '购买土地', {primary:true}) : ''}</div>`, {
      show: () => { closeDrawer(); map.focus(id); redraw(); },
      bridge: () => openBridge(inbound, preferred),
      buy: () => run(core.buyRegion(id), () => { closeDrawer(); map.focus(id); redraw(); toast(`${region.name}已开放`); }),
    });
  }

  function openExpansion(preferred) {
    if (core.state.pending) return show('build');
    endPlacement();
    const regions = core.summary().regions;
    panel('扩地', `<div class="entry-list">${regions.map(region => `<button type="button" data-action="region-${region.id}"><b>${region.name}</b>
      <span>${region.active ? '已开放' : region.owned ? '失联' : `${region.price} 钱`}</span></button>`).join('')}</div>`,
    Object.fromEntries(regions.map(region => [`region-${region.id}`, () => openRegion(region.id, preferred)])));
  }

  function openAchievements() {
    const income = core.summary().income;
    panel('成就', `<p>当前收益 +${currency(income)} 钱／分钟</p><div class="entry-list">${milestones.map(({amount, name}) =>
      `<div class="achievement"${awards.has(amount) ? ' aria-current="true"' : ''}><div><b>${name}</b><small>${currency(amount)} 钱／分钟</small></div><small>${awards.has(amount) ? '已达成' : '持续达标 10 秒'}</small></div>`).join('')}</div>`);
  }

  function settings() {
    panel('设置', `<div class="action-row">${page === 'city' ? button('home', '返回首页', {primary:true}) : ''}${button('reset', '重新开始营造')}</div>`, {
      home: () => { endPlacement(); show('home'); },
      reset: () => panel('重新开始营造', '<p>确认后会清空这台设备上的城市存档。</p><div class="action-row">' +
        button('back', '取消') + button('confirm', '确认重新开始', {primary:true}) + '</div>', {
        back: settings,
        confirm: () => {
          core.reset(); awards.clear(); awardSeconds.clear(); persist(saveKey, []);
          endPlacement(); cityFocus = false; show('home');
        },
      }),
    });
  }

  const board = byId('build-board');
  const brush = board.getContext('2d');
  const releaseControl = byId('release-piece');
  const buildFeedback = byId('build-feedback');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DROP_MS = 300;
  const REDUCED_DROP_MS = 150;
  const DROP_GAP = 7;
  const SWING_LENGTH = 5.8;
  const SWING_ANGLE = .26;
  const SWING_PERIOD = 3400;
  const GRADE_MS = 400;
  const SNAP_MS = 180;
  const boardLayouts = Object.keys(core.catalog).map(type => core.blueprintFor(type));
  const maxBlueprintWidth = Math.max(...boardLayouts.map(layout => layout.cols));
  const maxBlueprintHeight = Math.max(...boardLayouts.map(layout => layout.rows));
  const swingRoom = SWING_LENGTH * Math.sin(SWING_ANGLE);
  let boardAt = 0;
  let swingTime = 0;
  let swingSide = 1;
  let boardGraphic;
  let boardFrame = 0;
  let falling = null;
  let impact = null;
  let landed = null;

  function resetBoard() {
    boardAt = performance.now();
    swingTime = 0;
    swingSide = 1;
    landed = null;
    boardGraphic = null;
    if (falling?.project !== core.state.pending) falling = null;
    clearImpact();
    updateBuild();
    if (!boardFrame) boardFrame = requestAnimationFrame(drawBoard);
    if (core.state.pending?.failed) buildFailure();
  }

  function updateBuild() {
    const project = core.state.pending;
    if (!project) return;
    const label = core.catalog[project.type].label;
    byId('build-title').textContent = `${project.kind === 'upgrade' ? '加层' : '搭建'}${label}`;
    byId('build-progress').textContent = `${project.placed}/${project.total}`;
    byId('build-accuracy').textContent = `${Math.round(project.accuracy)}%`;
    byId('build-misses').textContent = `${project.misses}/3`;
    byId('build-prompt').hidden = Boolean(falling) || project.attempts > 0 || project.placed > 0 || project.failed;
    releaseControl.disabled = project.failed;
    releaseControl.setAttribute('aria-disabled', String(Boolean(falling) || project.failed));
    releaseControl.setAttribute('aria-busy', String(Boolean(falling)));
  }

  function clearImpact() {
    impact = null;
    buildFeedback.textContent = '';
    delete buildFeedback.dataset.grade;
  }

  function paintBoardPiece(cell, center, y, side, angle = 0) {
    brush.save();
    brush.translate(center, y);
    if (angle) brush.rotate(angle);
    if (blueprintSheet && cell.rect) {
      brush.drawImage(blueprintSheet, ...cell.rect, -side / 2, 0, side, side);
    } else {
      brush.fillStyle = '#b7793b';
      brush.fillRect(-side / 2 + 1, 1, side - 2, side - 2);
      brush.strokeStyle = '#633a1c';
      brush.strokeRect(-side / 2 + 1, 1, side - 2, side - 2);
    }
    brush.restore();
  }

  function drawBoard(now) {
    boardFrame = 0;
    if (page !== 'build') return;
    const elapsed = drawer.hidden && !document.hidden ? Math.max(0, Math.min(now - boardAt, 80)) : 0;
    boardAt = now;
    if (impact && now >= impact.scoreUntil) {
      const { after } = impact;
      clearImpact();
      after?.();
    }
    if (falling) {
      falling.elapsed += Math.min(elapsed, Math.max(0, now - falling.releasedAt));
      if (falling.elapsed >= falling.duration) {
        const flight = falling;
        falling = null;
        resolveLanding(flight, now);
      }
    } else swingTime += elapsed;
    const project = core.state.pending || landed;
    const width = board.clientWidth;
    const height = board.clientHeight;
    if (!project || width <= 18 || !height) return;
    const layout = core.blueprintFor(project.type, project.kind);
    const scale = Math.min(2, devicePixelRatio || 1);
    const backWidth = Math.round(width * scale);
    const backHeight = Math.round(height * scale);
    if (board.width !== backWidth || board.height !== backHeight) { board.width = backWidth; board.height = backHeight; }
    brush.setTransform(scale, 0, 0, scale, 0, 0);
    brush.imageSmoothingEnabled = false;
    brush.clearRect(0, 0, width, height);
    const side = Math.min(64, (width - 18) / (maxBlueprintWidth + 2 * (swingRoom + .15)),
      height * .86 / (maxBlueprintHeight + DROP_GAP + SWING_LENGTH));
    const left = (width - layout.cols * side) / 2;
    const bottom = height * .90;
    const top = bottom - layout.rows * side;
    const centerOf = cell => left + (cell.x + .5) * side;
    const topOf = cell => top + cell.y * side;
    const grid = side / 2;
    brush.strokeStyle = '#a9784922';
    brush.lineWidth = 1;
    brush.beginPath();
    for (let x = left % grid; x < width; x += grid) { brush.moveTo(x, 0); brush.lineTo(x, height); }
    for (let y = top % grid; y < height; y += grid) { brush.moveTo(0, y); brush.lineTo(width, y); }
    brush.stroke();
    const target = !project.failed && layout.cells[project.placed];
    const repair = impact?.accepted && impact.snapMs > 0 && now - impact.at < impact.snapMs;
    for (const cell of layout.existing) paintBoardPiece(cell, centerOf(cell), topOf(cell), side);
    layout.cells.forEach((cell, index) => {
      const center = centerOf(cell);
      const y = topOf(cell);
      const built = index < project.placed && !(repair && index === impact.index);
      brush.globalAlpha = built ? 1 : .26;
      paintBoardPiece(cell, center, y, side);
      brush.globalAlpha = 1;
      if (built) return;
      brush.strokeStyle = target === cell ? '#587443' : '#946f4566';
      brush.lineWidth = target === cell ? 2 : 1;
      brush.strokeRect(center - side / 2 + .5, y + .5, side - 1, side - 1);
    });

    if (impact && (repair || !impact.accepted)) {
      const cell = layout.cells[impact.index];
      const age = now - impact.at;
      const snap = repair ? age / impact.snapMs : 0;
      if (!impact.accepted) brush.globalAlpha = .85 * (1 - age / GRADE_MS);
      paintBoardPiece(cell, centerOf(cell) + impact.offset * side * (1 - snap), topOf(cell), side);
      brush.globalAlpha = 1;
    }

    boardGraphic = null;
    if (target) {
      const center = centerOf(target);
      const y = topOf(target);
      const beamY = y - (DROP_GAP + SWING_LENGTH) * side;
      const hangingY = y - DROP_GAP * side;
      const period = SWING_PERIOD * (reducedMotion.matches ? 1.25 : 1);
      const phase = swingTime / period * 2 * Math.PI + swingSide * Math.PI / 2;
      const pose = falling ? null : window.SongTownMotion.pendulum(phase, SWING_LENGTH, SWING_ANGLE);
      // The collar travels slightly to hold the release line level through the swing.
      const lift = falling ? falling.lift : SWING_LENGTH - pose.y;
      const pivotY = beamY + lift * side;
      const beamHalf = Math.min(95, width / 3);
      const beamLeft = Math.max(8, Math.min(width - 2 * beamHalf - 8, center - beamHalf));
      brush.fillStyle = '#633c27';
      brush.fillRect(beamLeft, beamY - 4, 2 * beamHalf, 8);
      brush.fillStyle = '#d3a574';
      brush.fillRect(beamLeft + 2, beamY - 2, 2 * beamHalf - 4, 2);
      brush.fillStyle = '#845537';
      brush.fillRect(center - 3, beamY + 2, 6, 5 + lift * side);

      if (falling) {
        const t = Math.min(1, falling.elapsed / falling.duration);
        paintBoardPiece(target, center + falling.offset * side, hangingY + DROP_GAP * side * t * t, side,
          falling.angle * Math.min(1, (1 - t) * 3));
      } else {
        const angle = reducedMotion.matches ? 0 : -pose.angle;
        const x = center + pose.x * side;
        brush.strokeStyle = '#684e37';
        brush.lineWidth = 2;
        brush.beginPath();
        brush.moveTo(center, pivotY + 3);
        brush.lineTo(x, hangingY + 1);
        brush.stroke();
        paintBoardPiece(target, x, hangingY, side, angle);
        boardGraphic = { offset: pose.x, lift, angle };
      }
    }
    boardFrame = requestAnimationFrame(drawBoard);
  }

  function buildFailure() {
    const project = core.state.pending;
    if (!project) return;
    const used = project.continued;
    const markup = used ? '<p>本轮施工失败，已放拼片停止结算。</p>' :
      `<p>保留已放拼片。支付 ${project.continueCost} 钱续建一次，失误次数归零。</p>`;
    panel(used ? '施工失败' : '施工中断', `${markup}<div class="action-row">${button('abandon', '放弃工程')}
      ${!used ? button('map','返回地图')+button('continue','半价续建',{primary:true}) : ''}</div>`, {
      abandon: () => run(core.abandon(), () => { show('city'); redraw(); }),
      map: () => show('city'),
      continue: () => run(core.continueBuild(), () => { closeDrawer(); resetBoard(); redraw(); }),
    });
  }

  function release() {
    const project = core.state.pending;
    if (!drawer.hidden || !boardGraphic || !project || falling || project.failed) return;
    falling = {
      ...boardGraphic,
      project,
      elapsed: 0,
      releasedAt: performance.now(),
      duration: reducedMotion.matches ? REDUCED_DROP_MS : DROP_MS,
    };
    boardGraphic = null;
    updateBuild();
  }

  function resolveLanding(flight, now) {
    if (flight.project !== core.state.pending) return;
    const old = { ...flight.project };
    const result = core.drop(flight.offset);
    if (!result.ok) return;
    buildFeedback.dataset.grade = result.grade;
    buildFeedback.textContent = `${result.gradeLabel} · ${result.points > 0 ? '+' : ''}${result.points} 分`;
    impact = {
      index: old.placed,
      offset: flight.offset,
      accepted: result.accepted,
      at: now,
      scoreUntil: now + GRADE_MS,
      snapMs: reducedMotion.matches ? 0 : SNAP_MS,
      after: null,
    };
    swingTime = 0;
    swingSide *= -1;
    releaseControl.setAttribute('aria-busy', 'false');
    if (result.completed) {
      landed = {...old, placed:old.total};
      byId('build-progress').textContent = `${old.total}/${old.total}`;
      byId('build-accuracy').textContent = `${result.accuracy.toFixed(1)}%`;
      releaseControl.disabled = true;
      releaseControl.setAttribute('aria-disabled', 'true');
      boardGraphic = null;
      const next = core.catalog[old.type];
      impact.after = () => panel('搭建完成', `<p><strong>${next.label}</strong> · ${result.quality}</p>
        <p>施工精度 ${result.accuracy.toFixed(1)}%</p><div class="action-row">${button('back','返回城市',{primary:true})}</div>`,
      {back: () => {show('city'); redraw(); toast(`${next.label}已完工`);}});
    } else {
      updateBuild();
      if (result.failed) impact.after = buildFailure;
    }
    updateCity();
  }

  byId('close-drawer').addEventListener('click', () => {
    if (page === 'build' && (!core.state.pending || core.state.pending.failed)) return show('city');
    closeDrawer();
    if (page === 'city' && placing && placement) showPlacement();
  });
  drawer.addEventListener('pointerdown', event => {
    if (event.target === drawer) byId('close-drawer').click();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !drawer.hidden) byId('close-drawer').click();
  });
  byId('home-settings').addEventListener('click', settings);
  byId('city-settings').addEventListener('click', settings);
  byId('enter-city').addEventListener('click', enterCity);
  byId('city-build').addEventListener('click', () => { endPlacement(); openCatalog(); });
  byId('city-expand').addEventListener('click', () => openExpansion());
  byId('city-medals').addEventListener('click', openAchievements);
  byId('cancel-placement').addEventListener('click', endPlacement);
  byId('resume-city-build').addEventListener('click', () => show('build'));
  byId('leave-build').addEventListener('click', () => show('city'));
  releaseControl.addEventListener('click', release);
  byId('enter-challenge').addEventListener('click', () => {
    if (!window.SongTownChallenge) return;
    show('challenge');
    challenge ??= window.SongTownChallenge.mount({root: screens.challenge, onBack: () => show('home')});
    challenge.show();
  });

  let previous = performance.now();
  document.addEventListener('visibilitychange', () => { previous = performance.now(); });
  setInterval(() => {
    const now = performance.now();
    const elapsed = Math.min(1.25, (now - previous) / 1000);
    previous = now;
    if (document.hidden || (page !== 'city' && page !== 'build')) return;
    const {income} = core.tick(elapsed);
    for (const {amount, name} of milestones) {
      if (awards.has(amount)) continue;
      const met = income >= amount ? (awardSeconds.get(amount) || 0) + elapsed : 0;
      awardSeconds.set(amount, met);
      if (met >= 10) { awards.add(amount); persist(saveKey, [...awards]); if (page === 'city') toast(`成就达成 · ${name}`); }
    }
    updateCity();
  }, 500);
  setInterval(() => {
    if (!document.hidden && page === 'city' && core.state.buildings.length && !reducedMotion.matches) map?.draw(core.state, placement);
  }, 125);
  updateCity();
})();
