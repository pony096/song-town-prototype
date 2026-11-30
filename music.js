(() => {
  'use strict';
  const tracks = window.songPrototypeAssets.music;
  const key = 'song-town-music-v1';
  const maximumGain = .60;
  const audio = new Audio();
  audio.preload = 'none';
  const clampVolume = value => Math.max(0, Math.min(1, value));
  const nativeVolume = (() => {
    try { audio.volume = 0; return audio.volume === 0; } catch { return false; }
  })();
  let enabled = false;
  let volume = .55;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    enabled = saved?.enabled === true;
    if (Number.isFinite(saved?.volume)) volume = clampVolume(saved.volume);
  } catch {}
  let scene = 'home';
  let challengeIndex = 0;
  let current = '';
  let paused = false;
  let unlocked = false;
  let fade = 0;
  let fadeLevel = 0;
  let attempt = 0;
  let volumeContext;
  let volumeGain;

  function notify() { document.dispatchEvent(new CustomEvent('song-music-change', {detail:{enabled, volume}})); }
  function save() {
    try { localStorage.setItem(key, JSON.stringify({enabled, volume})); } catch {}
  }
  function applyVolume() {
    const gain = maximumGain * volume * fadeLevel;
    if (volumeGain) volumeGain.gain.value = gain;
    else if (nativeVolume) audio.volume = gain;
    audio.muted = volume === 0;
  }

  function prepareVolume() {
    if (nativeVolume) return;
    // Some mobile browsers ignore changes to the media element's volume.
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!volumeContext) {
      let context;
      try {
        context = new Context();
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        context.createMediaElementSource(audio).connect(gain);
        volumeContext = context;
        volumeGain = gain;
        applyVolume();
      } catch {
        context?.close().catch(() => {});
        return;
      }
    }
    if (volumeContext.state !== 'running') volumeContext.resume().catch(() => {});
  }

  function setVolume(value) {
    if (!Number.isFinite(value)) return;
    const next = clampVolume(value);
    if (next === volume) return;
    volume = next;
    applyVolume();
    save();
    notify();
  }

  function silence() {
    attempt++;
    cancelAnimationFrame(fade);
    audio.pause();
    notify();
  }
  function play() {
    if (!enabled || paused || document.hidden) return silence();
    prepareVolume();
    const source = scene === 'challenge' ? tracks.challenge[challengeIndex] : tracks[scene];
    if (source !== current) {
      audio.pause();
      current = source;
      audio.src = source;
    }
    audio.loop = scene !== 'challenge';
    if (!audio.paused) return;
    const token = ++attempt;
    cancelAnimationFrame(fade);
    fadeLevel = 0;
    applyVolume();
    audio.play().then(() => {
      if (token !== attempt || !enabled || paused || document.hidden) return;
      unlocked = true;
      const start = performance.now();
      const ramp = now => {
        if (token !== attempt) return;
        fadeLevel = clampVolume((now - start) / 550);
        applyVolume();
        if (now - start < 550) fade = requestAnimationFrame(ramp);
      };
      fade = requestAnimationFrame(ramp);
      notify();
    }).catch(() => { if (token === attempt) notify(); });
  }
  audio.addEventListener('ended', () => {
    if (scene !== 'challenge') return;
    challengeIndex = (challengeIndex + 1) % tracks.challenge.length;
    play();
  });
  audio.addEventListener('error', notify);
  // Browsers require the first note to follow a real player gesture.
  function unlockFromGesture() {
    if (enabled && (!unlocked || (volumeContext && volumeContext.state !== 'running'))) play();
  }
  document.addEventListener('pointerdown', unlockFromGesture, {passive:true});
  document.addEventListener('keydown', unlockFromGesture);
  document.addEventListener('visibilitychange', () => document.hidden ? silence() : play());
  window.addEventListener('pagehide', silence);
  window.addEventListener('pageshow', play);
  window.SongTownMusic = {
    setScene(value) {
      const next = value;
      if (next !== scene) { scene = next; paused = false; }
      play();
    },
    setPaused(value) { paused = value; play(); },
    toggle() {
      enabled = !enabled;
      save();
      play();
      notify();
    },
    enable() {
      enabled = true;
      save();
      play();
      notify();
    },
    setVolume,
    get enabled() { return enabled; },
    get volume() { return volume; },
    get playing() { return !audio.paused && !audio.error; },
  };
})();
