(() => {
  'use strict';
  const milestones = Object.freeze([
    {amount:50, name:'初开市集', icon:'market'},
    {amount:100, name:'街巷渐兴', icon:'street'},
    {amount:250, name:'商贾云集', icon:'merchant'},
    {amount:500, name:'小试牛刀', icon:'craft'},
    {amount:1000, name:'日进斗金', icon:'treasure'},
    {amount:2000, name:'百业兴旺', icon:'workshops'},
    {amount:5000, name:'一城繁华', icon:'city'},
  ].map(item => Object.freeze(item)));
  const motifs = {
    // Market awning, hanging shop sign and baskets.
    market: `
      <path class="seal-solid" d="M18 25q11 3 22-1 11 4 22 1l6 12q-5 4-10 0-5 4-10 0-4 4-8 0-4 4-8 0-5 4-10 0-5 4-10 0z"/>
      <path class="seal-cut" d="m26 28-4 8m11-9-1 9m8-10v10m7-9 1 9m6-8 4 8"/>
      <path d="M17 40v23m46-23v23M15 64h50M19 55h42v5H19zM52 42v6h9v-6"/>
      <path class="seal-fine" d="M26 54q-3-8 5-8t5 8m7 0q-2-5 2-7l1-3h4l1 3q4 2 2 7m-25-5h6m11 0h6"/>
    `,
    // Tiled townhouses receding into a stone-paved lane.
    street: `
      <path class="seal-solid" d="M12 35q10-3 17-14 8 10 16 12-5 3-13 1-10 4-20 1zm34 2q5-3 9-8 6 5 13 5-2 4-10 3-6 3-12 0z"/>
      <path d="M17 38v24l21-11V36m10 3v12l15 9V39M23 58V44h9v9m22 0V43h5v13M38 51l4-3 6 3m-11 2L23 65m27-12 9 12"/>
      <path class="seal-fine" d="m20 36 8-10m7 7-5-7m-6 17h7m25-3 7-1M37 57l9-1m-13 5 19-1m-15 5h13"/>
    `,
    // Covered cargo boat on the Bian River.
    merchant: `
      <path class="seal-solid" d="M12 49q7 4 17 4h25q9 0 14-8-2 11-11 15H29q-11 0-17-11z"/>
      <path d="M25 52v-7q13-13 27 0v7M24 45h29m-13 0v-6m0-2v-15q10 3 15 11l-15 4m15 12 6-21M18 63q7-2 11 0m7 2q8-2 15 0m4-3 9-1"/>
      <path class="seal-fine" d="M29 49h19m-15-4v6m5-6v6m5-6v6m-9-22 6-4"/>
      <path class="seal-cut" d="M24 56q16 3 32 0"/>
    `,
    // Broad adze cutting edge, timber joinery and carpenter's square.
    craft: `
      <path class="seal-solid" d="M30 50 50 28l4 4-20 22zM47 24l9-5 10 7-7 12-7-8z"/>
      <path d="M25 36h7v14h7m-14-14v15l-5 5V36zm-9 22 15-7h25l9 7-13 6H17zm0 0h37l12-1m-13 2v5"/>
      <path class="seal-fine" d="M24 61h22m-22-3 8-3h6l-3 3m14-4 7 1 3 2M25 40h4m-4 4h4m-4 4h4"/>
      <path class="seal-cut" d="m53 26 7 5"/>
    `,
    // Round cast-copper cash with the characteristic square holes.
    treasure: `
      <circle class="seal-paper" cx="30" cy="34" r="14"/>
      <circle class="seal-fine" cx="30" cy="34" r="11"/>
      <path class="seal-solid" d="M26 30h8v8h-8z"/>
      <circle class="seal-paper" cx="50" cy="34" r="14"/>
      <circle class="seal-fine" cx="50" cy="34" r="11"/>
      <path class="seal-solid" d="M47 31h6v6h-6z"/>
      <circle class="seal-solid" cx="41" cy="50" r="16"/>
      <circle class="seal-cut" cx="41" cy="50" r="12"/>
      <path class="seal-cutout" d="M37 46h8v8h-8z"/>
      <path class="seal-cut" d="M41 40v3m0 14v3m-10-10h3m14 0h3"/>
    `,
    // Stream-powered workshop with a paddle wheel.
    workshops: `
      <path class="seal-solid" d="M13 37q9-3 18-13 6 8 16 10-7 4-16 2-8 4-18 1z"/>
      <path d="M17 39v19h17M33 37v7m-11 9V42h7v11zm-6 11q7-3 15-2m4 3q8-3 16-1m5-3 10-2"/>
      <circle class="seal-paper" cx="49" cy="47" r="14"/>
      <circle class="seal-fine" cx="49" cy="47" r="10"/>
      <path d="M49 30v11m0 12v11M32 47h11m12 0h11M37 35l8 8m8 8 8 8m-24 0 8-8m8-8 8-8"/>
      <circle class="seal-solid" cx="49" cy="47" r="4"/>
    `,
    // Timber gate tower with layered eaves and a masonry arch.
    city: `
      <path class="seal-solid" d="M21 31q11-2 19-12 8 10 19 12-9 4-19 0-10 4-19 0zm-4 13q11-2 14-8h18q3 6 14 8-9 4-23 1-14 3-23-1z"/>
      <path class="seal-fine" d="M29 30l8-7m14 7-8-7m-10 17 3-3m8 3-2-3m-13-3v3m22-3v3"/>
      <path d="M15 63V49h6v4h8v-4h7v4m8 0v-4h7v4h8v-4h6v14H15zm18 0v-5a7 7 0 0 1 14 0v5"/>
      <path class="seal-fine" d="M16 58h12m23 0h13m-43 1v3m37-3v3M14 66h52m-37 3h22"/>
    `,
  };
  function icon(name) {
    return `<svg class="achievement-medal" viewBox="0 0 80 88" aria-hidden="true" focusable="false">
      <path class="seal-paper" d="M10 11q15-4 32-3l27 2 4 12-1 29 1 22-16 5-30-2-17 1-3-18V30z"/>
      <path class="seal-border" d="M10 15 14 11l17-1m5-1 18 1 14 2 3 9M71 25l-1 14 1 13-1 9m0 4v7l-13 4-12-1m-4 0-17-1-12 1-2-11m0-4-1-15V29l2-10"/>
      <path class="seal-grain" d="m15 14 5 1 8-2m29 1 9 1 2 7m0 35-1 13-5 1m-42 1-6 1-2-8m0-29v9m48 26h-3"/>
      <g>${motifs[name] || motifs.market}</g>
    </svg>`;
  }
  function createNotice({root, onReveal}) {
    const notice = document.createElement('aside');
    notice.className = 'achievement-notice';
    notice.hidden = true;
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    notice.setAttribute('aria-atomic', 'true');
    root.append(notice);
    const queue = [];
    const queued = new Set();
    let active = false;
    let current = null;
    let animation = null;
    function finish() {
      if (animation) { animation.onfinish = null; animation.cancel(); }
      animation = null;
      current = null;
      notice.hidden = true;
      pump();
    }
    function pump() {
      if (!active || document.hidden) {
        animation?.pause();
        notice.hidden = true;
        return;
      }
      if (current) { notice.hidden = false; animation?.play(); return; }
      current = queue.shift();
      if (!current) return;
      notice.innerHTML = `<div class="achievement-notice-medal">${icon(current.icon)}</div><div class="achievement-notice-copy"><small>成就达成</small><strong>${current.name}</strong><span><span class="numeric">${current.amount.toLocaleString('zh-CN')}</span> 钱／分钟</span></div><button type="button" class="achievement-dismiss" data-sfx="close" aria-label="关闭成就">×</button>`;
      notice.hidden = false;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      animation = notice.animate([
        {opacity:0,transform:reduced ? 'translateX(-50%)' : 'translate(-50%, -12px) scale(.96)'},
        {opacity:1,transform:'translate(-50%, 0) scale(1)',offset:.1},
        {opacity:1,transform:'translate(-50%, 0) scale(1)',offset:.85},
        {opacity:0,transform:reduced ? 'translateX(-50%)' : 'translate(-50%, -6px)'},
      ], {duration:3200,easing:'ease-out',fill:'both'});
      animation.onfinish = finish;
      onReveal?.();
    }
    notice.addEventListener('click', event => { if (event.target.closest('.achievement-dismiss')) finish(); });
    document.addEventListener('visibilitychange', pump);
    return {
      enqueue(milestone) {
        if (queued.has(milestone.amount)) return;
        queued.add(milestone.amount);
        queue.push(milestone);
        if (!current) pump();
      },
      setActive(value) { active = value; pump(); },
      clear() {
        queue.length = 0;
        queued.clear();
        if (animation) { animation.onfinish = null; animation.cancel(); }
        animation = null;
        current = null;
        notice.hidden = true;
      },
    };
  }
  window.SongTownAchievements = Object.freeze({milestones, icon, createNotice});
})();
