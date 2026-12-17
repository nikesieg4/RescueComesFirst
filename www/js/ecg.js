// Laufende EKG-Kurve auf einem Canvas.
// getSignal() liefert {rhythm, hr, cpr} und wird regelmäßig abgefragt.
export function startEcg(canvas, getSignal) {
  const ctx = canvas.getContext('2d');
  let x = 0;
  let last = performance.now();
  let phase = 0; // Position im aktuellen Herzzyklus (0..1)
  let rate = 1;
  let t = 0;
  let prevY = null;
  let raf = 0;
  const speed = 90; // Pixel pro Sekunde (CSS-Pixel)

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    x = 0;
    prevY = null;
  }

  // PQRST-Komplex, p in 0..1
  function beat(p) {
    const g = (c, w, a) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
    return g(0.12, 0.025, 0.12) + g(0.235, 0.008, -0.12) + g(0.26, 0.01, 1) + g(0.285, 0.01, -0.25) + g(0.5, 0.05, 0.25);
  }

  function sample(sig, dt) {
    t += dt;
    let v = 0;
    switch (sig.rhythm) {
      case 'vf':
        v = 0.35 * Math.sin(t * 2 * Math.PI * 4.7) + 0.25 * Math.sin(t * 2 * Math.PI * 6.3 + 1) + 0.15 * Math.sin(t * 2 * Math.PI * 2.9 + 2);
        break;
      case 'asystole':
        v = 0.015 * Math.sin(t * 7);
        break;
      default: {
        const hr = sig.hr || 70;
        phase += (dt * hr * rate) / 60;
        if (phase > 1) {
          phase -= 1;
          // Vorhofflimmern: unregelmäßige Abstände
          rate = sig.rhythm === 'afib' ? 0.7 + Math.random() * 0.6 : 1;
        }
        v = beat(phase);
      }
    }
    if (sig.cpr) v += 0.55 * Math.sin(t * 2 * Math.PI * 1.9);
    return v + (Math.random() - 0.5) * 0.02;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const sig = getSignal();
    const px = speed * dt;
    const steps = Math.max(1, Math.round(px));
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3BE37A';
    for (let i = 0; i < steps; i++) {
      const y = h * 0.6 - sample(sig, dt / steps) * h * 0.45;
      // Vorauslaufende Lücke löschen
      ctx.clearRect(x + 1, 0, 14, h);
      if (prevY !== null) {
        ctx.beginPath();
        ctx.moveTo(x, prevY);
        ctx.lineTo(x + px / steps, y);
        ctx.stroke();
      }
      prevY = y;
      x += px / steps;
      if (x > w) {
        x = 0;
        prevY = null;
      }
    }
    raf = requestAnimationFrame(frame);
  }

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}
