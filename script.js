document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const spot = document.querySelector('.spotlight');
window.addEventListener('pointermove', e => {
  spot.style.setProperty('--x', e.clientX + 'px');
  spot.style.setProperty('--y', e.clientY + 'px');
});

const links = document.querySelectorAll('.menu a');
const sections = [...document.querySelectorAll('main section')];
let menuLockUntil = 0;

function setActive(id) {
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
}

function updateActive() {
  if (Date.now() < menuLockUntil || !sections.length) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const remaining = max - window.scrollY;
  const line = window.innerHeight * 0.3 + Math.max(0, window.innerHeight * 0.7 - remaining);
  let current = sections[0];
  sections.forEach(s => { if (s.getBoundingClientRect().top <= line) current = s; });
  setActive(current.id);
}

links.forEach(a => a.addEventListener('click', () => {
  setActive(a.getAttribute('href').slice(1));
  menuLockUntil = Date.now() + 900;
}));

window.addEventListener('scroll', updateActive, { passive: true });
window.addEventListener('resize', updateActive);
updateActive();

const revealTargets = document.querySelectorAll(
  '.about p, .card > *, .skill-groups > div'
);

revealTargets.forEach(el => {
  el.classList.add('reveal');

  const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  el.style.transitionDelay = (siblings.indexOf(el) * 90) + 'ms';
});

if (reduceMotion) {
  revealTargets.forEach(el => el.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  revealTargets.forEach(el => revealObserver.observe(el));
}

const toTop = document.querySelector('.to-top');

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  toTop.classList.toggle('show', window.scrollY > 600);

}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

const gradientStops = [
  [[10, 14, 40], [4, 5, 12]],
  [[30, 16, 70], [8, 7, 22]],
  [[78, 22, 52], [18, 8, 20]],
  [[40, 50, 112], [10, 14, 34]],
  [[26, 92, 150], [8, 32, 62]],
];

const bgEl = document.querySelector('.bg-gradient');
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function updateGradient() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;

  const pos = progress * (gradientStops.length - 1);
  const i = Math.min(Math.floor(pos), gradientStops.length - 2);
  const t = pos - i;

  const g1 = mix(gradientStops[i][0], gradientStops[i + 1][0], t);
  const g2 = mix(gradientStops[i][1], gradientStops[i + 1][1], t);
  bgEl.style.setProperty('--g1', g1.join(' '));
  bgEl.style.setProperty('--g2', g2.join(' '));
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => { updateGradient(); ticking = false; });
    ticking = true;
  }
}, { passive: true });
window.addEventListener('resize', updateGradient);
updateGradient();

const scrollProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
};

