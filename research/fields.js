// Both fields use the same logical drawing area, including on narrow screens.
// A research page holds one field; the homepage preview holds both.
document.querySelectorAll('[data-field]').forEach(figure => {
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = figure.querySelector('[data-play]');
  const root = document.documentElement;
  const affinity = figure.dataset.field === 'affinities';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const width = 512, height = 320;
  const scale = Math.min(3, Math.ceil(window.devicePixelRatio || 1));
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  let playing = !reduced.matches;
  let visible = true;
  let timer, pixels, ink, accent, paper, wash;
  let point = [392, 112];
  let step = 0, orbit = 0, automatic = true;

  function colors() {
    const style = getComputedStyle(root);
    const color = name => style.getPropertyValue('--' + name).trim();
    ink = color('ink');
    accent = color('blue');
    paper = color('paper');
    wash = color('wash');
  }

  // Squared RGB difference over 3 × 3 patches, with the same bandwidth as Two Fields.
  function similarity(x, y, dx, dy) {
    let sum = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const a = 4 * ((y + j) * 64 + x + i);
        const b = a + 4 * (dy * 64 + dx);
        for (let c = 0; c < 3; c++) sum += (pixels[a+c] - pixels[b+c]) ** 2;
      }
    }
    return Math.exp(-sum / (27 * 24 ** 2));
  }

  function patches() {
    const x = clamp(Math.floor(point[0] / 8), 6, 57);
    const y = clamp(Math.floor(point[1] / 8), 5, 34);
    // Center crop: the visible rows are 17 through 56 of the 64 × 74 source.
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = ink;
    for (let j = 0; j < 40; j++) {
      for (let i = 0; i < 64; i++) {
        const pos = 4 * ((j + 17) * 64 + i);
        const luma = (.30 * pixels[pos] + .59 * pixels[pos+1] + .11 * pixels[pos+2]) / 255;
        const tone = root.dataset.theme === 'dark' ? luma : 1 - luma;
        ctx.globalAlpha = .045 + .57 * tone;
        ctx.fillRect(i * 8, j * 8, 8, 8);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = paper;
    ctx.fillRect((x-5)*8, (y-5)*8, 88, 88);
    ctx.fillStyle = accent;
    for (let j = -5; j <= 5; j++) {
      for (let i = -5; i <= 5; i++) {
        ctx.globalAlpha = similarity(x, y+17, i, j);
        ctx.fillRect((x+i)*8, (y+j)*8, 8, 8);
      }
    }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2;
    ctx.strokeStyle = ink;
    ctx.strokeRect((x-5)*8+1, (y-5)*8+1, 86, 86);
    ctx.strokeRect(x*8-1, y*8-1, 10, 10);
    ctx.strokeStyle = paper;
    ctx.strokeRect(x*8+1, y*8+1, 6, 6);
  }

  // Apply a scaled rotation to the displacement from the fixed point.
  function next(x, y) {
    const c = Math.cos(.52), s = Math.sin(.52);
    return [.86 * (c*x - s*y), .86 * (s*x + c*y)];
  }

  function spiral() {
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width/2, height/2);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = .17;
    for (let i = 0; i < 18; i++) {
      const theta = i * Math.PI / 9;
      let x = 320 * Math.cos(theta), y = 320 * Math.sin(theta);
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let j = 0; j < 30; j++) {
        [x, y] = next(x, y);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2;
    let x = point[0] - width/2, y = point[1] - height/2;
    const count = Math.min(34, step);
    for (let i = 0; i <= count; i++) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.7, 6 - .4*i), 0, 2*Math.PI);
      ctx.fill();
      if (i === count) break;
      ctx.beginPath();
      ctx.moveTo(x, y);
      [x, y] = next(x, y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, 2*Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    if (affinity) patches();
    else spiral();
  }

  function tick() {
    if (affinity) {
      orbit += .028;
      point = [256 + 135 * Math.cos(orbit), 154 + 76 * Math.sin(1.31 * orbit)];
    } else if (++step > 58) {
      orbit += 2.4;
      point = [256 + 150 * Math.cos(orbit), 160 + 113 * Math.sin(orbit)];
      step = 0;
    }
    draw();
  }

  function schedule() {
    clearInterval(timer);
    button.textContent = playing ? 'Pause' : 'Play';
    if (playing && visible && !document.hidden && (!affinity || automatic)) {
      timer = setInterval(tick, affinity ? 140 : 105);
    }
  }

  function select(x, y) {
    point = [clamp(x, affinity ? 48 : 6, affinity ? 463 : 506),
             clamp(y, affinity ? 40 : 6, affinity ? 279 : 314)];
    automatic = false;
    step = playing ? 0 : 34;
    draw();
    schedule();
  }

  function pointer(event) {
    if (affinity && event.pointerType !== 'mouse') playing = false;
    const rect = canvas.getBoundingClientRect();
    select((event.clientX - rect.left) * width / rect.width,
           (event.clientY - rect.top) * height / rect.height);
  }

  function init() {
    figure.hidden = false;
    colors();
    if (!playing) step = 34;
    draw();
    schedule();
    canvas.addEventListener('pointerdown', pointer);
    canvas.addEventListener('pointermove', event => {
      if (affinity && event.pointerType === 'mouse') pointer(event);
    });
    canvas.addEventListener('pointerleave', event => {
      if (affinity && event.pointerType === 'mouse') {
        automatic = true;
        schedule();
      }
    });
    canvas.addEventListener('keydown', event => {
      const direction = {ArrowRight: [1,0], ArrowLeft: [-1,0], ArrowUp: [0,-1], ArrowDown: [0,1]}[event.key];
      if (!direction) return;
      event.preventDefault();
      if (affinity) playing = false;
      const size = affinity ? 8 : 16;
      select(point[0] + direction[0]*size, point[1] + direction[1]*size);
    });
    button.addEventListener('click', () => {
      playing = !playing;
      automatic = true;
      if (playing && step >= 34) step = 0;
      draw();
      schedule();
    });
    reduced.addEventListener('change', () => {
      playing = !reduced.matches;
      step = playing ? 0 : 34;
      draw();
      schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      }).observe(canvas);
    }
    new MutationObserver(() => {
      colors();
      draw();
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  if (!affinity) {
    init();
    return;
  }

  const photo = new Image();
  photo.onload = () => {
    const source = document.createElement('canvas');
    source.width = 64;
    source.height = 74;
    const buffer = source.getContext('2d');
    buffer.drawImage(photo, 0, 0, 64, 74);
    pixels = buffer.getImageData(0, 0, 64, 74).data;
    init();
  };
  // A data URL also permits pixel reads in a local file:// preview.
  photo.src = window.fieldPhoto;
});
