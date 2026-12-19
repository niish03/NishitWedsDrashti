interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  kind: 'petal' | 'dust';
  color: string;
  phase: number;
}

const PETAL_COLORS = ['#E09F3E', '#F2B33D', '#D9481C', '#F6C35B', '#C0392B'];

export function petalCanvas(canvas: HTMLCanvasElement, opts: { desktop?: number; mobile?: number; dust?: number } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  let w = 0;
  let h = 0;
  let particles: Particle[] = [];
  let running = false;
  let raf = 0;

  const make = (kind: Particle['kind'], anywhere: boolean): Particle => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -20,
    r: kind === 'petal' ? 4 + Math.random() * 5 : 0.8 + Math.random() * 1.6,
    vx: (Math.random() - 0.5) * 0.4,
    vy: kind === 'petal' ? 0.5 + Math.random() * 0.9 : 0.12 + Math.random() * 0.3,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.04,
    kind,
    color: kind === 'petal' ? PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0] : '#F6E6B4',
    phase: Math.random() * Math.PI * 2,
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const desktop = window.innerWidth >= 768;
    const petals = desktop ? (opts.desktop ?? 40) : (opts.mobile ?? 18);
    const dust = Math.round((opts.dust ?? 0.6) * petals);
    particles = [
      ...Array.from({ length: petals }, () => make('petal', true)),
      ...Array.from({ length: dust }, () => make('dust', true)),
    ];
  };

  const tick = (t: number) => {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t / 1400 + p.phase) * 0.35;
      p.rot += p.vr;
      if (p.y > h + 20 || p.x < -30 || p.x > w + 30) Object.assign(p, make(p.kind, false));
      if (p.kind === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t / 600 + p.phase)));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 1.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t / 900 + p.phase));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  resize();
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(resize, 200);
  });
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
