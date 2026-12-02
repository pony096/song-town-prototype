(() => {
  'use strict';

  const key = 'song-town-sfx-v1';
  const volumeKey = 'song-town-sfx-volume-v1';
  const maximumGain = .50;
  let enabled = true;
  let volume = .62;
  const clampVolume = value => Math.max(0, Math.min(1, value));
  try {
    enabled = localStorage.getItem(key) !== 'off';
    const stored = localStorage.getItem(volumeKey);
    if (stored !== null && Number.isFinite(Number(stored))) volume = clampVolume(Number(stored));
  } catch { /* Audio still works for this session. */ }

  const note = (frequency, duration, volume, delay = 0, wave = 'sine', end = frequency) =>
    ({frequency, duration, volume, delay, wave, end});
  const grain = (frequency, duration, volume, delay = 0, end = frequency, q = .85) =>
    ({frequency, duration, volume, delay, end, q});

  const sounds = {
    tap: [note(790, .047, .18, 0, 'triangle', 470), grain(1850, .034, .085)],
    open: [grain(1650, .105, .13), note(493.88, .09, .11, .027, 'triangle')],
    close: [grain(1290, .077, .10), note(392, .075, .13, .018, 'triangle', 256)],
    switch: [note(659.25, .085, .17, 0, 'triangle'), note(987.77, .058, .08, .036)],
    map: [grain(1060, .062, .095), note(370, .061, .14, 0, 'triangle', 210)],
    success: [note(523.25, .17, .21, 0, 'triangle'), note(659.25, .17, .18, .079, 'triangle'),
      note(783.99, .25, .17, .158)],
    unlock: [note(587.33, .15, .20, 0, 'triangle'), note(880, .19, .18, .080),
      note(1174.66, .28, .17, .163), note(1760, .19, .06, .163)],
    error: [note(349, .11, .18, 0, 'triangle', 290), note(233, .16, .16, .062, 'triangle', 185)],
    pause: [note(440, .092, .14, 0, 'triangle'), note(329.63, .10, .13, .042, 'triangle')],
    resume: [note(329.63, .088, .13, 0, 'triangle'), note(523.25, .13, .15, .048, 'triangle')],
    slider: [note(880, .130, .16), note(1320, .1, .07, .026)],
    'menu-back': [grain(1820, .08, .11, 0, 810), note(466, .09, .14, .028, 'triangle', 286)],
    'select-term': [note(740, .10, .16), note(1245, .14, .09, .049), grain(2500, .061, .07)],
    'catalog-open': [grain(2500, .139, .15, 0, 920), grain(1840, .078, .09, .046, 1100), note(440, .08, .10, .063, 'triangle')],
    blueprint: [grain(2780, .086, .135, 0, 1420), note(687, .05, .11, .024, 'triangle', 429)],
    'ledger-income': [note(1245, .12, .15, 0, 'triangle'), note(1864, .13, .09, .041), grain(3880, .077, .06)],
    'ledger-population': [note(392, .12, .18, 0, 'triangle'), note(587, .12, .15, .059), grain(1340, .07, .08)],
    'map-drag': [grain(1180, .107, .14, 0, 660), grain(570, .072, .09, .022, 450)],
    'map-pinch': [grain(1400, .091, .12, 0, 820), note(370, .092, .10, .028, 'sine', 510)],
    placement: [note(355, .11, .29, 0, 'triangle', 151), grain(1240, .077, .18, .014, 750)],
    'build-free': [grain(720, .08, .20), note(523, .14, .16, .034, 'triangle'), note(784, .17, .12, .093)],
    'build-start': [note(1109, .09, .14, 0, 'triangle'), grain(1060, .07, .19, .048, 630), note(235, .09, .24, .041, 'triangle', 124)],
    'build-move': [grain(940, .15, .17, 0, 460), grain(1530, .066, .12, .065, 660), note(270, .081, .18, .097, 'triangle', 125)],
    'build-upgrade': [note(392, .11, .17, 0, 'triangle'), note(587, .14, .18, .065, 'triangle'), note(880, .22, .12, .132), grain(1030, .061, .13)],
    'build-drop-wood': [grain(2460, .116, .16, 0, 750), note(425, .111, .15, .010, 'triangle', 130)],
    'build-drop-stone': [grain(930, .154, .19, 0, 380), note(350, .127, .21, 0, 'triangle', 90), grain(2030, .039, .09)],
    'build-drop-cloth': [grain(2700, .133, .19, 0, 520, .60), note(349, .085, .09, .033, 'sine', 151)],
    'build-perfect': [grain(1030, .067, .18, 0, 750), note(270, .089, .25, 0, 'triangle', 113),
      note(880, .16, .19, .038), note(1318.5, .18, .13, .087), note(1760, .16, .068, .087)],
    'build-great': [grain(1080, .063, .18), note(254, .101, .24, 0, 'triangle', 105), note(740, .14, .17, .047, 'triangle')],
    'build-good': [note(270, .13, .26, 0, 'triangle', 110), grain(825, .077, .23, 0, 595), grain(1310, .047, .10, .040)],
    'build-fail': [grain(790, .101, .22, 0, 336, 1.35), note(308, .094, .23, .012, 'triangle', 238),
      note(166, .148, .21, .087, 'triangle', 100), grain(535, .096, .10, .092, 290)],
    'build-finish': [note(512, .16, .21, 0, 'triangle'), note(768, .18, .18, .077, 'triangle'), note(1024, .25, .14, .155), grain(2440, .13, .07, .152)],
    'build-stalled': [grain(570, .15, .20, 0, 400), note(297, .16, .22, 0, 'triangle', 185), note(196, .17, .14, .105, 'triangle', 142)],
    'build-continue': [note(330, .09, .18, 0, 'triangle'), grain(1660, .094, .13, .040, 810), note(489, .15, .16, .094, 'triangle')],
    'build-cancel': [grain(1060, .099, .14, 0, 550), note(292, .13, .16, .036, 'triangle', 175)],
    'bridge-start': [grain(580, .08, .16), note(160, .13, .25, 0, 'triangle', 88), note(831, .15, .14, .060, 'triangle')],
    'bridge-change': [grain(1020, .13, .19, 0, 530), note(200, .09, .20, .061, 'triangle', 109), note(600, .13, .14, .117)],
    'bridge-finish': [note(155, .174, .26, 0, 'triangle', 84), grain(648, .097, .20), note(587, .17, .19, .081, 'triangle'), note(880, .25, .13, .173)],
    demolish: [grain(880, .14, .22, 0, 370, .7), note(167, .15, .26, 0, 'triangle', 62), grain(1200, .08, .13, .073, 500)],
    refund: [grain(790, .094, .18, 0, 410), note(1568, .16, .15, .040), note(1175, .15, .13, .095, 'triangle')],
    'land-purchased': [note(784, .15, .17, 0, 'triangle'), note(1175, .15, .15, .052), note(1568, .22, .14, .115), note(2093, .19, .065, .171)],
    'challenge-start': [note(293.7, .16, .2, 0, 'triangle'), note(440, .16, .17, .071, 'triangle'), note(587.3, .20, .17, .143), grain(1700, .12, .10, .09, 2900)],
    'challenge-retry': [grain(1710, .10, .16, 0, 850), note(440, .10, .16, .043, 'triangle'), note(659, .15, .15, .096)],
    'challenge-drop': [grain(3060, .107, .18, 0, 670, .72), note(931, .108, .145, 0, 'sine', 164), grain(1150, .063, .10, .058, 515)],
    'challenge-base': [note(193, .16, .36, 0, 'triangle', 83), grain(680, .093, .23, 0, 310), note(469, .087, .11, .037, 'triangle', 240)],
    'challenge-land': [note(224, .101, .29, 0, 'triangle', 92), grain(760, .062, .22, 0, 525)],
    'challenge-perfect': [note(263, .102, .24, 0, 'triangle', 96), grain(1090, .061, .16), note(987.77, .17, .18, .047), note(1480, .23, .12, .104)],
    'challenge-great': [note(286, .115, .24, 0, 'triangle', 130), grain(930, .080, .19, 0, 740), note(784, .14, .145, .056)],
    'challenge-good': [note(235, .12, .25, 0, 'triangle', 100), grain(980, .078, .22, 0, 710), note(456, .085, .09, .062, 'triangle', 279)],
    'challenge-miss': [grain(2560, .19, .18, 0, 380, .75), note(433, .23, .23, 0, 'triangle', 75), grain(647, .14, .16, .098, 277)],
    'challenge-record': [note(440, .118, .18, 0, 'triangle'), note(659.25, .18, .17, .058, 'triangle'), note(880, .19, .16, .132), note(1320, .26, .145, .217), note(1760, .19, .07, .217)],
    'challenge-finish': [note(587, .13, .15, 0, 'triangle'), note(440, .18, .16, .086), note(293.7, .22, .17, .163, 'triangle')],
    'challenge-season': [grain(2650, .21, .09, 0, 1850, .78), note(587, .24, .15, .023), note(880, .29, .14, .11), note(1174.66, .29, .11, .188)],
  };

  // Small pitch changes make repeated taps and wood impacts feel less mechanical.
  const pitches = {
    tap: [.95, 1.035, .985, 1.062], blueprint: [1, .93, 1.054], placement: [1, .94, 1.04],
    'map-drag': [1, .94, 1.05], 'map-pinch': [.95, 1.04, 1],
    'build-drop-wood': [1, .937, 1.047, .973], 'build-drop-stone': [1, .951, 1.04],
    'build-drop-cloth': [1, .95, 1.078], 'build-good': [1, .941, 1.064], 'build-great': [1, .955, 1.02],
    'challenge-drop': [1, .947, 1.045, .982], 'challenge-land': [1, .94, 1.045],
    'challenge-good': [1, .941, 1.05], 'challenge-great': [1, .959, 1.027],
  };
  const variants = new Map();

  let context;
  let output;
  let noise;
  let pending;
  let effectAt = -Infinity;
  let lastCue;

  function updateVolume() {
    if (!context) return;
    const now = context.currentTime;
    output.gain.cancelScheduledValues(now);
    if (enabled && !document.hidden && volume > 0) output.gain.setTargetAtTime(maximumGain * volume, now, .012);
    else output.gain.setValueAtTime(0, now);
  }

  function noiseBuffer() {
    if (!noise) {
      noise = context.createBuffer(1, Math.ceil(context.sampleRate * .24), context.sampleRate);
      const samples = noise.getChannelData(0);
      let seed = 19837;
      for (let index = 0; index < samples.length; index += 1) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        samples[index] = seed / 2147483648 - 1;
      }
    }
    return noise;
  }

  function schedule(cue) {
    const pitchOptions = pitches[cue];
    const variant = variants.get(cue) ?? 0;
    const pitch = pitchOptions ? pitchOptions[variant % pitchOptions.length] : 1;
    if (pitchOptions) variants.set(cue, variant + 1);
    const origin = context.currentTime + .004;
    for (const voice of sounds[cue]) {
      const start = origin + voice.delay;
      const end = start + voice.duration;
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.linearRampToValueAtTime(voice.volume, start + .003);
      envelope.gain.exponentialRampToValueAtTime(.0001, end);
      envelope.connect(output);

      let source;
      if (voice.wave) {
        source = context.createOscillator();
        source.type = voice.wave;
        source.frequency.setValueAtTime(voice.frequency * pitch, start);
        source.frequency.exponentialRampToValueAtTime(voice.end * pitch, end);
        source.connect(envelope);
      } else {
        source = context.createBufferSource();
        source.buffer = noiseBuffer();
        const filter = context.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(voice.frequency * pitch, start);
        filter.frequency.exponentialRampToValueAtTime(voice.end * pitch, end);
        filter.Q.value = voice.q;
        source.connect(filter);
        filter.connect(envelope);
      }
      source.onended = () => { source.disconnect(); envelope.disconnect(); };
      source.start(start);
      source.stop(end + .008);
    }
  }

  function resumePending() {
    const request = pending;
    pending = undefined;
    if (request && enabled && volume > 0 && !document.hidden && context?.state === 'running' && performance.now() - request.at < 350) {
      schedule(request.cue);
    }
  }

  function unlock() {
    if (!enabled || volume === 0 || document.hidden) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) {
        context = new Audio();
        output = context.createGain();
        output.gain.value = maximumGain * volume;
        output.connect(context.destination);
      }
      if (context.state !== 'running') context.resume().then(resumePending, () => {});
    } catch { /* Unsupported or interrupted audio does not block the game. */ }
  }

  function play(cue) {
    if (!enabled || volume === 0 || document.hidden || !Array.isArray(sounds[cue])) return;
    const now = performance.now();
    if (cue === lastCue && now - effectAt < 34) return;
    effectAt = now;
    lastCue = cue;
    if (context?.state === 'running') {
      schedule(cue);
      return;
    }
    pending = {cue, at: now};
    unlock();
    if (context?.state === 'running') resumePending();
  }

  function notify() {
    document.dispatchEvent(new CustomEvent('song-sfx-change', {detail: {enabled, volume}}));
  }

  function setVolume(value) {
    if (!Number.isFinite(value)) return;
    const next = clampVolume(value);
    if (next === volume) return;
    volume = next;
    if (volume === 0) pending = undefined;
    try { localStorage.setItem(volumeKey, String(volume)); } catch { /* Keep the current setting in memory. */ }
    updateVolume();
    notify();
  }

  function toggle() {
    enabled = !enabled;
    pending = undefined;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch { /* Keep the current setting in memory. */ }
    updateVolume();
    notify();
    if (enabled) play('switch');
    return enabled;
  }

  const game = document.getElementById('song-game');
  function clickCue(event) {
    const control = event.target.closest?.('button, a[href], summary, [role="button"]');
    if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
    const cue = control.dataset.sfx ?? (control.matches('summary') ? (control.parentElement.open ? 'close' : 'open') : 'tap');
    play(cue);
  }

  game?.addEventListener('pointerdown', unlock, {capture: true, passive: true});
  game?.addEventListener('touchend', unlock, {capture: true, passive: true});
  game?.addEventListener('keydown', unlock, true);
  game?.addEventListener('click', clickCue, true);
  game?.addEventListener('change', event => {
    if (event.target.matches('select, input')) play(event.target.dataset.sfx ?? 'switch');
  }, true);
  document.addEventListener('visibilitychange', () => { pending = undefined; updateVolume(); });
  window.addEventListener('pagehide', () => { pending = undefined; });

  window.SongTownSfx = Object.freeze({play, toggle, unlock, setVolume, get enabled() { return enabled; }, get volume() { return volume; }});
})();
