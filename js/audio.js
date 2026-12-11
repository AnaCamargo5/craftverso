window.VoxelAudio = (function () {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(f, d, type, v) {
    const a = ensure();
    if (!a) return;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, a.currentTime);
    g.gain.setValueAtTime(v, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + d);
    o.connect(g);
    g.connect(a.destination);
    o.start();
    o.stop(a.currentTime + d);
  }
  return {
    breakBlock() { tone(165, 0.08, "square", 0.07); },
    placeBlock() { tone(250, 0.07, "triangle", 0.08); },
    jump() { tone(220, 0.08, "sine", 0.04); },
    hit() { tone(120, 0.12, "sawtooth", 0.09); },
    eat() { tone(360, 0.07, "triangle", 0.06); setTimeout(() => tone(420, 0.07, "triangle", 0.06), 70); },
    chest() { tone(310, 0.1, "sine", 0.08); setTimeout(() => tone(440, 0.12, "sine", 0.08), 80); }
  };
})();
