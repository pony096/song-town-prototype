(() => {
  const trade = (label, w, h, cost, pieces, income, minPopulation = 0, extra = {}) =>
    Object.freeze({ label, w, h, cost, pieces, income, minPopulation, ...extra });

  const baseCatalog = Object.freeze({
    house1: trade('一层民居', 2, 1, 90, 6, 0, 0, { population: 10, upgrade: 'house2' }),
    house2: trade('两层民居', 2, 2, 235, 9, 0, 0, { population: 30, upgrade: 'house3' }),
    house3: trade('三层民居', 2, 2, 540, 12, 0, 0, { population: 80 }),
    shophouse: trade('商住楼', 3, 3, 360, 9, 15, 20, { population: 20 }),
    inn: trade('客栈', 4, 4, 900, 12, 75, 120),
    tea: trade('茶坊', 3, 3, 720, 9, 54, 100, { influence: .10 }),
    tavern: trade('酒楼', 4, 4, 1350, 12, 105, 180, { influence: .20 }),
    food: trade('食店', 2, 2, 250, 6, 24, 30),
    rice: trade('米铺', 2, 2, 285, 6, 27, 30),
    cloth: trade('布帛铺', 2, 2, 450, 6, 39, 50),
    medicine: trade('药铺', 2, 2, 540, 6, 45, 60),
    books: trade('书铺', 2, 2, 630, 6, 51, 80),
    goods: trade('杂货铺', 2, 2, 340, 6, 30, 40),
    snack: trade('茶食摊', 1, 1, 105, 4, 12, 10),
    produce: trade('果蔬摊', 1, 1, 70, 4, 9, 10),
    pavilion: trade('凉亭', 2, 2, 135, 6, 0, 0, { populationInfluence: true }),
    stage: trade('戏台', 4, 3, 1620, 12, 60, 250, { influence: .30 }),
    boat: trade('货船', 2, 1, 585, 6, 48, 80, { kind: 'dock' }),
    cart: trade('货车', 1, 1, 225, 4, 18, 30, { kind: 'road' }),
    arch: trade('石拱桥', 2, 3, 270, 6, 0, 0, { kind: 'bridge' }),
    wood: trade('木平桥', 3, 2, 270, 6, 0, 0, { kind: 'bridge' }),
  });

  const qualityScale = {
    普通: { minAccuracy: 0, population: 1, income: 1, pavilion: .10 },
    精良: { minAccuracy: 80, population: 1.5, income: 1.15, pavilion: .15 },
    精品: { minAccuracy: 95, population: 2, income: 1.30, pavilion: .20 },
  };
  const bridgeMinAccuracy = qualityScale.精良.minAccuracy;
  const ECONOMY_VERSION = 2;
  const FOOTPRINT_VERSION = 3;
  const START_CASH = 600;
  const defaultLandPrices = [0, 700, 1800, 3600, 7200];
  const defaultIncomeTargets = [0, 100, 250, 500, 1000];
  const freeStarterTypes = new Set(['house1', 'produce', 'pavilion']);
  const EPSILON = .000001;

  function fail(error) {
    return { ok: false, error, reason: error };
  }

  function contains(outer, inner) {
    return inner.x >= outer.x && inner.y >= outer.y
      && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  }

  function distance(a, b) {
    const dx = Math.max(0, a.x - (b.x + b.w - 1), b.x - (a.x + a.w - 1));
    const dy = Math.max(0, a.y - (b.y + b.h - 1), b.y - (a.y + a.h - 1));
    return dx + dy;
  }

  function rectCells(rect, action) {
    for (let y = rect.y; y < rect.y + rect.h; y += 1) {
      for (let x = rect.x; x < rect.x + rect.w; x += 1) action(x, y);
    }
  }

  function mapMetadata(plan) {
    const tileIndex = (x, y) => y * plan.width + x;
    const inBounds = (x, y) => x >= 0 && y >= 0 && x < plan.width && y < plan.height;
    const landRegion = new Int16Array(plan.width * plan.height).fill(-1);
    const queue = [];
    for (const plot of plan.plots) {
      rectCells(plot, (x, y) => {
        const index = tileIndex(x, y);
        if (landRegion[index] >= 0) return;
        landRegion[index] = plot.region;
        queue.push(index);
      });
    }
    for (let i = 0; i < queue.length; i += 1) {
      const index = queue[i];
      const x = index % plan.width;
      const y = Math.floor(index / plan.width);
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (!inBounds(nx, ny) || plan.waterAt(nx, ny)) continue;
        const next = tileIndex(nx, ny);
        if (landRegion[next] >= 0) continue;
        landRegion[next] = landRegion[index];
        queue.push(next);
      }
    }
    return {
      regionAt: (x, y) => landRegion[tileIndex(x, y)],
      docks: (plan.specialSlots || []).filter(slot => slot.kind === '岸边泊位' || slot.kind === 'dock'),
    };
  }

  function create({ plan, store, key = 'song-town-prototype-v1', clock = Date.now,
    blueprints = window.songPrototypeAssets?.blueprintRects }) {
    if (store === undefined) {
      try {
        store = window.localStorage;
      } catch {
        store = null;
      }
    }

    const layouts = {};
    const catalog = Object.freeze(Object.fromEntries(Object.entries(baseCatalog).map(([type, entry]) => {
      const artwork = blueprints?.[type];
      const cols = artwork?.cols ?? (entry.pieces <= 4 ? 2 : 3);
      const rows = artwork?.rows ?? Math.ceil(entry.pieces / cols);
      const cells = artwork?.cells ?? Array.from({ length: entry.pieces }, (_, index) => ({
        x: index % cols, y: rows - 1 - Math.floor(index / cols),
      }));
      const from = Object.values(baseCatalog).find(item => item.upgrade === type);
      const upgradeIndexes = artwork?.upgradeCells ?? (from ? cells.slice(from.pieces).map((_, i) => i + from.pieces) : []);
      const upgrade = new Set(upgradeIndexes);
      layouts[type] = {
        full: { cols, rows, cells, existing: [] },
        upgrade: { cols, rows, cells: cells.filter((_, index) => upgrade.has(index)),
          existing: cells.filter((_, index) => !upgrade.has(index)) },
      };
      return [type, artwork ? Object.freeze({ ...entry, pieces: cells.length }) : entry];
    })));

    function canRotate(type) {
      const entry = catalog[type];
      return Boolean(entry && entry.kind !== 'bridge' && entry.w !== entry.h);
    }

    function footprint(type, rotation) {
      const { w, h } = catalog[type];
      return rotation === 90 ? { w: h, h: w } : { w, h };
    }

    function moveFee(type) {
      return (catalog[type]?.cost ?? 0) * 3 / 10;
    }

    function blueprintFor(type, kind) {
      return layouts[type]?.[kind === 'upgrade' ? 'upgrade' : 'full'];
    }

    function qualityPreview(type) {
      const entry = catalog[type];
      return Object.entries(qualityScale).map(([quality, scale]) => ({
        quality, minAccuracy: scale.minAccuracy,
        population: Math.floor((entry.population || 0) * scale.population + EPSILON),
        income: entry.income * scale.income,
        populationInfluence: entry.populationInfluence ? scale.pavilion : 0,
        influence: (entry.influence || 0) * scale.income,
      }));
    }

    const { regionAt, docks } = mapMetadata(plan);
    const influenceRadius = plan.influenceRadius ?? 5;
    const landPrices = plan.landPrices ?? defaultLandPrices;
    const incomeTargets = plan.regions.map(({ id }) => {
      const target = plan.incomeTargets?.[id] ?? defaultIncomeTargets[id] ?? 0;
      return Number.isFinite(target) ? Math.max(0, target) : 0;
    });
    const qualificationSeconds = Number.isFinite(plan.qualificationSeconds)
      ? Math.max(0, plan.qualificationSeconds) : 10;
    const regionCount = plan.regions.length;
    const initialQualification = incomeTargets.map((target, id) => id === 0 || target === 0);
    const emptyState = () => ({
      cash: START_CASH,
      economyVersion: ECONOMY_VERSION,
      footprintVersion: FOOTPRINT_VERSION,
      buildings: [],
      bridges: plan.bridges.map(() => null),
      owned: plan.regions.map(region => region.id === 0),
      qualified: [...initialQualification],
      qualificationProgress: initialQualification.map(qualified => qualified ? qualificationSeconds : 0),
      pending: null,
      firstBuildUsed: false,
      nextId: 1,
      savedAt: null,
      started: false,
    });
    const state = emptyState();
    let migratedEconomy = false;
    let migratedFootprints = false;

    function readSave() {
      try {
        const saved = JSON.parse(store?.getItem(key) || 'null');
        if (!saved || !Number.isFinite(saved.cash) || !Array.isArray(saved.buildings)) return;
        state.cash = Math.max(0, saved.cash);
        state.buildings = saved.buildings.filter(building => building && catalog[building.type]);
        state.bridges = plan.bridges.map((_, i) => saved.bridges?.[i] || null);
        state.owned = plan.regions.map(region => region.id === 0 || Boolean(saved.owned?.[region.id]));
        state.qualified = initialQualification.map((qualified, id) =>
          qualified || state.owned[id] || Boolean(saved.qualified?.[id]));
        state.qualificationProgress = state.qualified.map((qualified, id) => {
          if (qualified) return qualificationSeconds;
          // Partial time at an older, lower revenue target cannot certify a higher target.
          const recordedTarget = saved.qualificationTargets?.[id] ?? plan.incomeTargets?.[id];
          if (!Number.isFinite(recordedTarget) || recordedTarget < incomeTargets[id]) return 0;
          const progress = saved.qualificationProgress?.[id];
          return Number.isFinite(progress) ? Math.max(0, Math.min(progress, qualificationSeconds)) : 0;
        });
        const pending = saved.pending;
        state.pending = pending && catalog[pending.type] ? pending : null;
        if (state.pending) {
          const total = blueprintFor(pending.type, pending.kind).cells.length;
          if (pending.total !== total && total > 0) {
            // Keep a saved work site's progress and scores while swapping in the blueprint grid.
            const fraction = pending.total > 0 ? pending.placed / pending.total : 0;
            pending.placed = Math.max(0, Math.min(total - 1, Math.round(total * fraction) || 0));
            pending.total = total;
          }
        }
        state.firstBuildUsed = saved.firstBuildUsed ?? Boolean(state.buildings.length);
        const ids = state.buildings.concat(state.bridges.filter(Boolean)).map(site => Number(site.id) || 0);
        state.nextId = Math.max(1, Number(saved.nextId) || 0, ...ids.map(id => id + 1));
        state.savedAt = saved.savedAt ?? null;
        state.started = saved.started ?? Boolean(saved.savedAt);
        for (const site of [...state.buildings, ...(state.pending ? [state.pending] : [])]) {
          if (!/^house[123]$/.test(site.type) && site.type !== 'produce' && !canRotate(site.type)) continue;
          const {w, h} = footprint(site.type, site.rotation);
          if (site.w !== w || site.h !== h) { site.w = w; site.h = h; migratedFootprints = true; }
        }
        if (saved.footprintVersion !== FOOTPRINT_VERSION) migratedFootprints = true;
        if (!Number.isFinite(saved.economyVersion) || saved.economyVersion < ECONOMY_VERSION) {
          state.cash += START_CASH - 500;
          migratedEconomy = true;
        }
      } catch {
        // A missing or unavailable browser save does not prevent local play.
      }
    }

    function save() {
      try {
        state.savedAt = clock();
        store?.setItem(key, JSON.stringify({ ...state, qualificationTargets: incomeTargets }));
      } catch {
        // Keep this session playable when browser storage is unavailable.
      }
    }

    function activeRegions() {
      const active = plan.regions.map(() => false);
      active[0] = Boolean(state.owned[0]);
      const queue = active[0] ? [0] : [];
      for (let i = 0; i < queue.length; i += 1) {
        const region = queue[i];
        plan.bridges.forEach(({ from, to }, index) => {
          if (!state.bridges[index]) return;
          const neighbor = from === region ? to : to === region ? from : -1;
          if (neighbor < 0 || !state.owned[neighbor] || active[neighbor]) return;
          active[neighbor] = true;
          queue.push(neighbor);
        });
      }
      return active;
    }

    function hasBridgeAccess(id) {
      const active = activeRegions();
      return plan.bridges.some(({from, to}, index) => state.bridges[index]
        && ((to === id && active[from]) || (from === id && active[to])));
    }

    const qualityOf = site => qualityScale[site.quality] || qualityScale.普通;

    function cityEconomy(active, sites, includeContributions) {
      const regionPopulation = Array(regionCount).fill(0);
      const regionIncome = Array(regionCount).fill(0);
      const contributions = includeContributions
        ? plan.regions.map(() => ({population: [], income: []})) : null;
      const buildings = sites.filter(site => active[site.region]);
      const pavilions = buildings.filter(site => catalog[site.type].populationInfluence);
      for (const site of buildings) {
        const population = catalog[site.type].population || 0;
        if (!population) continue;
        let bonus = 0;
        for (const source of pavilions) {
          if (source.region !== site.region || distance(site, source) > influenceRadius) continue;
          bonus = Math.max(bonus, qualityOf(source).pavilion);
        }
        const amount = Math.floor(population * qualityOf(site).population * (1 + bonus) + EPSILON);
        regionPopulation[site.region] += amount;
        contributions?.[site.region].population.push({site, amount});
      }
      const operating = buildings.filter(site => catalog[site.type].income > 0
        && regionPopulation[site.region] >= catalog[site.type].minPopulation);
      const sources = operating.filter(source => catalog[source.type].influence);
      for (const site of operating) {
        const entry = catalog[site.type];
        const received = {};
        if (!entry.influence) {
          for (const source of sources) {
            if (source.region !== site.region || distance(site, source) > influenceRadius) continue;
            const bonus = catalog[source.type].influence * qualityOf(source).income;
            received[source.type] = Math.max(received[source.type] || 0, bonus);
          }
        }
        const bonus = Object.values(received).reduce((sum, value) => sum + value, 0);
        const amount = entry.income * qualityOf(site).income * (1 + bonus);
        regionIncome[site.region] += amount;
        contributions?.[site.region].income.push({site, amount});
      }
      return {regionPopulation, regionIncome, contributions, buildingCount: buildings.length};
    }

    function summary({includeContributions = false} = {}) {
      const active = activeRegions();
      const {regionPopulation, regionIncome, contributions, buildingCount} =
        cityEconomy(active, state.buildings, includeContributions);
      const population = regionPopulation.reduce((sum, value) => sum + value, 0);
      const income = regionIncome.reduce((sum, value) => sum + value, 0);
      const regions = plan.regions.map(region => ({
        ...region,
        owned: Boolean(state.owned[region.id]),
        active: Boolean(active[region.id]),
        population: regionPopulation[region.id],
        income: regionIncome[region.id],
        price: landPrices[region.id] ?? null,
        incomeTarget: incomeTargets[region.id],
        qualified: Boolean(state.qualified[region.id]),
        qualificationProgress: state.qualificationProgress[region.id],
        qualificationSeconds,
      }));
      const openRegions = active.filter(Boolean).length;
      return { cash: state.cash, population, income, regionPopulation, regionIncome, active, regions, contributions,
        owned: [...state.owned], openRegions, buildingCount };
    }

    function influencePreview(type, site, {sourceId} = {}) {
      const entry = catalog[type];
      if (!(entry?.influence || entry?.populationInfluence) || !site) return null;
      const {x, y, w, h, region} = site;
      if (![x, y, w, h, region].every(Number.isInteger) || w < 1 || h < 1) return null;
      const original = sourceId === undefined ? null : state.buildings.find(item => item.id === Number(sourceId));
      if (sourceId !== undefined && original?.type !== type) return null;
      const active = activeRegions();
      const inactive = {radius: influenceRadius, active: false, income: 0, population: 0, affected: []};
      if (!active[region]) return inactive;

      const source = {type, x, y, w, h, region, quality: original?.quality ?? '普通'};
      const neighbors = state.buildings.filter(item => item !== original && item.region === region);
      const before = cityEconomy(active, neighbors, true).contributions[region];
      const forecast = cityEconomy(active, [...neighbors, source], true);
      if (forecast.regionPopulation[region] < entry.minPopulation) return inactive;
      const after = forecast.contributions[region];

      function increases(field) {
        const previous = new Map(before[field].map(({site, amount}) => [site, amount]));
        return after[field].flatMap(({site, amount}) => {
          const change = amount - (previous.get(site) ?? 0);
          return site !== source && change > EPSILON ? [{site, amount: change}] : [];
        });
      }

      const population = increases('population');
      const income = increases('income');
      // A pavilion can reopen shops beyond its radius through district population.
      const direct = entry.populationInfluence ? population : income;
      const affected = direct.filter(({site}) => distance(source, site) <= influenceRadius)
        .map(({site, amount}) => ({site, population: entry.populationInfluence ? amount : 0, income: entry.influence ? amount : 0}));
      const total = changes => changes.reduce((sum, change) => sum + change.amount, 0);
      return {radius: influenceRadius, active: true, income: total(income), population: total(population), affected};
    }

    function updateQualifications(income, elapsed = 0) {
      let changed = false;
      incomeTargets.forEach((target, id) => {
        if (state.qualified[id]) return;
        const meetsTarget = income + EPSILON >= target;
        const previous = state.qualificationProgress[id];
        const progress = meetsTarget ? Math.min(previous + elapsed, qualificationSeconds) : 0;
        if (meetsTarget && progress + EPSILON >= qualificationSeconds) {
          state.qualified[id] = true;
          state.qualificationProgress[id] = qualificationSeconds;
          changed = true;
        } else if (progress !== previous) {
          state.qualificationProgress[id] = progress;
          changed = true;
        }
      });
      return changed;
    }

    function fundsFor(price) {
      return state.cash + EPSILON >= price;
    }

    function charge(price) {
      state.cash = Math.max(0, state.cash - price);
    }

    function placementSite(type, rect, active, exceptId) {
      const entry = catalog[type];
      const { x, y } = rect;
      if (!Number.isInteger(x) || !Number.isInteger(y)
        || !contains({ x: 0, y: 0, w: plan.width, h: plan.height }, rect)) {
        return fail('这个位置超出地图范围。');
      }
      let region;
      if (entry.kind === 'dock') {
        const dock = docks.find(slot => contains(slot, rect));
        if (!dock) return fail('货船须停靠在有码头的泊位。');
        region = dock.region;
      } else if (entry.kind === 'road') {
        if (!plan.roads.some(road => contains(road, rect))) return fail('货车须停放在石板路。');
        region = regionAt(x, y);
      } else {
        const plot = plan.plots.find(parcel => contains(parcel, rect));
        if (!plot) return fail('建筑须完整放在同一块可建地内。');
        region = plot.region;
      }
      if (!active[region]) return fail('这一城区尚未开放或已经失联。');
      if (state.buildings.some(site => site.id !== exceptId && overlaps(site, rect))) {
        return fail('这片位置已有建筑或交通工具。');
      }
      return { ok: true, ...rect, region };
    }

    function canStartFree(type) {
      return !state.firstBuildUsed && freeStarterTypes.has(type);
    }

    function canPlace(type, x, y, rotation = 0) {
      const entry = catalog[type];
      if (!entry || entry.kind === 'bridge') return fail('请选择可摆放的建筑。');
      if (state.pending) return fail('请先结束当前施工。');
      if (rotation !== 0 && (rotation !== 90 || !canRotate(type))) {
        return fail('这种建筑不支持所选方向。');
      }
      const city = summary();
      const site = placementSite(type, { x, y, ...footprint(type, rotation), rotation }, city.active);
      if (!site.ok) return site;
      if (city.regionPopulation[site.region] < entry.minPopulation) {
        return {...site, ...fail(`本区需达 ${entry.minPopulation} 人才能建造${entry.label}。`)};
      }
      const free = canStartFree(type);
      const cost = free ? 0 : entry.cost;
      if (!fundsFor(cost)) return {...site, ...fail(`资金不足，需 ${cost} 钱。`)};
      return { ...site, cost, free };
    }

    function canMove(id, x, y, rotation) {
      if (state.pending) return fail('请先结束当前施工。');
      const building = state.buildings.find(site => site.id === Number(id));
      if (!building) return fail('请选择可移动的建筑。');
      const active = activeRegions();
      if (!active[building.region]) return fail('建筑所在城区失联，恢复连通后才能移动。');
      const currentRotation = building.rotation ?? 0;
      const nextRotation = rotation ?? currentRotation;
      if (![0, 90].includes(nextRotation) || (nextRotation !== currentRotation && !canRotate(building.type))) {
        return fail('这种建筑不支持所选方向。');
      }
      const size = nextRotation === currentRotation
        ? { w: building.w, h: building.h } : footprint(building.type, nextRotation);
      const site = placementSite(building.type, { x, y, ...size, rotation: nextRotation }, active, building.id);
      if (!site.ok) return site;
      const moved = building.x !== x || building.y !== y || currentRotation !== nextRotation;
      const fee = moved ? moveFee(building.type) : 0;
      if (!fundsFor(fee)) return {...site, ...fail(`资金不足，拆迁费需 ${fee} 钱。`), fee};
      return { ...site, building, moved, fee, cost: fee };
    }

    function move(id, x, y, rotation) {
      const site = canMove(id, x, y, rotation);
      if (!site.ok) return site;
      const { building, w, h, region, moved, fee } = site;
      if (moved) {
        charge(fee);
        Object.assign(building, { x, y, w, h, region, rotation: site.rotation });
        updateQualifications(summary().income);
        save();
      }
      return { ok: true, building, moved, fee, cost: fee };
    }

    function begin(type, site, details) {
      const entry = catalog[type];
      charge(details.paid);
      if (details.free) state.firstBuildUsed = true;
      state.pending = {
        type, label: entry.label, ...site, ...details,
        placed: 0, total: blueprintFor(type, details.kind).cells.length, misses: 0, failed: false, continued: false,
        attempts: 0, score: 0, accuracy: 0, quality: '普通',
        continueCost: details.price / 2,
      };
      save();
      return { ok: true, pending: state.pending };
    }

    function start(type, x, y, rotation = 0) {
      const placement = canPlace(type, x, y, rotation);
      if (!placement.ok) return placement;
      const { w, h, region, cost, free } = placement;
      return begin(type, { x, y, w, h, region, rotation },
        { kind: 'building', price: catalog[type].cost, paid: cost, free });
    }

    function startBridge(index, variant = 'wood') {
      const bridgeIndex = Number(index);
      const bridge = plan.bridges[bridgeIndex];
      if (state.pending) return fail('请先结束当前施工。');
      if (!Number.isInteger(bridgeIndex) || !bridge || catalog[variant]?.kind !== 'bridge') {
        return fail('请选择有效的桥位和桥型。');
      }
      if (state.bridges[bridgeIndex]) return fail('这座桥已经建好。');
      const active = activeRegions();
      if (!active[bridge.from] && !active[bridge.to]) return fail('请先开放桥位相邻的城区。');
      const price = catalog[variant].cost;
      if (!fundsFor(price)) return fail(`建桥需 ${price} 钱。`);
      return begin(variant, { ...bridge, region: bridge.to },
        { kind: 'bridge', index: bridgeIndex, price, paid: price, free: false });
    }

    function replaceBridge(index, variant) {
      const bridgeIndex = Number(index);
      const bridge = state.bridges[bridgeIndex];
      if (!Number.isInteger(bridgeIndex) || !bridge) return fail('请先建好这座桥。');
      if (catalog[variant]?.kind !== 'bridge') return fail('请选择有效的桥型。');
      const { from, to } = plan.bridges[bridgeIndex];
      const active = activeRegions();
      if (!active[from] && !active[to]) return fail('桥位已失联，恢复连通后才能更换。');
      const changed = bridge.type !== variant;
      if (changed) {
        Object.assign(bridge, { type: variant, variant });
        save();
      }
      return { ok: true, bridge, changed, cost: 0 };
    }

    function buyRegion(regionId) {
      const id = Number(regionId);
      if (!plan.regions[id] || !Number.isInteger(id)) return fail('请选择有效的城区。');
      if (state.owned[id]) return fail('这片土地已购入。');
      if (!hasBridgeAccess(id)) return fail('请先建好通往这片土地的桥梁。');
      if (!state.qualified[id]) {
        return fail(`全城每分钟收益达到 ${incomeTargets[id]} 钱并连续维持 ${qualificationSeconds} 秒后，才能购地。`);
      }
      const price = landPrices[id];
      if (!Number.isFinite(price)) return fail('这片土地尚未标价。');
      if (!fundsFor(price)) return fail(`购地需 ${price} 钱。`);
      charge(price);
      state.owned[id] = true;
      updateQualifications(summary().income);
      save();
      return { ok: true, region: id, price };
    }

    function complete(project) {
      state.pending = null;
      if (project.kind === 'bridge') {
        const { index, from, to, type, x, y, w, h, axis, quality, price } = project;
        const bridge = { id: state.nextId++, index, from, to, type, variant: type, x, y, w, h, axis, quality, invested: price };
        state.bridges[index] = bridge;
        return { bridge, invested: price };
      }
      const { type, x, y, w, h, region, quality, rotation = 0 } = project;
      const old = project.kind === 'upgrade' ? state.buildings.find(site => site.id === project.targetId) : null;
      const firstPayment = project.free ? 0 : project.price;
      const invested = (old ? old.invested ?? catalog[old.type].cost : 0) + firstPayment;
      const building = { id: old?.id ?? state.nextId++, type, x, y, w, h, region, quality, invested, rotation };
      if (old) state.buildings[state.buildings.indexOf(old)] = building;
      else state.buildings.push(building);
      return { building, invested };
    }

    function drop(offset) {
      const project = state.pending;
      if (!project) return fail('当前没有施工。');
      if (project.failed) return fail('当前工程已中断。');
      if (!Number.isFinite(offset)) return fail('落点无效。');
      const error = Math.abs(offset);
      const points = error <= .05 ? 10 : error <= .13 ? 8 : error <= .27 ? 6 : 0;
      const grade = points === 10 ? 'perfect' : points === 8 ? 'normal' : points === 6 ? 'pass' : 'miss';
      const gradeLabel = { perfect: '完美', normal: '良好', pass: '及格', miss: '不及格' }[grade];
      project.attempts += 1;
      project.score += points;
      if (points > 0) project.placed += 1;
      else project.misses += 1;
      project.failed = project.misses >= 3;
      const maximum = project.attempts * 10;
      project.accuracy = project.score / maximum * 100;
      project.quality = project.score * 100 >= maximum * qualityScale.精品.minAccuracy ? '精品'
        : project.score * 100 >= maximum * qualityScale.精良.minAccuracy ? '精良' : '普通';

      const allPlaced = project.placed >= project.total;
      if (allPlaced && project.kind === 'bridge' && project.score * 100 < maximum * bridgeMinAccuracy) {
        project.failed = true;
        project.failureReason = 'bridge-quality';
      }
      const completed = allPlaced && !project.failed;
      const result = completed ? complete(project) : {};
      if (completed) updateQualifications(summary().income);
      save();
      return { ok: true, grade, gradeLabel, points, accepted: points > 0, completed,
        failed: project.failed, exhausted: project.failed && (project.continued || Boolean(project.failureReason)),
        pending: state.pending, quality: project.quality, accuracy: project.accuracy, ...result };
    }

    function continueBuild() {
      const project = state.pending;
      if (!project?.failed) return fail('当前没有等待续建的工程。');
      if (project.failureReason === 'bridge-quality') return fail('桥梁精度未达标，请重新开工。');
      if (project.continued) return fail('这项工程已经使用过续建机会。');
      const price = project.continueCost;
      if (!fundsFor(price)) return fail(`续建需 ${price} 钱，现有收入会继续结算。`);
      charge(price);
      project.continued = true;
      project.paid += price;
      project.misses = 0;
      project.failed = false;
      save();
      return { ok: true, pending: project, price };
    }

    function abandon() {
      if (!state.pending) return fail('当前没有施工。');
      state.pending = null;
      save();
      return { ok: true };
    }

    function canUpgrade(id) {
      if (state.pending) return fail('请先结束当前施工。');
      const building = state.buildings.find(site => site.id === Number(id));
      const next = catalog[building?.type]?.upgrade;
      if (!next) return fail('请选择可升层的一层或两层民居。');
      if (building.quality !== '精品') return fail('只有精品民居可以升层。');
      const active = activeRegions();
      if (!active[building.region]) return fail('城区恢复连通后才能升级。');
      const price = catalog[next].cost - catalog[building.type].cost;
      if (!fundsFor(price)) return fail(`升层需补差价 ${price} 钱。`);
      const rotation = building.rotation ?? 0;
      const {w, h} = footprint(next, rotation);
      const xs = w > building.w ? [building.x, building.x - (w - building.w)] : [building.x];
      const ys = h > building.h ? [building.y - (h - building.h), building.y] : [building.y];
      for (const y of ys) {
        for (const x of xs) {
          const site = placementSite(next, {x, y, w, h, rotation}, active, building.id);
          if (site.ok) return {...site, next, price, building};
        }
      }
      return fail('升层需要同一地块内相邻空地，不能覆盖其他建筑。');
    }

    function startUpgrade(id) {
      const site = canUpgrade(id);
      if (!site.ok) return site;
      const {next, price, building, x, y, w, h, region, rotation} = site;
      return begin(next, {x, y, w, h, region, rotation},
        {kind:'upgrade', targetId:building.id, price, paid:price, free:false});
    }

    function remove(id) {
      if (state.pending) return fail('请先结束当前施工。');
      const key = Number(id);
      const buildingIndex = state.buildings.findIndex(site => site.id === key);
      const bridgeIndex = state.bridges.findIndex(site => site?.id === key);
      if (buildingIndex < 0 && bridgeIndex < 0) return fail('这个建筑已经不存在。');
      const site = buildingIndex >= 0 ? state.buildings[buildingIndex] : state.bridges[bridgeIndex];
      const refund = (site.invested ?? catalog[site.type].cost) / 2;
      if (buildingIndex >= 0) state.buildings.splice(buildingIndex, 1);
      else state.bridges[bridgeIndex] = null;
      state.cash += refund;
      updateQualifications(summary().income);
      save();
      return { ok: true, removed: site, refund };
    }

    function tick(seconds) {
      const income = summary().income;
      const elapsed = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
      const earned = income * elapsed / 60;
      state.cash += earned;
      const qualificationChanged = updateQualifications(income, elapsed);
      if (earned > 0 || qualificationChanged) save();
      return { cash: state.cash, income, earned };
    }

    function reset() {
      Object.assign(state, emptyState());
      save();
      return { ok: true, state };
    }

    function beginSession() {
      if (!state.started) { state.started = true; save(); }
    }

    readSave();
    if (migratedEconomy || migratedFootprints) save();
    updateQualifications(summary().income);
    return { state, catalog, summary, blueprintFor, qualityPreview, influencePreview, canRotate, footprint, canStartFree, canPlace, start, startBridge, bridgeMinAccuracy, buyRegion, drop, continueBuild,
      abandon, remove, canUpgrade, startUpgrade, tick, reset, beginSession, canMove, move, moveFee, replaceBridge };
  }

  window.SongTownCore = { create };
})();
