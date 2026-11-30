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
    market: `<path class="badge-paper" d="M20 37h40v23H20z"/><path class="badge-red" d="M18 35l7-15h30l7 15z"/><path class="badge-paper" d="M29 21l-3 14m14-14v14m11-14 3 14"/><path class="badge-gold" d="M18 35h44v6H18zM24 49h32v7H24z"/><path class="badge-dark" d="M27 56v5m26-5v5"/>`,
    street: `<path class="badge-green" d="M15 34l12-12 13 12zM42 30l11-12 12 12z"/><path class="badge-paper" d="M19 34h17v22H19zM46 30h15v26H46z"/><path class="badge-dark" d="M26 44h5v12h-5zM51 39h5v7h-5z"/><path class="badge-gold" d="M36 51h10l8 13H27z"/><path d="M37 57h11m-14 5h17"/>`,
    merchant: `<path class="badge-dark" d="M14 48h52l-9 13H25z"/><path class="badge-gold" d="M27 33h12v15H27zM42 37h13v11H42z"/><path class="badge-paper" d="M40 14v24h-3V14zm3 3 17 16H43z"/><path class="badge-green" d="M15 65q6-5 12 0t12 0 12 0 12 0"/><path d="M31 34v13m15-9v10"/>`,
    craft: `<path class="badge-gold" d="M23 58l27-33 6 5-27 33z"/><path class="badge-paper" d="M43 19l7-7 16 14-7 8z"/><path class="badge-green" d="M22 24l34 32-5 6-35-32z"/><path class="badge-dark" d="M17 21l8-4 6 6-4 8z"/><path class="badge-paper" d="M50 58l6-6 7 12z"/>`,
    treasure: `<path class="badge-green" d="M18 39h44v23H18z"/><path class="badge-gold" d="M18 39l4-11h36l4 11zM20 48h40v5H20z"/><path class="badge-paper" d="M37 44h7v13h-7z"/><circle class="badge-gold" cx="31" cy="24" r="7"/><circle class="badge-gold" cx="46" cy="20" r="8"/><path class="badge-dark" d="M29 22h4v4h-4zm15-4h4v4h-4z"/>`,
    workshops: `<path class="badge-red" d="M14 36l13-11 13 11zm28-4 12-10 12 10z"/><path class="badge-paper" d="M19 36h17v23H19zM46 32h15v27H46z"/><circle class="badge-green" cx="40" cy="48" r="14"/><circle class="badge-paper" cx="40" cy="48" r="5"/><path d="M40 34v9m0 10v9M26 48h9m10 0h9M30 38l7 7m6 6 7 7M30 58l7-7m6-6 7-7"/>`,
    city: `<path class="badge-green" d="M23 28l17-10 17 10zm-5 14 22-11 22 11z"/><path class="badge-paper" d="M28 28h24v10H28zM24 42h32v16H24z"/><path class="badge-gold" d="M13 58h54v7H13zM37 11h6v8h-6z"/><path class="badge-dark" d="M36 48h8v17h-8zM29 45h3v6h-3zm19 0h3v6h-3z"/><path d="M12 49v9m56-9v9M19 65v3m42-3v3"/>`,
  };
  function icon(name) {
    return `<svg class="achievement-medal" viewBox="0 0 80 88" aria-hidden="true"><path class="badge-ribbon" d="M20 58l-5 26 15-8 10 6V62zm40 0 5 26-15-8-10 6V62z"/><path class="badge-gold badge-frame" d="M40 3l23 10 12 25-9 25-26 12-26-12L5 38l12-25z"/><path class="badge-paper" d="M40 10l19 8 9 21-8 19-20 10-20-10-8-19 10-21z"/><g class="badge-motif">${motifs[name] || motifs.market}</g></svg>`;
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
      notice.innerHTML = `<div class="achievement-notice-medal">${icon(current.icon)}</div><div class="achievement-notice-copy"><small>成就达成</small><strong>${current.name}</strong><span>${current.amount.toLocaleString('zh-CN')} 钱／分钟</span></div><button type="button" class="achievement-dismiss" data-sfx="close" aria-label="关闭成就">×</button>`;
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
