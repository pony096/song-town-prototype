(() => {
  function pendulum(phase, length, maxAngle) {
    const angle = Math.sin(phase) * maxAngle;
    return { angle, x: Math.sin(angle) * length, y: Math.cos(angle) * length };
  }

  window.SongTownMotion = Object.freeze({ pendulum });
})();
