// A fan of paper sheets along an open curve. Each link bends the stack once.
// The illustration is decorative. All navigation works without JavaScript.
(() => {
  const canvas = document.querySelector('#sculpture');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { PI, sin, cos } = Math;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('nav');
  let value = 0, frame = 0;

  function draw(amount) {
    const unit = canvas.width;
    ctx.clearRect(0, 0, unit, unit);
    ctx.save();
    ctx.translate(unit * .54, unit * .50);
    ctx.scale(unit * .264, unit * .264);
    ctx.rotate(-.21 + .10 * amount);
    const pitch = .42 + .10 * amount;
    const yaw = -.25;
    const leaves = [];
    for (let i = 0; i <= 144; i++) {
      const t = i / 144;
      const a = PI * (.23 + t * 1.54);
      const twist = -.45 + 3.8 * t + .54 * sin(t * 2 * PI + amount) + .72 * amount;
      function project(u, v) {
        const r = 1.03 + .44 * u * cos(twist) - .49 * v * sin(twist);
        const z = .44 * u * sin(twist) + .49 * v * cos(twist) + .28 * cos(2 * a + amount);
        const x = r * cos(a), y = r * sin(a);
        const yy = y * cos(pitch) - z * sin(pitch);
        const zz = y * sin(pitch) + z * cos(pitch);
        return [x * cos(yaw) - zz * sin(yaw), yy, x * sin(yaw) + zz * cos(yaw)];
      }
      leaves.push({ t, a, center:project(0,0), points:[project(-1,-1),project(1,-1),project(1,1),project(-1,1)] });
    }
    // Sort by the direction of the radial cut, independent of sheet twist.
    const depth = leaf => sin(pitch) * sin(leaf.a) * cos(yaw) + cos(leaf.a) * sin(yaw);
    leaves.sort((p,q) => depth(p) - depth(q));
    for (const { t, a, center, points } of leaves) {
      const [x,y,z] = center;
      const light = 43 + 12 * sin(a - .2) + z * 11;
      const fill = ctx.createLinearGradient(x - .4,y - .48,x + .48,y + .48);
      fill.addColorStop(0, 'hsl(214 100% ' + (light+22) + '%)');
      fill.addColorStop(.5, 'hsl(223 95% ' + light + '%)');
      fill.addColorStop(1, 'hsl(237 92% ' + (light-15) + '%)');
      ctx.beginPath();
      for (let j = 0; j < 4; j++) {
        const [x0, y0] = points[(j+3)%4], [x1, y1] = points[j], [x2, y2] = points[(j+1)%4];
        if (j === 0) ctx.moveTo((x0+x1)/2, (y0+y1)/2);
        // Round the corners in the sheet plane, even for an edge-on projection.
        ctx.lineTo(.93*x1+.07*x0, .93*y1+.07*y0);
        ctx.quadraticCurveTo(x1, y1, .93*x1+.07*x2, .93*y1+.07*y2);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'hsla(202,100%,89%,' + (.58 + .19 * sin(t*PI)) + ')';
      ctx.lineWidth = .005;
      ctx.stroke();
    }
    ctx.restore();
  }

  function resize() {
    const size = Math.min(1700, Math.ceil(canvas.clientWidth * Math.max(2,devicePixelRatio)));
    if (size && canvas.width !== size) canvas.width = canvas.height = size;
    draw(value);
  }
  function bend(next) {
    cancelAnimationFrame(frame);
    if (reduce.matches || !canvas.clientWidth) return;
    const origin = value, start = performance.now();
    function step(now) {
      const f = Math.min(1, Math.max(0, (now - start)/440));
      value = next + (origin - next) * (1 - f) ** 3;
      draw(value);
      if (f < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  nav.querySelectorAll('a').forEach((link, i) => {
    const tilt = () => bend((i % 2 ? -1 : 1) * (.45 + i * .12));
    link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tilt(); });
    link.addEventListener('focus', tilt);
  });
  nav.addEventListener('pointerleave', () => bend(0));
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) bend(0); });
  reduce.addEventListener('change', () => { cancelAnimationFrame(frame); });
  new ResizeObserver(resize).observe(canvas);
  resize();
})();
