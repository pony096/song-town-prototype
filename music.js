(() => {
  'use strict';
  const tracks = window.songPrototypeAssets.music;
  const key = 'song-town-music-v1';
  const audio = new Audio();
  audio.preload = 'none';
  let enabled = false;
  try { enabled = JSON.parse(localStorage.getItem(key) || 'null')?.enabled === true; } catch {}
  let scene = 'home';
  let challengeIndex = 0;
  let current = '';
  let paused = false;
  let unlocked = false;
  let fade = 0;
  let attempt = 0;

  function notify() { document.dispatchEvent(new Event('song-music-change')); }
  function silence() {
    attempt++;
    cancelAnimationFrame(fade);
    audio.pause();
    notify();
  }
  function play() {
    if (!enabled || paused || document.hidden) return silence();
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
    audio.volume = 0;
    audio.play().then(() => {
      if (token !== attempt || !enabled || paused || document.hidden) return;
      unlocked = true;
      const start = performance.now();
      const ramp = now => {
        if (token !== attempt) return;
        audio.volume = .48 * Math.max(0, Math.min(1, (now - start) / 550));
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
  document.addEventListener('pointerdown', event => {
    if (!unlocked && enabled) play();
  }, {passive:true});
  document.addEventListener('keydown', () => { if (!unlocked && enabled) play(); });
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
      try { localStorage.setItem(key, JSON.stringify({enabled})); } catch {}
      play();
      notify();
    },
    enable() {
      enabled = true;
      try { localStorage.setItem(key, JSON.stringify({enabled})); } catch {}
      play();
      notify();
    },
    get enabled() { return enabled; },
    get playing() { return !audio.paused && !audio.error; },
  };
})();
