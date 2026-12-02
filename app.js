(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const game = byId('song-game');
  const assets = window.songPrototypeAssets;
  const music = window.SongTownMusic;
  const sfx = window.SongTownSfx;
  const screens = Object.fromEntries(['home', 'city', 'build', 'challenge'].map(name => [name, byId(`${name}-screen`)]));
  const drawer = byId('drawer-backdrop');
  const drawerBody = byId('drawer-body');
  const drawerTitle = byId('drawer-title');
  const core = window.SongTownCore.create({plan: mapPlan});
  const bridgeRequirement = `桥梁须达到精良及以上（精度 ≥${core.bridgeMinAccuracy}%）才可建成`;
  const formatter = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});
  const currency = value => formatter.format(Math.max(0, value));
  const numberText = value => `<span class="numeric">${value}</span>`;
  const ledgerRate = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 5});
  const groupTypes = {
    住宅: ['house1', 'house2', 'house3'],
    商业: ['produce', 'snack', 'food', 'rice', 'goods', 'shophouse', 'cloth', 'tea', 'medicine', 'books', 'inn', 'tavern'],
    设施: ['pavilion', 'stage', 'boat', 'cart', 'wood', 'arch'],
  };
  for (const group of ['商业', '设施']) groupTypes[group].sort((a, b) => core.catalog[a].cost - core.catalog[b].cost);
  const milestones = window.SongTownAchievements.milestones;
  const achievementNotice = window.SongTownAchievements.createNotice({root:game, onReveal: () => sfx.play('unlock')});
  const fontsReady = Promise.all([
    document.fonts.load('16px "DaMengXiuKai"'),
    document.fonts.load('16px "QingNiaoHuaGuangJianFangSong"'),
    document.fonts.load('16px "Song Town Calligraphy"'),
    document.fonts.load('16px "Song Town Reading"'),
    document.fonts.load('16px "Song Challenge Verse"'),
  ]).catch(() => {});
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
  let influenceOverlay = null;
  const populationShortfalls = new Map();
  let placing = false;
  let movingSite = null;
  let map = null;
  let mapData;
  let blueprintSheet;
  let challenge = null;
  let cityFocus = false;
  let viewedRegion = mapPlan.regions[0].id;
  let previousFocus;
  let toastTimer;

  const images = [assets.buildings, assets.landscape, assets.textures, assets.colors, assets.people];
  if (assets.blueprints) images.push(assets.blueprints);
  if (assets.peopleBack) images.push(assets.peopleBack);
  const artReady = Promise.all(images.map(src => {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image);
  })).then(([image, landscape, textures, colors, people, blueprints, peopleBack]) => {
    window.songSpriteImage = landscape;
    window.songTextureImage = textures;
    window.songSpriteRects = assets.landscapeRects;
    window.songTextureRects = assets.textureRects;
    blueprintSheet = blueprints;
    mapData = {art: {image, rects: assets.buildingRects}, people: {image:people, rects:assets.peopleRects, backImage:peopleBack, backRects:assets.peopleBackRects},
      landscape: {...mapPlan, paintWaterfront: paintSongWaterfront, colorPlants: {image: colors, rects: assets.colorRects}}};
  });

  function button(key, label, {primary = false, disabled = false, sound = ''} = {}) {
    return `<button class="game-button${primary ? ' game-button--green' : ''}" type="button" data-action="${key}"${sound ? ` data-sfx="${sound}"` : ''}${disabled ? ' disabled' : ''}>${label}</button>`;
  }

  function closeDrawer(restore = true) {
    drawer.hidden = true;
    if (influenceOverlay) {
      if (influenceOverlay.inspection) {
        screens.city.classList.remove('city-screen--influence');
        byId('influence-map-view').hidden = true;
        map?.resize();
      }
      influenceOverlay = null;
      drawCityMap();
    }
    if (restore && previousFocus?.isConnected) previousFocus.focus({preventScroll: true});
  }

  function panel(title, markup, actions = {}, placementPreview = null, influence = null) {
    if (drawer.hidden) previousFocus = document.activeElement;
    drawerTitle.textContent = title;
    drawerBody.innerHTML = markup;
    drawerBody.scrollTop = 0;
    let abovePreview = false;
    if (placementPreview && map) {
      const {top, height} = game.getBoundingClientRect();
      abovePreview = map.screenY(placementPreview) > top + height / 2;
    }
    drawer.classList.toggle('drawer-backdrop--placement', Boolean(placementPreview));
    drawer.classList.toggle('drawer-backdrop--above', abovePreview);
    if (placementPreview || influenceOverlay !== influence) {
      influenceOverlay = influence;
      drawCityMap();
    }
    drawer.hidden = false;
    for (const element of drawerBody.querySelectorAll('[data-action]')) {
      element.addEventListener('click', () => actions[element.dataset.action]?.());
    }
    byId('close-drawer').focus({preventScroll: true});
  }

  function toast(message, {completed = false} = {}) {
    const el = byId('city-toast');
    el.textContent = message;
    el.classList.toggle('city-toast--complete', completed);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2900);
  }

  function reportError(message) {
    sfx.play('error');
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

  function run(result, success, sound = 'success') {
    if (!result.ok) return reportError(result.error);
    sfx.play(sound);
    success?.(result);
    return result;
  }

  function updateCity() {
    const city = core.summary();
    populationShortfalls.clear();
    for (const site of core.state.buildings) {
      const entry = core.catalog[site.type];
      const population = city.regionPopulation[site.region];
      if (city.active[site.region] && entry.income > 0 && population < entry.minPopulation) {
        populationShortfalls.set(site.id, population);
      }
    }
    byId('city-cash').textContent = currency(Math.floor(city.cash));
    byId('city-pop').textContent = currency(city.population);
    byId('city-income').textContent = `+${currency(city.income)}`;
    byId('city-view-region').textContent = city.regions[viewedRegion].name;
    byId('city-view-pop').textContent = currency(city.regionPopulation[viewedRegion]);
    const resume = byId('resume-city-build');
    resume.hidden = !core.state.pending || placing;
    resume.textContent = core.state.pending?.failureReason === 'bridge-quality' ? '查看施工结果' : '继续施工';
    byId('enter-city').textContent = core.state.started ? '继续营造' : '开始营造';
  }

  function setViewedRegion(regionId) {
    if (!mapPlan.regions[regionId] || viewedRegion === regionId) return;
    viewedRegion = regionId;
    updateCity();
  }

  function drawCityMap() {
    map?.draw(core.state, placement, influenceOverlay, populationShortfalls);
  }

  function redraw() {
    updateCity();
    drawCityMap();
  }

  function show(name) {
    if (page === 'challenge' && name !== 'challenge') challenge?.hide();
    closeDrawer(false);
    page = name;
    achievementNotice.setActive(name === 'city' || name === 'build');
    music.setScene(name);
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
      await Promise.all([artReady, fontsReady]);
      show('city');
      if (!map) {
        const landscape = {...mapData.landscape, regionAt};
        const initialActive = new Set(core.summary().regions.filter(region => region.active).map(region => region.id));
        const terrain = makeRiverTerrain(landscape, {activeRegions: initialActive, deferPlanting:true, deferWater:true});
        const repaintTerrain = activeRegions => makeRiverTerrain(landscape, {canvas: terrain, activeRegions, deferPlanting:true, deferWater:true});
        map = window.SongTownMap.create({canvas: byId('city-map'), plan: mapPlan, terrain, initialActive, repaintTerrain,
          art: mapData.art, people: mapData.people, fit: fitSongTownSprite, onTap: tapMap, banks: songTownProgressiveBanks,
          regionAt, onRegionChange: setViewedRegion});
      }
      if (!cityFocus) {
        map.focus(0);
        cityFocus = true;
      }
      core.beginSession();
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
    const {w, h} = core.footprint(type);
    const spaces = entry.kind === 'dock' ? mapPlan.specialSlots : entry.kind === 'road' ? mapPlan.roads : mapPlan.plots;
    const space = spaces.find(plot => inside(plot, at.x, at.y));
    const settle = (origin, size, span, spot) => Math.max(origin, Math.min(origin + size - span, spot));
    const fits = space && w <= space.w && h <= space.h;
    const x = fits ? settle(space.x, space.w, w, at.x) : at.x;
    const y = fits ? settle(space.y, space.h, h, at.y) : at.y;
    const check = movingSite ? core.canMove(movingSite.id, x, y) : core.canPlace(type, x, y);
    return {type, x, y, w, h, region: check.region, valid: check.ok, reason: check.error,
      cost: check.cost, free: check.free, fee: check.fee};
  }

  function updatePlacementBar() {
    const entry = entryOf();
    const {w, h} = core.footprint(chosen);
    const target = {dock:'泊位', road:'道路格'}[entry.kind] ?? '地块';
    byId('placement-label').textContent = movingSite ? `移动${entry.label}` : `选${target}`;
    byId('placement-dimensions').textContent = `${w}×${h}`;
    byId('placement-bar').hidden = false;
  }

  function showPlacement() {
    closeDrawer();
    placing = true;
    anchor = null;
    placement = null;
    updatePlacementBar();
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

  function catalogDetails(type) {
    const entry = core.catalog[type];
    const footprint = entry.kind === 'bridge' ? '预设桥位' : `占地 <span class="numeric">${entry.w}×${entry.h}</span> 格`;
    const population = entry.minPopulation ? `本区需 <span class="numeric">${currency(entry.minPopulation)}</span> 人` : '无人口门槛';
    const columns = [
      ...(entry.population ? [{label:'人口', value:row => row.population, unit:' 人'}] : []),
      ...(entry.income ? [{label:'钱／分', value:row => row.income}] : []),
      ...(entry.populationInfluence ? [{label:'人口辐射', value:row => row.populationInfluence * 100, unit:'%'}] : []),
      ...(entry.influence ? [{label:'商业辐射', value:row => row.influence * 100, unit:'%'}] : []),
    ];
    const qualities = core.qualityPreview(type);
    const benefits = columns.length ? `<table class="quality-benefits"><caption class="sr-only">品质收益</caption>
      <thead><tr><th scope="col">品质</th>${columns.map(column => `<th scope="col">${column.label}</th>`).join('')}</tr></thead>
      <tbody>${qualities.map((row, index) => {
        const next = qualities[index + 1];
        const accuracy = index === 0 ? `&lt;${next.minAccuracy}%` : next ? `${row.minAccuracy}%～${next.minAccuracy}%` : `≥${row.minAccuracy}%`;
        return `<tr data-quality="${row.quality}"><th scope="row">${row.quality}<small class="numeric">${accuracy}</small></th>${columns.map(column => `<td><span class="numeric">+${currency(column.value(row))}</span>${column.unit ?? ''}</td>`).join('')}</tr>`;
      }).join('')}</tbody></table>` : `<p>连通两岸城区。<br>${bridgeRequirement}。</p>`;
    return `<div class="catalog-detail-facts"><span>${footprint}</span><strong>${population}</strong></div>
      ${roadPlacementHint(entry)}${benefits}${buildingEffect(type)}`;
  }

  function roadPlacementHint(entry) {
    return entry.kind === 'road' ? `<p class="road-placement-hint">${entry.label}摆放在道路格上。</p>` : '';
  }

  function catalogPlaceLabel() {
    return entryOf().kind === 'bridge' ? '查看桥位' : anchor ? '确认选址' : '地图选址';
  }

  const catalogDialog = document.createElement('dialog');
  catalogDialog.className = 'catalog-detail-dialog';
  catalogDialog.setAttribute('aria-labelledby', 'catalog-detail-title');
  game.append(catalogDialog);
  let catalogReturn;

  function openCatalogDetail(type) {
    chosen = type;
    catalogReturn = {
      card: drawerBody.querySelector(`[data-action="pick-${type}"]`),
      scroll: drawerBody.scrollTop,
    };
    catalogDialog.innerHTML = `<header class="drawer-head"><h2 id="catalog-detail-title">${entryOf().label}</h2></header>
      <div class="catalog-detail-body">${catalogDetails(type)}
        <div class="action-row">${button('catalog-back','返回图鉴',{sound:'close'})}${button('catalog-place',catalogPlaceLabel(),{primary:true,sound:'none'})}</div>
      </div>`;
    catalogDialog.showModal();
  }

  catalogDialog.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'catalog-back') return catalogDialog.close();
    if (action !== 'catalog-place') return;
    catalogDialog.close();
    if (entryOf().kind === 'bridge') { sfx.play('catalog-open'); return openExpansion(chosen); }
    if (anchor) return confirmPlacement(anchor);
    sfx.play('map');
    showPlacement();
  });
  catalogDialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') event.stopPropagation();
  });
  catalogDialog.addEventListener('cancel', () => sfx.play('close'));
  catalogDialog.addEventListener('close', () => {
    if (catalogDialog.open) return;
    if (catalogReturn?.card?.isConnected && !drawer.hidden) {
      catalogReturn.card.focus({preventScroll: true});
      drawerBody.scrollTop = catalogReturn.scroll;
    }
    catalogReturn = null;
  });

  function openCatalog(initial = null, suggested = null) {
    if (core.state.pending) return show('build');
    anchor = initial;
    const keys = groupTypes[tab];
    const tabs = Object.keys(groupTypes);
    const actions = Object.fromEntries(tabs.map((kind, index) => [`tab-${index}`, () => {
      tab = kind;
      openCatalog(anchor);
    }]));
    keys.forEach(type => { actions[`pick-${type}`] = () => openCatalogDetail(type); });
    const typeCards = keys.map(type => {
      const info = core.catalog[type];
      const influence = info.populationInfluence ? '人口辐射' : info.influence ? '商业辐射' : '';
      const mark = influence ? `<span class="catalog-influence-mark" aria-hidden="true">辐射</span><span class="sr-only">，${influence}</span>` : '';
      const price = core.canStartFree(type) ? '首次免费' : `${numberText(currency(info.cost))} 钱`;
      return `<button type="button" class="catalog-card${influence ? ' catalog-card--influence' : ''}" data-action="pick-${type}" data-sfx="blueprint" aria-haspopup="dialog">
        <b>${info.label}${mark}</b><img alt="" src="${thumbnail(type)}"><span>${price}</span></button>`;
    }).join('');
    panel('选择建筑', `<div class="tabs">${tabs.map((kind, index) => button(`tab-${index}`, kind, {primary: kind === tab, sound:'switch'})).join('')}</div>
      <div class="catalog-grid">${typeCards}</div>`, actions);
    if (suggested) openCatalogDetail(suggested);
  }

  function confirmPlacement(at) {
    anchor = at;
    placement = candidateAt(chosen, at);
    placing = true;
    byId('placement-bar').hidden = true;
    const site = placement;
    const entry = entryOf();
    const influence = influenceAt(chosen, site, movingSite?.id);
    const radiation = influenceDetails(influence, !movingSite);
    const footprint = `<p>占地 ${numberText(`${site.w}×${site.h}`)} 格</p>`;
    const retry = button('retry', '另选位置', {sound:'map'});
    const warning = site.valid ? '' : '<p class="warning" data-error></p>';
    if (site.valid) sfx.play('placement');
    if (movingSite) {
      const old = movingSite;
      let income = '';
      if (site.valid) {
        const preview = window.SongTownCore.create({plan:mapPlan,store:{getItem:() => JSON.stringify(core.state)}});
        const before = core.summary().income;
        preview.move(old.id, site.x, site.y);
        const delta = preview.summary().income - before;
        income = `<p>预计全城收益 ${numberText(`${delta < 0 ? '−' : '+'}${currency(Math.abs(delta))}`)} 钱／分钟</p>`;
      }
      const fee = site.valid ? site.fee : core.moveFee(old.type);
      panel(`移动${entry.label}`, `${footprint}<p>拆迁费 ${numberText(currency(fee))} 钱</p>${income}${radiation}${warning}
        <div class="action-row">${retry}${button('move', '确认移动', {primary:true, disabled:!site.valid, sound:'none'})}</div>`, {
        retry: showPlacement,
        move: () => run(core.move(old.id, site.x, site.y), result => {
          endPlacement(); closeDrawer(); toast(`已移动建筑，支付拆迁费 ${currency(result.fee)} 钱`);
        }, 'build-move'),
      }, site, influence);
    } else {
      panel(entry.label, `${footprint}
        ${site.valid ? `<p>${site.free ? '本次开工免费，将使用本城的免费机会。' : `开工 ${numberText(currency(site.cost))} 钱`}</p>` : warning}${radiation}
        <div class="action-row">${retry}${button('start', '开始搭建', {primary:true, disabled:!site.valid, sound:'none'})}</div>`, {
        retry: showPlacement,
        start: () => run(core.start(site.type, site.x, site.y), () => { endPlacement(); show('build'); }, site.free ? 'build-free' : 'build-start'),
      }, site, influence);
    }
    if (!site.valid) drawerBody.querySelector('[data-error]').textContent = site.reason;
    if (!site.valid) sfx.play('error');
  }

  function tapMap({x, y}) {
    if (influenceOverlay?.inspection) return;
    const zone = regionAt(x, y);
    const dock = mapPlan.specialSlots.find(item => inside(item,x,y));
    setViewedRegion(dock?.region ?? zone);
    if (placing && chosen) return confirmPlacement({x,y});
    sfx.play('map');
    const bridgeIndex = mapPlan.bridges.findIndex(item => inside(item,x,y));
    if (bridgeIndex >= 0) return openBridge(bridgeIndex);
    if (zone >= 0 && !core.summary().active[zone]) return openRegion(zone);
    const building = core.state.buildings.find(item => inside(item,x,y));
    if (building) return openBuilding(building);
    if (core.state.pending) return show('build');
    if (mapPlan.plots.some(item => inside(item,x,y))) {
      chosen = null;
      tab = '住宅';
      return openCatalog({x,y});
    }
    if (dock) {
      tab = '设施';
      return openCatalog({x,y}, 'boat');
    }
    if (mapPlan.roads.some(item => inside(item,x,y))) {
      tab = '设施';
      return openCatalog({x,y}, 'cart');
    }
    toast('点选方格地块或预留桥位');
  }

  function openBuilding(site) {
    const entry = core.catalog[site.type];
    const upgrade = site.quality === '精品' && entry.upgrade;
    const upgradeSite = upgrade ? core.canUpgrade(site.id) : null;
    const upgradeCost = upgrade ? core.catalog[entry.upgrade].cost - entry.cost : 0;
    const influence = influenceAt(site.type, site, site.id);
    const population = populationShortfalls.get(site.id);
    panel(entry.label, `<p>${site.quality} · 占地 <span class="numeric">${site.w}×${site.h}</span> 格</p>
      ${population !== undefined ? `<p class="warning">停业 · 本区人口 ${numberText(`${currency(population)} / ${currency(entry.minPopulation)}`)} 人</p>` : ''}
      ${roadPlacementHint(entry)}
      <p class="building-move-fee">移动拆迁费 <span class="numeric">${currency(core.moveFee(site.type))}</span> 钱（建筑造价的 <span class="numeric">30%</span>）</p>
      ${buildingEffect(site.type, site.quality)}${influenceDetails(influence)}${upgrade ? `<p>可升为${core.catalog[entry.upgrade].label}，补 ${upgradeCost} 钱，占地 ${core.catalog[entry.upgrade].w}×${core.catalog[entry.upgrade].h} 格。</p>${!upgradeSite.ok ? `<p class="warning">${upgradeSite.error}</p>` : ''}` : ''}
      ${influence ? `<div class="action-row">${button('inspect-influence', '查看受益建筑', {primary:true, sound:'open'})}</div>` : ''}
      <div class="action-row">${button('move', '移动建筑',{sound:'map'})}${upgrade ? button('upgrade', '原址加层', {primary:true, disabled:!upgradeSite.ok, sound:'none'}) : ''}${button('remove', '拆除',{sound:'open'})}</div>`, {
      'inspect-influence': () => showInfluenceView(influence),
      remove: () => confirmRemoval(site),
      move: () => beginRelocation(site),
      upgrade: () => run(core.startUpgrade(site.id), () => show('build'), 'build-upgrade'),
    }, influence ? site : null, influence);
  }

  function showInfluenceView(influence) {
    const {source, active, affected} = influence;
    closeDrawer(false);
    influenceOverlay = {...influence, inspection:true};
    byId('influence-map-source').textContent = core.catalog[source.type].label;
    byId('influence-map-count').textContent = !active ? '辐射暂未生效' : affected.length ?
      `${affected.length} 栋受益` : '暂无受益建筑';
    screens.city.classList.add('city-screen--influence');
    byId('influence-map-view').hidden = false;
    map?.resize();
    map?.focus(source.region, [source, ...affected.map(({site}) => site)]);
    drawCityMap();
    byId('exit-influence-view').focus({preventScroll:true});
  }

  function exitInfluenceView() {
    if (!influenceOverlay?.inspection) return;
    const {source} = influenceOverlay;
    closeDrawer(false);
    map?.focus(source.region);
    byId('city-map').focus({preventScroll:true});
    const site = core.state.buildings.find(item => item.id === source.id);
    if (site) openBuilding(site);
  }

  function beginRelocation(site) {
    movingSite = site;
    chosen = site.type;
    showPlacement();
  }

  function confirmRemoval(site, index = -1) {
    const bridge = index >= 0;
    const city = core.summary();
    const lost = bridge ? city.regions.filter(r => r.id >= site.to && r.active) : [];
    const revenue = lost.reduce((sum, r) => sum + r.income, 0);
    const refund = (site.invested ?? core.catalog[site.type].cost) / 2;
    panel(`拆除${core.catalog[site.type].label}`, `<p>返还 ${numberText(currency(refund))} 钱。</p>
      ${lost.length ? `<p class="warning">${lost.map(r => r.name).join('、')}会失联，每分钟减少 ${numberText(currency(revenue))} 钱。修通桥梁后恢复营业。</p>` : ''}
      <div class="action-row">${button('cancel', '取消',{sound:'close'})}${button('remove', '确认拆除', {primary:true,sound:'none'})}</div>`, {
      cancel: () => bridge ? openBridge(index) : openBuilding(site),
      remove: () => run(core.remove(site.id), result => { closeDrawer(); redraw(); toast(`已拆除，返还 ${currency(result.refund)} 钱`); }, refund > 0 ? 'refund' : 'demolish'),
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
      ${built ? '' : `<p>${bridgeRequirement}。</p>`}
      ${!canBuild && !built ? '<p class="warning">请先开放相邻城区。</p>' : ''}
      <div class="action-row">${built ? button('remove', '拆桥',{sound:'open'}) + button('replace', built.type === 'wood' ? '换石拱桥' : '换木平桥', {primary:true,disabled:!canBuild,sound:'none'}) : button('wood', '建木平桥', {primary:preferred !== 'arch', disabled:!canBuild,sound:'none'}) +
        button('arch', '建石拱桥', {primary:preferred === 'arch', disabled:!canBuild,sound:'none'})}</div>`, {
      wood: () => run(core.startBridge(index, 'wood'), () => show('build'), 'bridge-start'),
      arch: () => run(core.startBridge(index, 'arch'), () => show('build'), 'bridge-start'),
      remove: () => confirmRemoval(built, index),
      replace: () => run(core.replaceBridge(index,built.type === 'wood' ? 'arch' : 'wood'), () => {redraw(); openBridge(index);}, 'bridge-change'),
    });
  }

  function openRegion(id, preferred = null) {
    const current = core.summary();
    const region = current.regions[id];
    const inbound = mapPlan.bridges.findIndex(item => item.to === id);
    const crossing = mapPlan.bridges[inbound];
    const bridge = core.state.bridges[inbound];
    const canBuy = Boolean(bridge && current.active[crossing?.from]);
    const stateLabel = region.active ? '已连通' : region.owned ? '已购入 · 待恢复连通' :
      canBuy ? '待购地' : '未解锁';
    panel(region.name, `<p>${stateLabel}</p>
      ${region.owned ? `<p>本区人口 ${numberText(currency(region.population))} · 收益 ${numberText(`+${currency(region.income)}`)}／分钟</p>` : `<p>地价 ${numberText(currency(region.price))} 钱。 ${canBuy ? '桥梁已连通。' : '购地前需建通桥梁。'}</p>
        <p class="${region.qualified ? 'ok' : 'warning'}">${region.qualified ? '收入资格已达成' : `全城收益需达 ${numberText(currency(region.incomeTarget))} 钱／分钟并持续 ${numberText(region.qualificationSeconds)} 秒。`}</p>`}
      <div class="action-row">${button('show', '查看位置',{sound:'map'})}
      ${inbound >= 0 && !region.active ? button('bridge', '查看桥梁',{sound:'open'}) : ''}
      ${!region.owned && canBuy ? button('buy', '购买土地', {primary:true, sound:'none'}) : ''}</div>`, {
      show: () => { closeDrawer(); map.focus(id); redraw(); },
      bridge: () => openBridge(inbound, preferred),
      buy: () => run(core.buyRegion(id), () => { closeDrawer(); map.focus(id); redraw(); toast(`${region.name}已开放`); }, 'land-purchased'),
    });
  }

  function openExpansion(preferred) {
    if (core.state.pending) return show('build');
    endPlacement();
    const regions = core.summary().regions;
    panel('扩地', `<div class="entry-list">${regions.map(region => `<button type="button" data-action="region-${region.id}" data-sfx="open"><b>${region.name}</b>
      <span>${region.active ? '已开放' : region.owned ? '失联' : `${numberText(currency(region.price))} 钱`}</span></button>`).join('')}</div>`,
    Object.fromEntries(regions.map(region => [`region-${region.id}`, () => openRegion(region.id, preferred)])));
  }

  function openLedger(kind) {
    const city = core.summary({includeContributions: true});
    const population = kind === 'population';
    const measure = (value, prefix = '') => population
      ? `${numberText(prefix + currency(value))} 人`
      : `${numberText(prefix + ledgerRate.format(value))} 钱／分钟`;
    const firstContributor = city.regions.find(region => region[kind] > 0)?.id;
    const openContributor = city.regions[viewedRegion][kind] === 0 ? firstContributor : viewedRegion;
    const groups = city.regions.map(region => {
      const current = region.id === viewedRegion;
      const sources = city.contributions[region.id][kind];
      const rows = sources.map(({site, amount}) => `<li><div class="ledger-source-heading"><b>${core.catalog[site.type].label}</b><small class="ledger-source-quality" data-quality="${site.quality || '普通'}">${site.quality || '普通'}</small></div><strong>${measure(amount, '+')}</strong></li>`).join('');
      const empty = region.active ? '本区暂无生效的建筑贡献。' : region.owned ? '本区失联，暂停计入全城。' : '本区尚未开放。';
      return `<details class="ledger-group${current ? ' ledger-group--current' : ''}"${current || region.id === openContributor ? ' open' : ''}>
        <summary><span class="ledger-district"><b>${region.name}</b>${current ? '<small>当前区域</small>' : ''}</span><strong>${measure(region[kind])}</strong></summary>
        ${rows ? `<ul class="ledger-sources">${rows}</ul>` : `<p class="ledger-empty">${empty}</p>`}</details>`;
    }).join('');
    panel(population ? '人口明细' : '收益明细', `<div class="ledger-total"><span>${population ? '全城人口' : '全城收益'}</span><strong>${measure(city[kind])}</strong></div>
      <div class="ledger-groups">${groups}</div>`);
  }

  function openAchievements() {
    const income = core.summary().income;
    const entries = milestones.map(({amount, name, icon}) => {
      const earned = awards.has(amount);
      return `<div class="achievement" data-milestone="${amount}"${earned ? ' aria-current="true"' : ''}>
        ${window.SongTownAchievements.icon(icon)}
        <div class="achievement-copy"><b>${name}</b><small><span class="numeric">${currency(amount)}</span> 钱／分钟</small></div>
        <small class="achievement-status"${earned ? '' : ' hidden'}>
          <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="8"/><path d="m5.1 9 2.7 2.6 5-5.3"/></svg>
          <span>已达成</span>
        </small>
      </div>`;
    }).join('');
    panel('成就', `<p class="achievement-income"><span>当前收益</span>
      <span class="achievement-income-rate"><strong class="numeric">+${currency(income)}</strong> <span>钱／分钟</span></span>
    </p><div class="entry-list">${entries}</div>`);
  }

  function influenceAt(type, site, sourceId) {
    const preview = core.influencePreview(type, site, {sourceId});
    return preview && {...preview, source:site};
  }

  function influenceDetails(preview, planned = false) {
    if (!preview) return '';
    const {active, radius, affected, income, population} = preview;
    const changes = [
      population > 0 && `<span>人口 <strong class="numeric">+${currency(population)}</strong> 人</span>`,
      income > 0 && `<span>收益 <strong class="numeric">+${ledgerRate.format(income)}</strong> 钱／分钟</span>`,
    ].filter(Boolean);
    const status = !active ? '当前未生效' : !affected.length ? '暂无建筑获得额外加成' :
      `金框标出 ${affected.length} 栋受益建筑`;
    return `<div class="influence-preview"><p><b>${planned ? '辐射预估（普通品质）' : '此处辐射'} · ${radius} 格</b></p>
      <p>${status}</p>${changes.length ? `<p class="influence-values">${changes.join('')}</p>` : ''}</div>`;
  }

  function buildingEffect(type, quality = null) {
    const entry = core.catalog[type];
    const radius = mapPlan.influenceRadius ?? 5;
    if (entry.populationInfluence) {
      const effect = quality ? core.qualityPreview(type).find(row => row.quality === quality) : null;
      return `<div class="building-effect"><b>人口辐射</b><p>同区 ${radius} 格内住宅及商住楼${effect ? `人口 +${currency(effect.populationInfluence * 100)}%` : '人口增加'}。</p></div>`;
    }
    if (entry.influence) {
      const effect = quality ? core.qualityPreview(type).find(row => row.quality === quality) : null;
      return `<div class="building-effect"><b>商业辐射</b><p>营业时，同区 ${radius} 格内其他商铺${effect ? `收益 +${currency(effect.influence * 100)}%` : '收益增加'}。</p><small>不作用于茶坊、酒楼和戏台。同类取最高，异类可叠加。</small></div>`;
    }
    return '';
  }

  function volumeSetting(action, label, controller) {
    const amount = Math.round(controller.volume * 100);
    const inputId = `settings-${action}-volume`;
    return `<div class="settings-volume">
      <label for="${inputId}">${label}音量</label><output for="${inputId}" id="${inputId}-value" aria-hidden="true">${amount}%</output>
      <input id="${inputId}" type="range" min="0" max="100" step="1" value="${amount}" aria-valuetext="${amount}%" data-sfx="none">
    </div>`;
  }

  function settings() {
    panel('设置', `<div class="settings-actions">
      <button type="button" class="game-button music-option${music.enabled ? ' game-button--green' : ''}" role="switch" aria-checked="${music.enabled}" data-action="music" data-sfx="switch"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 22V8l13-3v14M13 12l13-3"/><ellipse cx="8.5" cy="23" rx="4.5" ry="3"/><ellipse cx="21.5" cy="20" rx="4.5" ry="3"/><path class="audio-slash" d="M4 4l24 24"/></svg><span>音乐</span></button>
      <button type="button" class="game-button sound-option${sfx.enabled ? ' game-button--green' : ''}" role="switch" aria-checked="${sfx.enabled}" data-action="sound" data-sfx="none"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5zM21 12q5 4 0 8M25 8q8 8 0 16"/><path class="audio-slash" d="M4 4l24 24"/></svg><span>音效</span></button>
      ${volumeSetting('music','音乐',music)}${volumeSetting('sound','音效',sfx)}
      ${button('reset', '重开营造',{sound:'open'})}</div>`, {
      music: () => music.toggle(),
      sound: () => sfx.toggle(),
      reset: () => panel('重开营造', '<p>确认后会清空这台设备上的城市存档。</p><div class="action-row">' +
        button('back', '取消',{sound:'close'}) + button('confirm', '确认重开', {primary:true,sound:'none'}) + '</div>', {
        back: settings,
        confirm: () => {
          core.reset(); awards.clear(); awardSeconds.clear(); persist(saveKey, []); achievementNotice.clear();
          endPlacement(); cityFocus = false; show('home');
          sfx.play('success');
        },
      }),
    });
    for (const [action, controller] of [['music',music],['sound',sfx]]) {
      const input = byId(`settings-${action}-volume`);
      const setVolume = () => controller.setVolume(input.valueAsNumber / 100);
      input.addEventListener('input', setVolume);
      input.addEventListener('change', () => {
        setVolume();
        if (controller === sfx && sfx.enabled && sfx.volume > 0) sfx.play('slider');
      });
    }
  }

  const board = byId('build-board');
  const brush = board.getContext('2d');
  const releaseControl = byId('release-piece');
  releaseControl.dataset.sfx = 'none';
  const buildFeedback = byId('build-feedback');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DROP_MS = 300;
  const REDUCED_DROP_MS = 150;
  const DROP_GAP = 7;
  const SWING_LENGTH = 5.8;
  const SWING_ANGLE = .26;
  const SWING_PERIOD = 3100;
  const GRADE_MS = 480;
  const SNAP_MS = 150;
  const swingRoom = SWING_LENGTH * Math.sin(SWING_ANGLE);
  let boardAt = 0;
  let swingTime = 0;
  let swingSide = 1;
  let boardGraphic;
  let boardFrame = 0;
  let falling = null;
  let impact = null;
  let landed = null;
  let boardSizing = null;

  function fitBoard(width, cableSpace, layout) {
    if (boardSizing?.width === width && boardSizing.space === cableSpace
        && boardSizing.cols === layout.cols && boardSizing.rows === layout.rows) return boardSizing;
    // Leave a short, visible cable above the highest target. Fit the actual
    // tilted square as well as the blueprint; wide buildings need more cable.
    let low = 0;
    let high = Math.min(64, cableSpace / (layout.rows + DROP_GAP + 1.1));
    const extentAt = side => {
      const cable = cableSpace / side - layout.rows - DROP_GAP;
      const tilt = Math.atan2(swingRoom, cable);
      return swingRoom + Math.sin(tilt) + (Math.cos(tilt) - 1) / 2;
    };
    for (let i = 0; i < 16; i++) {
      const side = (low + high) / 2;
      if (side * (layout.cols + 2 * extentAt(side)) <= width - 10) low = side;
      else high = side;
    }
    boardSizing = {width, space:cableSpace, cols:layout.cols, rows:layout.rows,
      side:low, swingExtent:extentAt(low)};
    return boardSizing;
  }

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
    byId('bridge-build-requirement').hidden = project.kind !== 'bridge';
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

  function paintBoardPiece(cell, center, y, side, angle = 0, carrier = 0) {
    brush.save();
    brush.translate(center, y);
    if (angle) brush.rotate(angle);
    if (carrier > 0) {
      brush.save();
      brush.globalAlpha *= carrier;
      brush.fillStyle = '#dfb782';
      brush.fillRect(-side / 2, 0, side, side);
      brush.strokeStyle = '#79522e';
      brush.lineWidth = 1.2;
      brush.strokeRect(-side / 2 + .6, .6, side - 1.2, side - 1.2);
      brush.restore();
    }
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
    if (impact && elapsed > 0) impact.age += elapsed;
    if (impact && impact.age >= GRADE_MS) {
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
    }
    swingTime += elapsed;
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
    const bottom = height * .90;
    const beamY = Math.round(height * .06);
    const cableSpace = bottom - beamY - 5;
    if (cableSpace <= 0) return;
    const {side, swingExtent} = fitBoard(width, cableSpace, layout);
    const left = (width - layout.cols * side) / 2;
    const top = bottom - layout.rows * side;
    const centerOf = cell => left + (cell.x + .5) * side;
    const topOf = cell => top + cell.y * side;
    const beamLeft = Math.round(width * .07);
    const beamWidth = width - 2 * beamLeft;
    const grid = side / 2;
    brush.strokeStyle = '#a9784922';
    brush.lineWidth = 1;
    brush.beginPath();
    for (let x = left % grid; x < width; x += grid) { brush.moveTo(x, 0); brush.lineTo(x, height); }
    for (let y = top % grid; y < height; y += grid) { brush.moveTo(0, y); brush.lineTo(width, y); }
    brush.stroke();
    const target = !project.failed && layout.cells[project.placed];
    const repair = impact?.accepted && impact.snapMs > 0 && impact.age < impact.snapMs;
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
      const age = impact.age;
      const snap = repair ? 1 - (1 - age / impact.snapMs) ** 3 : 0;
      if (!impact.accepted) brush.globalAlpha = .85 * (1 - age / GRADE_MS);
      paintBoardPiece(cell, centerOf(cell) + impact.offset * side * (1 - snap),
        topOf(cell) + (impact.accepted ? 0 : (age / GRADE_MS) ** 2 * side * 1.8), side,
        impact.accepted ? 0 : impact.offset * .3 * age / GRADE_MS,
        impact.accepted ? 1 - snap : 1);
      brush.globalAlpha = 1;
    }
    if (impact?.accepted && impact.age < 250 && !reducedMotion.matches) {
      const cell = layout.cells[impact.index];
      const progress = impact.age / 250;
      brush.strokeStyle = `rgba(115,144,70,${.65 * (1-progress)})`;
      brush.lineWidth = 2;
      brush.beginPath();
      brush.ellipse(centerOf(cell), topOf(cell) + side, side * (.4 + progress), side * (.08 + progress * .2), 0, 0, Math.PI*2);
      brush.stroke();
    }

    boardGraphic = null;
    // The beam stays centered at the same height throughout the whole project.
    // Only the pulley and cable follow the current blueprint cell.
    brush.fillStyle = '#633c27';
    brush.fillRect(beamLeft, beamY - 4, beamWidth, 8);
    brush.fillStyle = '#d3a574';
    brush.fillRect(beamLeft + 2, beamY - 2, beamWidth - 4, 2);
    if (target) {
      const center = centerOf(target);
      const y = topOf(target);
      const hangingY = y - DROP_GAP * side;
      // A quiet landing marker shows the target without obscuring the artwork.
      brush.fillStyle = '#577a3b22';
      brush.fillRect(center - side * .3, y + side - 3, side * .6, 4);
      brush.fillStyle = '#577a3b';
      brush.fillRect(center - side * .05, y + side - 3, side * .1, 4);
      const period = SWING_PERIOD * (reducedMotion.matches ? 1.25 : 1);
      const phase = swingTime / period * 2 * Math.PI + swingSide * Math.PI / 2;
      const pose = falling ? null : window.SongTownMotion.pendulum(phase, SWING_LENGTH, SWING_ANGLE);
      const pivotY = beamY + 5;
      brush.fillStyle = '#845537';
      brush.fillRect(center - 4, beamY - 3, 8, 11);
      brush.fillStyle = '#d3a574';
      brush.fillRect(center - 2, beamY - 1, 4, 3);

      if (falling) {
        const t = Math.min(1, falling.elapsed / falling.duration);
        if (!reducedMotion.matches) {
          for (const lag of [.09, .045]) {
            const trail = Math.max(0, t - lag);
            brush.globalAlpha = lag > .05 ? .07 : .13;
            paintBoardPiece(target, center + falling.offset * side, hangingY + DROP_GAP * side * trail * trail, side,
              falling.angle * (1 - trail) ** 2, 1);
          }
          brush.globalAlpha = 1;
        }
        // Release directly below the hook; score the same vertical path we draw.
        paintBoardPiece(target, center + falling.offset * side, hangingY + DROP_GAP * side * t * t, side,
          falling.angle * (1 - t) ** 2, 1);
      } else {
        const angle = reducedMotion.matches ? 0 : -Math.atan2(pose.x * side, hangingY - pivotY);
        const x = center + pose.x * side;
        brush.strokeStyle = '#684e37';
        brush.lineWidth = 2;
        brush.beginPath();
        brush.moveTo(center, pivotY + 3);
        brush.lineTo(x, hangingY + 1);
        brush.stroke();
        paintBoardPiece(target, x, hangingY, side, angle, 1);
        boardGraphic = { offset: pose.x, angle };
      }
    }
    boardFrame = requestAnimationFrame(drawBoard);
  }

  function buildFailure() {
    const project = core.state.pending;
    if (!project) return;
    if (project.failureReason === 'bridge-quality') {
      panel('桥梁未建成', `<p>施工精度 ${project.accuracy.toFixed(1)}% · 普通</p><p>${bridgeRequirement}。</p>
        <div class="action-row">${button('back', '返回桥位', {primary:true, sound:'close'})}</div>`,
      {back: leaveBuild});
      return;
    }
    const used = project.continued;
    const markup = used ? '<p>本轮施工失败，已放拼片停止结算。</p>' :
      `<p>保留已放拼片。支付 ${project.continueCost} 钱续建一次，失误次数归零。</p>`;
    panel(used ? '施工失败' : '施工中断', `${markup}<div class="action-row">${button('abandon', '放弃工程',{sound:'none'})}
      ${!used ? button('map','返回地图',{sound:'close'})+button('continue','半价续建',{primary:true,sound:'none'}) : ''}</div>`, {
      abandon: () => run(core.abandon(), () => { show('city'); redraw(); }, 'build-cancel'),
      map: () => show('city'),
      continue: () => run(core.continueBuild(), () => { closeDrawer(); resetBoard(); redraw(); }, 'build-continue'),
    });
  }

  function leaveBuild() {
    const project = core.state.pending;
    if (project?.failureReason === 'bridge-quality') {
      core.abandon();
      show('city');
      openBridge(project.index, project.type);
    } else {
      show('city');
    }
  }

  function release() {
    const project = core.state.pending;
    if (!drawer.hidden || !boardGraphic || !project || falling || project.failed) return;
    const materials = {arch: 'stone', produce: 'cloth', snack: 'cloth', cloth: 'cloth'};
    sfx.play(`build-drop-${materials[project.type] ?? 'wood'}`);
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
    const landingSound = {perfect:'build-perfect', normal:'build-great', pass:'build-good', miss:'build-fail'}[result.grade];
    const finishSound = old.kind === 'bridge' ? 'bridge-finish' : 'build-finish';
    sfx.play(result.completed ? finishSound : result.failed && result.accepted ? 'build-stalled' : landingSound);
    buildFeedback.getAnimations().forEach(animation => animation.cancel());
    const word = {perfect:'Perfect', normal:'Good', pass:'Steady', miss:'Fail'}[result.grade];
    buildFeedback.dataset.grade = word.toLowerCase();
    buildFeedback.textContent = word;
    buildFeedback.animate(reducedMotion.matches ? [{opacity:1},{opacity:1},{opacity:0}] : [
      {opacity:0, transform:'translate(-50%, -30%) scale(.9)'},
      {opacity:1, transform:'translate(-50%, -50%) scale(1)', offset:.18},
      {opacity:1, transform:'translate(-50%, -55%)', offset:.6},
      {opacity:0, transform:'translate(-50%, -80%)'},
    ], {duration:GRADE_MS, easing:'ease-out'});
    impact = {
      index: old.placed,
      offset: flight.offset,
      accepted: result.accepted,
      age: 0,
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
        <p>施工精度 ${result.accuracy.toFixed(1)}%</p>
        <div class="action-row">${button('back','返回城市',{primary:true,sound:'close'})}</div>`, {
        back: () => {show('city'); redraw(); toast(`${next.label}已完工`, {completed:true});},
      });
    } else {
      updateBuild();
      if (result.failed) impact.after = buildFailure;
    }
    updateCity();
  }

  byId('close-drawer').dataset.sfx = 'none';
  byId('close-drawer').addEventListener('click', () => {
    if (!drawer.hidden) sfx.play('close');
    if (page === 'build' && (!core.state.pending || core.state.pending.failed)) return leaveBuild();
    closeDrawer();
    if (page === 'city' && placing && placement) showPlacement();
  });
  drawer.addEventListener('pointerdown', event => {
    if (event.target === drawer) byId('close-drawer').click();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (influenceOverlay?.inspection) byId('exit-influence-view').click();
    else if (!drawer.hidden) byId('close-drawer').click();
  });
  for (const id of ['home-settings','city-settings','build-settings','enter-city','city-build','city-expand',
    'city-pop-details','city-local-pop-details','city-income-details','city-medals','resume-city-build','enter-challenge']) {
    byId(id).dataset.sfx = 'open';
  }
  for (const id of ['city-home','cancel-placement','leave-build']) byId(id).dataset.sfx = 'close';
  byId('city-build').dataset.sfx = 'catalog-open';
  byId('city-income-details').dataset.sfx = 'ledger-income';
  byId('city-pop-details').dataset.sfx = 'ledger-population';
  byId('city-local-pop-details').dataset.sfx = 'ledger-population';
  byId('city-map').dataset.sfx = 'none';
  byId('home-settings').addEventListener('click', settings);
  byId('city-settings').addEventListener('click', settings);
  byId('build-settings').addEventListener('click', settings);
  function updateSettingControl(action, controller) {
    const control = drawerBody.querySelector(`[data-action="${action}"]`);
    if (!control) return;
    control.setAttribute('aria-checked', String(controller.enabled));
    control.classList.toggle('game-button--green', controller.enabled);
    const input = byId(`settings-${action}-volume`);
    const amount = Math.round(controller.volume * 100);
    if (input.valueAsNumber !== amount) input.value = String(amount);
    input.setAttribute('aria-valuetext', `${amount}%`);
    byId(`settings-${action}-volume-value`).value = `${amount}%`;
  }
  document.addEventListener('song-music-change', () => updateSettingControl('music', music));
  document.addEventListener('song-sfx-change', () => updateSettingControl('sound', sfx));
  byId('enter-city').addEventListener('click', enterCity);
  byId('city-home').addEventListener('click', () => { endPlacement(); show('home'); });
  byId('city-build').addEventListener('click', () => { endPlacement(); openCatalog(); });
  byId('city-expand').addEventListener('click', () => openExpansion());
  byId('city-pop-details').addEventListener('click', () => openLedger('population'));
  byId('city-local-pop-details').addEventListener('click', () => openLedger('population'));
  byId('city-income-details').addEventListener('click', () => openLedger('income'));
  byId('city-medals').addEventListener('click', openAchievements);
  byId('exit-influence-view').addEventListener('click', exitInfluenceView);
  byId('cancel-placement').addEventListener('click', endPlacement);
  byId('resume-city-build').addEventListener('click', () => show('build'));
  byId('leave-build').addEventListener('click', leaveBuild);
  releaseControl.addEventListener('click', release);
  byId('enter-challenge').addEventListener('click', () => {
    if (!window.SongTownChallenge) return;
    show('challenge');
    challenge ??= window.SongTownChallenge.mount({root: screens.challenge, onBack: () => show('home'), onSettings: settings,
      onState: state => music.setPaused(state === 'pause')});
    challenge.show();
  });

  let incomeFrame = 0;
  let previousIncomeFrame = null;
  let renderedIncomeSeconds = 0;
  let incomePageActive = true;
  let incomeFrozen = false;
  let incomeWindowActive = document.hasFocus();
  function incomeIsActive() {
    return incomePageActive && !incomeFrozen && incomeWindowActive
      && !document.hidden && document.hasFocus();
  }
  function accrueIncome() {
    // Only spend time already witnessed in focused, visible animation frames.
    // Timers and saved dates never estimate time spent outside the game.
    const elapsed = renderedIncomeSeconds;
    renderedIncomeSeconds = 0;
    if (elapsed <= 0) return;
    const {income} = core.tick(elapsed);
    for (const milestone of milestones) {
      const {amount} = milestone;
      if (awards.has(amount)) continue;
      const met = income >= amount ? (awardSeconds.get(amount) || 0) + elapsed : 0;
      awardSeconds.set(amount, met);
      if (met >= 10) {
        awards.add(amount);
        persist(saveKey, [...awards]);
        const row = drawerBody.querySelector(`[data-milestone="${amount}"]`);
        if (row) {
          row.setAttribute('aria-current', 'true');
          row.querySelector('.achievement-status').hidden = false;
        }
        achievementNotice.enqueue(milestone);
      }
    }
    updateCity();
  }
  function stopIncomeClock() {
    if (incomeFrame) cancelAnimationFrame(incomeFrame);
    incomeFrame = 0;
    previousIncomeFrame = null;
    accrueIncome();
  }
  function trackIncomeFrame(now) {
    incomeFrame = 0;
    if (!incomeIsActive()) { previousIncomeFrame = null; accrueIncome(); return; }
    if (previousIncomeFrame !== null) {
      const elapsed = (now - previousIncomeFrame) / 1000;
      // A paused renderer resumes with a large timestamp jump. Discard the
      // entire gap, including when the host missed blur/visibility events.
      if (elapsed > 0 && elapsed <= .25) renderedIncomeSeconds += elapsed;
    }
    previousIncomeFrame = now;
    incomeFrame = requestAnimationFrame(trackIncomeFrame);
  }
  function syncIncomeClock() {
    stopIncomeClock();
    if (incomeIsActive()) incomeFrame = requestAnimationFrame(trackIncomeFrame);
  }
  document.addEventListener('visibilitychange', () => {
    incomeWindowActive = document.hasFocus();
    syncIncomeClock();
  });
  window.addEventListener('blur', () => { incomeWindowActive = false; stopIncomeClock(); });
  window.addEventListener('focus', () => { incomeWindowActive = document.hasFocus(); syncIncomeClock(); });
  window.addEventListener('pagehide', () => { incomePageActive = false; stopIncomeClock(); });
  window.addEventListener('pageshow', () => {
    incomePageActive = true;
    incomeWindowActive = document.hasFocus();
    syncIncomeClock();
  });
  document.addEventListener('freeze', () => { incomeFrozen = true; stopIncomeClock(); });
  document.addEventListener('resume', () => {
    incomeFrozen = false;
    incomeWindowActive = document.hasFocus();
    syncIncomeClock();
  });
  function wakeIncomeClock(event) {
    // A genuine gesture also restores hosts that omitted a cached-page
    // pageshow/resume event. Synthetic input cannot wake a closed session.
    if (!incomeFrame && event.isTrusted && !document.hidden && document.hasFocus()) {
      incomePageActive = true;
      incomeFrozen = false;
      incomeWindowActive = true;
      syncIncomeClock();
    }
  }
  document.addEventListener('pointerdown', wakeIncomeClock, {capture:true});
  document.addEventListener('keydown', wakeIncomeClock, {capture:true});
  setInterval(accrueIncome, 500);
  syncIncomeClock();
  setInterval(() => {
    if (!document.hidden && page === 'city' && core.state.buildings.length && !reducedMotion.matches) drawCityMap();
  }, 125);
  byId('bridge-build-requirement').textContent = bridgeRequirement;
  updateCity();
})();