{
  const space = document.querySelector('.space');
  const canvas = space.querySelector('.stars');
  const ctx = canvas.getContext('2d');
  let stars = [];

  function makeStars() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(window.innerWidth * window.innerHeight / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() < 0.85 ? 0.6 + Math.random() * 0.6 : 1.3 + Math.random() * 0.7,
      speed: 0.5 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.15,
    }));
  }

  function drawStars(t) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stars.forEach(s => {
      const a = reduceMotion ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t / 1000 * s.speed + s.phase));
      ctx.fillStyle = s.warm ? `rgba(255, 214, 170, ${a})` : `rgba(220, 230, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const rocks = ['@', 'o', '0', '*', '@', 'o'];
  const belt = space.querySelector('.asteroids');
  belt.innerHTML = rocks.map((ch, i) => {
    const top = 6 + Math.random() * 38;
    const size = 10 + Math.random() * 12;
    const dur = 45 + Math.random() * 50;
    const delay = -Math.random() * dur;
    return `<span class="asteroid" style="top:${top}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s">${ch}</span>`;
  }).join('');
  if (reduceMotion) belt.style.display = 'none';

  function updateSpace() {
    const p = scrollProgress();
    space.style.opacity = Math.max(0, 1 - p / 0.5);
    space.style.transform = `translateY(${-p * 260}px)`;
  }

  makeStars(); updateSpace(); drawStars(0);
  window.addEventListener('resize', () => { makeStars(); updateSpace(); drawStars(performance.now()); });
  window.addEventListener('scroll', updateSpace, { passive: true });

  if (!reduceMotion) {
    let last = 0;
    const loop = t => {

      if (t - last > 66 && !document.hidden && space.style.opacity !== '0') { drawStars(t); last = t; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

{
  const rocketEl = document.querySelector('.rocket');
  const padEl = document.querySelector('.pad');

  const ROCKET = [
    '         *         ',
    ' ____   _|_   ____ ',
    '|####|=|(o)|=|####|',
    '|####| |   | |####|',
    '|####|=|___|=|####|',
    '        /_\\        ',
  ];
  const PAD = [
    '      _[==H==]_      ',
    '=====================',
  ];

  const W = 21;
  const H = ROCKET.length + 6;
  const OX = 1;
  const NOZZLE_ROW = ROCKET.length - 1;
  const CX = OX + 9;

  const pickR = arr => arr[Math.floor(Math.random() * arr.length)];
  const esc = ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[ch] || ch);

  let blink = 0;
  function rocketClass(ch, row, col) {
    if (ch === ' ') return '';
    if (row === 0) return blink < 6 ? 'bl' : 'bo';
    if (row === NOZZLE_ROW) return 'sn';
    if (col <= 5 || col >= 13) return ch === '#' ? 'pn' : 'pf';
    if (ch === '=' || (row === 1 && ch === '|')) return 'cn';
    if (row === 2 && '(o)'.includes(ch)) return 'sw';
    return 'sb';
  }

  padEl.innerHTML = PAD.map((line, r) =>
    [...line].map(ch => (r === 0 && ch === 'H') ? `<span class="lt">H</span>` : esc(ch)).join('')
  ).join('\n');

  let sparks = [];

  const ramp = (x, a, b) => Math.min(Math.max((x - a) / (b - a), 0), 1);
  const heatAt = p => ramp(p, 0.30, 0.45) * (1 - ramp(p, 0.70, 0.82));
  const burnAt = p => ramp(p, 0.80, 0.84) * (1 - ramp(p, 0.985, 0.995));

  function frame() {
    const p = scrollProgress();
    const heat = heatAt(p), burn = burnAt(p);
    const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => ({ ch: ' ', c: '' })));
    const put = (x, y, ch, c, force) => {
      if (y < 0 || y >= H || x < 0 || x >= W) return;
      if (!force && grid[y][x].ch !== ' ') return;
      grid[y][x] = { ch, c };
    };

    blink = (blink + 1) % 12;
    ROCKET.forEach((line, r) => [...line].forEach((ch, i) => {
      if (ch !== ' ') put(OX + i, r, ch, rocketClass(ch, r, i), true);
    }));

    if (p < 0.3 && Math.random() < 0.35) put(CX, NOZZLE_ROW + 1, '.', 'sm');

    if (heat > 0.05) {
      const half = Math.round(1 + heat * 3);
      for (let dx = -half; dx <= half; dx++) {
        const edge = Math.abs(dx) === half;
        put(CX + dx, NOZZLE_ROW + 1, edge ? (dx < 0 ? '(' : ')') : pickR(['~', '=', '~', '*']), edge ? 'f3' : pickR(['f2', 'f3', 'f1']));
      }
      if (heat > 0.5) for (let dx = -1; dx <= 1; dx++) put(CX + dx, NOZZLE_ROW + 2, pickR(['~', '.', '*']), 'f3');
      for (let i = 0; i < Math.round(heat * 3); i++) {
        sparks.push({
          x: pickR([0, 1, 19, 20, CX - 3, CX + 3, CX - 5, CX + 5]),
          y: NOZZLE_ROW + 1 + Math.random() * 2,
          vy: -(0.7 + Math.random() * 0.9),
          ch: pickR(["'", '`', '.', ':', '|']),
          c: pickR(['sp', 'f2', 'f3']),
        });
      }
    }

    if (burn > 0.05) {
      const len = 2 + Math.round(burn * 2 * Math.random() + burn);
      for (let k = 0; k < len; k++) {
        const half = k === 0 ? 1 : (k < 3 ? 1 : 0);
        for (let dx = -half; dx <= half; dx++) {
          const core = dx === 0;
          put(CX + dx, NOZZLE_ROW + 1 + k,
            k === 0 ? pickR(['V', 'W', 'V']) : core ? pickR(['|', '!', ':']) : pickR(["'", '.', ':']),
            core ? (k < 2 ? 'f1' : 'f2') : pickR(['f2', 'f3']));
        }
      }
      if (p > 0.93) {
        for (let i = 0; i < 2; i++) {
          sparks.push({ x: CX + pickR([-2, 2]), y: H - 2, vy: -0.15, vx: pickR([-0.8, 0.8]), ch: pickR(['.', ',', '~']), c: 'sm', life: 6 });
        }
      }
    }

    sparks.forEach(s => { s.y += s.vy; if (s.vx) s.x += s.vx; if (s.life) s.life--; });
    sparks = sparks.filter(s => s.y > -1 && s.x >= 0 && s.x < W && (s.life === undefined || s.life > 0));
    sparks.forEach(s => put(Math.round(s.x), Math.round(s.y), s.ch, s.c));

    rocketEl.innerHTML = grid.map(row => {
      let out = '', run = '', cls = null;
      const flush = () => { if (run) out += cls ? `<span class="${cls}">${run}</span>` : run; run = ''; };
      row.forEach(cell => { if (cell.c !== cls) { flush(); cls = cell.c; } run += esc(cell.ch); });
      flush();
      return out;
    }).join('\n');
  }

  function place() {
    const p = scrollProgress();
    const lineH = parseFloat(getComputedStyle(rocketEl).fontSize) * 1.15;
    const startY = 70;
    const endY = window.innerHeight - padEl.offsetHeight - 14 - (NOZZLE_ROW + 1) * lineH;
    const eased = 1 - Math.pow(1 - p, 1.4);
    rocketEl.style.transform = `translateY(${startY + eased * (endY - startY)}px)`;
    padEl.style.opacity = ramp(p, 0.72, 0.85);
  }

  let rTick = false;
  window.addEventListener('scroll', () => {
    if (!rTick) { requestAnimationFrame(() => { place(); rTick = false; }); rTick = true; }
  }, { passive: true });
  window.addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);

  frame(); place();
  if (!reduceMotion) setInterval(() => { if (!document.hidden) frame(); }, 90);
}

{
  const side = document.querySelector('.side');
  function fitSide() {
    side.classList.remove('flow');
    if (window.innerWidth > 900 && side.scrollHeight > side.clientHeight + 1) {
      side.classList.add('flow');
    }
  }
  fitSide();
  window.addEventListener('resize', fitSide);
  if (document.fonts) document.fonts.ready.then(fitSide);
}
