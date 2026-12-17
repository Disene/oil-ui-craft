(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('stage'), dots = $('dots'), shader = $('shader'), toggle = $('motionToggle');
  const ctx = dots.getContext('2d');
  let paused = false, visible = true, frame = 0, last = 0, time = 0;
  let gl = null, program = null, uniforms = null;
  let amplitude = 0, radius = 0, points = [], pixelRatio = 1;

  // The three layers share a centreline and a single clock. Normalized screen y grows downwards.
  const midline = x => .5 + amplitude * Math.cos(8 * x + .15);
  const threads = Array.from({ length: 27 }, (_, i) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const pulse = i % 4 === 1;
    line.setAttribute('opacity', pulse ? .98 : .12 + .28 * (1 - Math.abs(i - 13) / 13));
    line.setAttribute('stroke-width', pulse ? 1.8 : .85);
    if (pulse) {
      line.setAttribute('pathLength', 1000);
      line.setAttribute('stroke-dasharray', '46 6 3 945');
      line.setAttribute('stroke-linecap', 'round');
    }
    $('threads').append(line);
    return { line, pulse };
  });

  function trace() {
    threads.forEach(({ line }, i) => {
      const k = (i - 13) / 13;
      let d = '';
      for (let step = 0; step <= 120; step++) {
        const x = step / 120;
        const y = midline(x) + k * .235 * Math.sin(7 * x + .8 + .6 * k);
        d += (step ? 'L' : 'M') + step * 10 + ' ' + (440 * y).toFixed(2);
      }
      line.setAttribute('d', d);
    });
  }

  function fallback(reason) {
    gl = program = uniforms = null;
    shader.hidden = true;
    shader.dataset.renderer = 'css-fallback';
    $('field').textContent = 'CSS';
    $('shaderStatus').textContent = reason + ' · 静态 CSS 渐变';
  }

  function setupGL() {
    const parts = [];
    let buffer;
    try {
      gl = shader.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true });
      if (!gl) return fallback('WebGL 不可用');
      const compile = (type, source) => {
        const part = gl.createShader(type);
        parts.push(part);
        gl.shaderSource(part, source);
        gl.compileShader(part);
        if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error('Compile failed');
        return part;
      };
      const vs = compile(gl.VERTEX_SHADER, `
        attribute vec2 position;
        varying vec2 uv;
        void main() {
          uv = vec2(position.x, -position.y) * .5 + .5;
          gl_Position = vec4(position, 0., 1.);
        }`);
      const fs = compile(gl.FRAGMENT_SHADER, `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif
        varying vec2 uv;
        uniform float t, arc;
        void main() {
          float x = uv.x;
          float y = uv.y - .5 - arc * cos(8. * x + .15);
          float fold = sin(7. * x + .8);
          float drift = .07 * sin(t * .42 - x * 6.);
          vec3 ink = vec3(.035, .059, .098);
          vec3 aqua = vec3(.04, .83, .86);
          vec3 iris = vec3(.63, .37, 1.);
          vec3 tone = mix(aqua, iris, smoothstep(.18, .84, x + drift));
          vec3 color = ink + tone * .17 * exp(-9. * abs(y + drift));
          for (int i = 0; i < 5; i++) {
            float k = float(i) - 2.;
            float center = y + k * .073 * fold + drift + .028 * sin(9. * x + k * 2. + t * .28);
            float d = abs(center);
            float glow = .6 + .4 * cos(11. * x - t * .7 + k * .9);
            float light = .45 * exp(-abs(center - .026) * 15.) + .76 * exp(-d * 104.);
            light *= .86 + .14 * cos(center * 370. + k);
            color += mix(tone, tone.bgr, .16 * (k + 2.)) * glow * light * .66;
          }
          gl_FragColor = vec4(color, 1.);
        }`);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Link failed');
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
      const attr = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
      uniforms = { time: gl.getUniformLocation(program, 't'), arc: gl.getUniformLocation(program, 'arc') };
      shader.hidden = false;
      shader.dataset.renderer = 'webgl';
      $('field').textContent = 'WebGL';
      $('shaderStatus').textContent = 'WebGL 已启用';
    } catch {
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      parts.forEach(part => gl.deleteShader(part));
      return fallback('着色器初始化失败');
    }
    parts.forEach(part => gl.deleteShader(part));
  }

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    pixelRatio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1500000 / Math.max(width * height, 1)));
    for (const canvas of [dots, shader]) {
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
    }
    // Stable seed prevents noise from jumping on resize or restoration.
    let seed = 346;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    points = Array.from({ length: Math.min(1250, Math.ceil(width * height / 450)) }, () => ({
      x: rand(), dy: (rand() - .5) * rand() * .94, phase: rand() * 6.28, r: rand() ** 4
    }));
    draw();
  }

  function draw() {
    if (!visible || document.hidden) return;
    if (gl) {
      gl.viewport(0, 0, shader.width, shader.height);
      gl.uniform1f(uniforms.time, time);
      gl.uniform1f(uniforms.arc, amplitude);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    threads.forEach(({ line, pulse }, i) => {
      if (pulse) line.setAttribute('stroke-dashoffset', -(i * 213 + time * (42 + i)) % 1000);
    });
    if (!ctx) return;
    ctx.clearRect(0, 0, dots.width, dots.height);
    ctx.fillStyle = '#dffaff';
    if (!radius) return;
    for (const p of points) {
      const x = (p.x + time * (.008 + p.r * .01)) % 1;
      const y = midline(x) + p.dy + .034 * Math.cos(x * 9 + time * .33 + p.phase);
      ctx.globalAlpha = (.62 + .34 * Math.sin(p.phase + time)) * Math.min(1, x * 20, (1 - x) * 20);
      ctx.beginPath();
      ctx.arc(x * dots.width, y * dots.height, (.55 + p.r * 1.5) * pixelRatio * radius, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  function tick(now) {
    time += last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const running = !paused && !reduce.matches && !document.hidden && visible;
    document.body.dataset.running = String(running);
    document.body.dataset.paused = String(!running);
    toggle.disabled = reduce.matches;
    toggle.textContent = reduce.matches ? '已静止' : paused ? '继续动效' : '暂停动效';
    $('motionStatus').textContent = reduce.matches ? '系统已减少动态效果' : paused ? '已暂停' : '播放中';
    draw();
    if (running) frame = requestAnimationFrame(tick);
  }
  function parameters() {
    for (const input of document.querySelectorAll('input')) {
      const value = input.value + (input.id === 'hue' ? '°' : '%');
      input.style.setProperty('--fill', input.value / (input.max || 100) * 100 + '%');
      input.parentElement.querySelector('output').value = value;
      input.setAttribute('aria-valuetext', value);
    }
    const next = $('arc').value * .00235;
    if (amplitude !== next || !threads[0].line.hasAttribute('d')) {
      amplitude = next;
      trace();
    }
    radius = $('size').value / 52;
    const hue = $('hue').valueAsNumber;
    stage.style.setProperty('--palette', hue ? 'hue-rotate(' + hue + 'deg)' : 'none');
    stage.setAttribute('aria-label', '星点与光带交叠，色相偏移 ' + hue + ' 度');
    draw();
  }

  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  document.forms[0].addEventListener('input', parameters);
  document.forms[0].addEventListener('reset', () => queueMicrotask(parameters));
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
  window.addEventListener('pageshow', sync);
  shader.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback('WebGL 上下文丢失');
  });
  shader.addEventListener('webglcontextrestored', () => { setupGL(); sync(); });
  if (window.IntersectionObserver) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  new ResizeObserver(resize).observe(stage);
  if (!ctx) {
    $('size').disabled = true;
    $('size').parentElement.querySelector('small').textContent = 'Canvas 不可用';
  }
  setupGL();
  parameters();
  resize();
  sync();
})();
