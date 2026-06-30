/* ══════════════════════════════════════════════════════════════
   Nouran's 21st Birthday — script.js
   Mobile-first, performance-optimised, fully commented
   ══════════════════════════════════════════════════════════════ */
"use strict";

/* ────────────────────────────────────────────────────────────
   UTILITY — detect touch device once, apply class to body
   ─────────────────────────────────────────────────────────── */
const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
if (!IS_TOUCH) document.body.classList.add('no-touch');

/* Reduced-motion check — respect OS accessibility setting */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ────────────────────────────────────────────────────────────
   1. LOADING SCREEN
   ─────────────────────────────────────────────────────────── */
(function initLoading() {
  const screen  = document.getElementById('loadingScreen');
  const bar     = document.getElementById('loadBar');
  const canvas  = document.getElementById('loadCanvas');
  const ctx     = canvas.getContext('2d');

  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  /* Tiny floating hearts during loading */
  const hearts = [];
  for (let i = 0; i < (IS_TOUCH ? 12 : 20); i++) {
    hearts.push({
      x:     Math.random() * canvas.width,
      y:     canvas.height + Math.random() * 200,
      size:  Math.random() * 14 + 6,
      vy:    -(Math.random() * 0.8 + 0.3),
      alpha: Math.random() * 0.4 + 0.1,
      color: Math.random() > 0.5 ? '#ff6b9d' : '#f9d776',
    });
  }

  let loadRaf;
  function drawLoadHeart(ctx, x, y, s, a, c) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle   = c;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.28);
    ctx.bezierCurveTo(x, y + s * 0.08, x - s, y - s * 0.28, x - s, y - s * 0.48);
    ctx.bezierCurveTo(x - s, y - s, x, y - s * 0.78, x, y - s * 0.48);
    ctx.bezierCurveTo(x, y - s * 0.78, x + s, y - s, x + s, y - s * 0.48);
    ctx.bezierCurveTo(x + s, y - s * 0.28, x, y + s * 0.08, x, y + s * 0.28);
    ctx.fill();
    ctx.restore();
  }

  function animateLoad() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hearts.forEach(h => {
      drawLoadHeart(ctx, h.x, h.y, h.size, h.alpha, h.color);
      h.y += h.vy;
      if (h.y < -30) { h.y = canvas.height + 20; h.x = Math.random() * canvas.width; }
    });
    loadRaf = requestAnimationFrame(animateLoad);
  }
  if (!REDUCED) animateLoad();

  /* Fake progress bar over 2.2 s, then hide */
  let progress = 0;
  const tick   = 40;
  const step   = 100 / (2200 / tick);
  const timer  = setInterval(() => {
    progress = Math.min(progress + step + Math.random() * step * 0.5, 100);
    bar.style.width = progress + '%';
    if (progress >= 100) {
      clearInterval(timer);
      setTimeout(() => {
        cancelAnimationFrame(loadRaf);
        screen.classList.add('fade-out');
        /* Remove from DOM after transition */
        screen.addEventListener('transitionend', () => screen.remove(), { once: true });
      }, 300);
    }
  }, tick);
})();


/* ────────────────────────────────────────────────────────────
   2. FIREFLY PARTICLES (background canvas)
      Fewer particles on mobile for performance
   ─────────────────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');
  const COUNT  = IS_TOUCH ? 30 : 70;   // halved on mobile
  let   pts    = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function r(a, b) { return Math.random() * (b - a) + a; }
  const COLORS = ['#ff6b9d','#f9d776','#c39bd3','#ffb3d1'];

  for (let i = 0; i < COUNT; i++) {
    pts.push({
      x: r(0, window.innerWidth),
      y: r(0, window.innerHeight),
      r: r(1, 2.5),
      a: r(0.1, 0.7),
      vy: r(-0.35, -0.08),
      vx: r(-0.18, 0.18),
      phase: r(0, Math.PI * 2),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
  }

  let lastFrame = 0;
  function animate(ts) {
    /* Throttle to ~40fps on mobile to save battery */
    if (IS_TOUCH && ts - lastFrame < 25) { requestAnimationFrame(animate); return; }
    lastFrame = ts;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pts.forEach(p => {
      p.phase += 0.025;
      const alpha = p.a * (0.5 + 0.5 * Math.sin(p.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle   = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -8)               p.y = canvas.height + 8;
      if (p.x < -8)               p.x = canvas.width  + 8;
      if (p.x > canvas.width + 8) p.x = -8;
    });
    requestAnimationFrame(animate);
  }
  if (!REDUCED) requestAnimationFrame(animate);
})();


/* ────────────────────────────────────────────────────────────
   3. CURSOR TRAIL HEARTS  (desktop / non-touch only)
   ─────────────────────────────────────────────────────────── */
(function initCursorTrail() {
  if (IS_TOUCH) return;
  const canvas = document.getElementById('cursorCanvas');
  const ctx    = canvas.getContext('2d');
  let   trail  = [];

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('mousemove', e => {
    trail.push({
      x: e.clientX, y: e.clientY,
      size:  Math.random() * 14 + 6,
      alpha: 0.9,
      vx:    (Math.random() - 0.5) * 1.6,
      vy:    -(Math.random() * 1.8 + 0.6),
      color: Math.random() > 0.5 ? '#ff6b9d' : '#f9d776',
    });
    if (trail.length > 30) trail.shift();
  });

  function drawH(ctx, x, y, s, a, c) {
    ctx.save();
    ctx.globalAlpha = a; ctx.fillStyle = c;
    const k = s * 0.048;
    ctx.beginPath();
    ctx.moveTo(x, y + k * 4);
    ctx.bezierCurveTo(x, y + k*2, x-k*5, y-k*2, x-k*5, y-k*4);
    ctx.bezierCurveTo(x-k*5, y-k*8, x, y-k*7, x, y-k*4);
    ctx.bezierCurveTo(x, y-k*7, x+k*5, y-k*8, x+k*5, y-k*4);
    ctx.bezierCurveTo(x+k*5, y-k*2, x, y+k*2, x, y+k*4);
    ctx.fill(); ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    trail.forEach(t => {
      drawH(ctx, t.x, t.y, t.size, t.alpha, t.color);
      t.x += t.vx; t.y += t.vy; t.alpha -= 0.03; t.size *= 0.97;
    });
    trail = trail.filter(t => t.alpha > 0);
    requestAnimationFrame(animate);
  }
  animate();
})();


/* ────────────────────────────────────────────────────────────
   4. HERO CANVAS — floating hearts & stars
   ─────────────────────────────────────────────────────────── */
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');
  let   items  = [];

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const r  = (a, b) => Math.random() * (b - a) + a;
  const HC = IS_TOUCH ? 14 : 28;  // fewer on mobile
  const SC = IS_TOUCH ? 30 : 60;

  for (let i = 0; i < HC; i++) {
    items.push({ type:'heart', x:r(0,canvas.width), y:r(0,canvas.height),
      size:r(6,18), alpha:r(0.08,0.4), vy:r(-0.4,-0.1), vx:r(-0.15,0.15),
      wobble:r(0,Math.PI*2),
      color:['#ff6b9d','#ffb3d1','#f9d776'][Math.floor(r(0,3))] });
  }
  for (let i = 0; i < SC; i++) {
    items.push({ type:'star', x:r(0,canvas.width), y:r(0,canvas.height),
      radius:r(0.6,2), alpha:r(0.3,1), phase:r(0,Math.PI*2) });
  }

  function drawH(ctx, x, y, s, a, c) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.28);
    ctx.bezierCurveTo(x, y+s*0.08, x-s, y-s*0.28, x-s, y-s*0.48);
    ctx.bezierCurveTo(x-s, y-s, x, y-s*0.78, x, y-s*0.48);
    ctx.bezierCurveTo(x, y-s*0.78, x+s, y-s, x+s, y-s*0.48);
    ctx.bezierCurveTo(x+s, y-s*0.28, x, y+s*0.08, x, y+s*0.28);
    ctx.fill(); ctx.restore();
  }

  let last = 0;
  function animate(ts) {
    if (IS_TOUCH && ts - last < 30) { requestAnimationFrame(animate); return; }
    last = ts;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    items.forEach(it => {
      if (it.type === 'heart') {
        it.wobble += 0.018; it.y += it.vy;
        it.x += it.vx + Math.sin(it.wobble) * 0.25;
        if (it.y < -30) { it.y = canvas.height + 30; it.x = r(0, canvas.width); }
        drawH(ctx, it.x, it.y, it.size, it.alpha, it.color);
      } else {
        it.phase += 0.035;
        const a = it.alpha * (0.5 + 0.5 * Math.sin(it.phase));
        ctx.globalAlpha = a; ctx.fillStyle = '#f9d776';
        ctx.beginPath(); ctx.arc(it.x, it.y, it.radius, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    });
    requestAnimationFrame(animate);
  }
  if (!REDUCED) requestAnimationFrame(animate);
})();


/* ────────────────────────────────────────────────────────────
   5. TYPEWRITER
   ─────────────────────────────────────────────────────────── */
(function initTypewriter() {
  const el  = document.getElementById('typewriter');
  const msgs = [
    "You are my greatest adventure 💕",
    "Every day with you is a blessing ✨",
    "My heart is yours, always & forever ❤️",
    "21 candles, infinite love for you 🕯️",
    "نوران — you light up my entire world 🌹",
    "Happy Birthday, my everything 💖",
  ];
  let mi = 0, ci = 0, deleting = false, delay = 90;

  function tick() {
    const cur = msgs[mi];
    if (!deleting) {
      el.textContent = cur.slice(0, ++ci);
      delay = ci === cur.length ? 2600 : 80;
      if (ci === cur.length) deleting = true;
    } else {
      el.textContent = cur.slice(0, --ci);
      delay = ci === 0 ? 350 : 42;
      if (ci === 0) { deleting = false; mi = (mi + 1) % msgs.length; }
    }
    setTimeout(tick, delay);
  }
  /* Wait until loading screen is likely gone */
  setTimeout(tick, 2600);
})();


/* ────────────────────────────────────────────────────────────
   6. SCROLL REVEAL + SECTION TRACKING (bottom nav highlight)
   ─────────────────────────────────────────────────────────── */
(function initScrollReveal() {
  /* Reveal individual .scroll-reveal elements */
  const childObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.scroll-reveal').forEach(el => childObs.observe(el));

  /* Fade in whole sections */
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.page-section').forEach(s => secObs.observe(s));

  /* Active nav item tracking */
  const sections = document.querySelectorAll('.page-section[id]');
  const navItems = document.querySelectorAll('.nav-item');

  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navItems.forEach(n => n.classList.remove('active'));
        const match = document.querySelector(`.nav-item[data-section="${e.target.id}"]`);
        if (match) match.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => navObs.observe(s));
})();


/* ────────────────────────────────────────────────────────────
   7. SMOOTH NAV SCROLL
   ─────────────────────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ────────────────────────────────────────────────────────────
   8. TOUCH-SWIPEABLE INFINITE CAROUSEL (no autoplay)
   ─────────────────────────────────────────────────────────── */
(function initCarousel() {
  const track   = document.getElementById('carouselTrack');
  const dotsEl  = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  /* ── Build clone-based infinite loop ───────────────────── */
  const realSlides = Array.from(track.querySelectorAll('.carousel-slide'));
  const total      = realSlides.length;

  /* Clone first and last slide for seamless wrap */
  const firstClone = realSlides[0].cloneNode(true);
  const lastClone  = realSlides[total - 1].cloneNode(true);
  firstClone.setAttribute('aria-hidden', 'true');
  lastClone.setAttribute('aria-hidden',  'true');
  track.appendChild(firstClone);
  track.insertBefore(lastClone, realSlides[0]);

  /* After inserting clones: index 0 = lastClone, 1..total = real, total+1 = firstClone */
  const allSlides  = track.querySelectorAll('.carousel-slide');
  const slideCount = allSlides.length;          /* total + 2 */

  let current    = 1;    /* start on real first slide (index 1) */
  let isAnimating = false;
  let startX     = 0;
  let isDrag     = false;
  let dragDelta  = 0;

  /* Position track instantly (no transition) */
  function jumpTo(idx) {
    track.style.transition = 'none';
    track.style.transform  = `translateX(-${idx * 100}%)`;
    current = idx;
  }

  /* Slide with animation */
  function goTo(idx) {
    if (isAnimating) return;
    isAnimating = true;
    track.style.transition = 'transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    track.style.transform  = `translateX(-${idx * 100}%)`;
    current = idx;
    updateDots();
  }

  /* After transition ends, silently jump if on a clone */
  track.addEventListener('transitionend', () => {
    isAnimating = false;
    if (current === 0) {
      /* Was on lastClone — jump to real last */
      jumpTo(total);
    } else if (current === slideCount - 1) {
      /* Was on firstClone — jump to real first */
      jumpTo(1);
    }
    updateDots();
  });

  /* Real slide index (0-based) from current track index */
  function realIndex() {
    if (current === 0)              return total - 1;
    if (current === slideCount - 1) return 0;
    return current - 1;
  }

  /* Build dots (one per real slide) */
  for (let i = 0; i < total; i++) {
    const d = document.createElement('button');
    d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    d.ariaLabel = `Photo ${i + 1}`;
    d.addEventListener('click', () => goTo(i + 1)); /* +1 offset for clone */
    dotsEl.appendChild(d);
  }

  function updateDots() {
    const ri = realIndex();
    dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) =>
      d.classList.toggle('active', i === ri));
  }

  /* Init position without animation */
  jumpTo(1);

  /* Arrow buttons */
  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  /* ── Touch swipe ─────────────────────────────────────── */
  function onTouchStart(e) {
    startX    = e.touches[0].clientX;
    isDrag    = true;
    dragDelta = 0;
    track.style.transition = 'none';
  }
  function onTouchMove(e) {
    if (!isDrag) return;
    dragDelta = e.touches[0].clientX - startX;
    track.style.transform = `translateX(calc(-${current * 100}% + ${dragDelta}px))`;
  }
  function onTouchEnd() {
    if (!isDrag) return;
    isDrag = false;
    if      (dragDelta < -50) goTo(current + 1);
    else if (dragDelta >  50) goTo(current - 1);
    else                       goTo(current);
  }

  const wrap = document.querySelector('.carousel-wrap');
  wrap.addEventListener('touchstart',  onTouchStart, { passive: true });
  wrap.addEventListener('touchmove',   onTouchMove,  { passive: true });
  wrap.addEventListener('touchend',    onTouchEnd);
  wrap.addEventListener('touchcancel', onTouchEnd);

  /* ── Mouse drag (desktop) ──────────────────────────── */
  wrap.addEventListener('mousedown', e => {
    startX = e.clientX; isDrag = true; dragDelta = 0;
    track.style.transition = 'none';
  });
  wrap.addEventListener('mousemove', e => {
    if (!isDrag) return;
    dragDelta = e.clientX - startX;
    track.style.transform = `translateX(calc(-${current * 100}% + ${dragDelta}px))`;
  });
  wrap.addEventListener('mouseup',    onTouchEnd);
  wrap.addEventListener('mouseleave', onTouchEnd);

  /* No autoplay — carousel moves only on user interaction */
})();


/* ────────────────────────────────────────────────────────────
   9. COUNTDOWN TIMER
   ─────────────────────────────────────────────────────────── */
(function initCountdown() {
  const birthday = new Date('June 5, 2026 00:00:00');
  const msgEl    = document.getElementById('countdownMessage');

  function setVal(id, val) {
    const el = document.getElementById(id);
    const v  = String(val).padStart(2, '0');
    if (el.textContent !== v) {
      el.textContent = v;
      el.classList.remove('flip');
      void el.offsetWidth;
      el.classList.add('flip');
    }
  }

  function update() {
    const diff = birthday - new Date();
    if (diff <= 0) {
      msgEl.textContent = '🎉 Today is your birthday, Nouran! 🎂';
      ['cd-days','cd-hours','cd-mins','cd-secs'].forEach(id =>
        document.getElementById(id).textContent = '00');
      return;
    }
    setVal('cd-days',  Math.floor(diff / 86400000));
    setVal('cd-hours', Math.floor((diff % 86400000) / 3600000));
    setVal('cd-mins',  Math.floor((diff % 3600000)  / 60000));
    setVal('cd-secs',  Math.floor((diff % 60000)    / 1000));
    const d = Math.floor(diff / 86400000);
    msgEl.textContent = `✦ ${d} day${d !== 1 ? 's' : ''} until Nouran's special day ✦`;
  }
  update();
  setInterval(update, 1000);
})();


/* ────────────────────────────────────────────────────────────
   10. MUSIC BUTTON
   ─────────────────────────────────────────────────────────── */
(function initMusic() {
  const btn   = document.getElementById('musicBtn');
  const audio = document.getElementById('bgMusic');
  const lbl   = document.getElementById('musicLabel');

  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      btn.classList.add('playing');
      lbl.textContent = 'Pause';
    } else {
      audio.pause();
      btn.classList.remove('playing');
      lbl.textContent = 'Play';
    }
  });
})();


/* ────────────────────────────────────────────────────────────
   11. PROPOSAL AMBIENT HEARTS
   ─────────────────────────────────────────────────────────── */
(function initProposalHearts() {
  const container = document.getElementById('proposalHearts');
  const EMOJIS    = ['💕','❤️','💖','💗','✨','🌹'];
  const count     = IS_TOUCH ? 8 : 14;

  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    span.style.cssText = `
      position:absolute;
      font-size:${Math.random()*1.2+0.7}rem;
      left:${Math.random()*90}%;
      top:${Math.random()*90}%;
      opacity:${Math.random()*0.25+0.05};
      animation:prop-float ${Math.random()*5+5}s ease-in-out infinite;
      animation-delay:-${Math.random()*7}s;
      pointer-events:none;
      user-select:none;
    `;
    container.appendChild(span);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes prop-float {
      0%,100% { transform: translateY(0) rotate(-6deg); }
      50%      { transform: translateY(-16px) rotate(6deg); }
    }
  `;
  document.head.appendChild(style);
})();


/* ────────────────────────────────────────────────────────────
   12. PROPOSAL GAME — NO button runs away
   ─────────────────────────────────────────────────────────── */
let noAttempts = 0;
const TEASES = [
  "NO???????",
];

function moveNoBtn() {
  const btn    = document.getElementById('btnNo');
  const card   = document.getElementById('proposalCard');
  const teaseEl = document.getElementById('proposalTease');

  noAttempts++;

  /* After 8 attempts — vanish the button */
  if (noAttempts >= 8) {
    btn.classList.add('gone');
    teaseEl.textContent = "tab ana hasheel el No aslan, yala ekhtary tany";
    return;
  }

  /* On first interaction: snapshot the button's in-flow position,
     pin it absolutely at that exact spot, then move it */
  if (!btn.classList.contains('floating')) {
    const cr   = card.getBoundingClientRect();
    const br   = btn.getBoundingClientRect();
    btn.classList.add('floating');
    btn.style.left = (br.left - cr.left) + 'px';
    btn.style.top  = (br.top  - cr.top)  + 'px';
    void btn.offsetWidth; // reflow before transition kicks in
  }

  /* Card dimensions — button must stay fully inside */
  const cW  = card.offsetWidth;
  const cH  = card.offsetHeight;
  const bW  = btn.offsetWidth  || 110;
  const bH  = btn.offsetHeight || 50;
  const pad = 14;

  /* Avoid placing it too close to where it already is */
  let newX, newY, attempts = 0;
  do {
    newX = pad + Math.random() * (cW - bW - pad * 2);
    newY = pad + Math.random() * (cH - bH - pad * 2);
    attempts++;
  } while (attempts < 10 &&
    Math.abs(newX - parseFloat(btn.style.left)) < 50 &&
    Math.abs(newY - parseFloat(btn.style.top))  < 50);

  btn.style.left = newX + 'px';
  btn.style.top  = newY + 'px';

  /* Tease message */
  const msg = TEASES[Math.min(noAttempts - 1, TEASES.length - 1)];
  teaseEl.textContent = msg;
  teaseEl.style.animation = 'none';
  void teaseEl.offsetWidth;
  teaseEl.style.animation = 'tease-in 0.45s ease';

  /* Grow the YES button slightly each time — max 1.45× */
  const yes = document.getElementById('btnYes');
  yes.style.transform = `scale(${Math.min(1 + noAttempts * 0.06, 1.45)})`;
}

/* ────────────────────────────────────────────────────────────
   13. YES HANDLER → celebration
   ─────────────────────────────────────────────────────────── */
function handleYes() {
  document.getElementById('celebration').classList.remove('hidden');
  startCelebration();
}


/* ────────────────────────────────────────────────────────────
   14. CELEBRATION CANVAS — confetti + fireworks
   ─────────────────────────────────────────────────────────── */
let celebParts = [];
let celebRaf;
let fireworkTimer;

function startCelebration() {
  const canvas = document.getElementById('celebCanvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  celebParts = [];
  const MOBILE_CAP = IS_TOUCH ? 80 : 200;

  /* Initial confetti burst */
  const SHAPES = ['heart','rect','circle'];
  const COLS   = ['#ff6b9d','#f9d776','#c39bd3','#ffb3d1','#e84393','#ffffff'];
  for (let i = 0; i < MOBILE_CAP; i++) {
    celebParts.push({
      x:      Math.random() * canvas.width,
      y:      Math.random() * canvas.height * 0.5,
      vx:     (Math.random() - 0.5) * 7,
      vy:     -(Math.random() * 10 + 2),
      gravity: 0.28,
      size:   Math.random() * 9 + 4,
      alpha:  1,
      rot:    Math.random() * Math.PI * 2,
      rotV:   (Math.random() - 0.5) * 0.12,
      color:  COLS[Math.floor(Math.random() * COLS.length)],
      shape:  SHAPES[Math.floor(Math.random() * SHAPES.length)],
    });
  }

  /* Firework launcher */
  function firework() {
    const cx = canvas.width  * (0.2 + Math.random() * 0.6);
    const cy = canvas.height * (0.1 + Math.random() * 0.4);
    const c  = COLS[Math.floor(Math.random() * COLS.length)];
    const count = IS_TOUCH ? 30 : 55;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spd = Math.random() * 4.5 + 1.5;
      celebParts.push({ x:cx, y:cy,
        vx: Math.cos(ang)*spd, vy: Math.sin(ang)*spd,
        gravity: 0.055, size: Math.random()*3+1.5, alpha:1,
        rot:0, rotV:0, color:c, shape:'circle' });
    }
  }
  [700, 1500, 2300, 3100].forEach(t => setTimeout(firework, t));
  fireworkTimer = setInterval(firework, 2600);

  function drawH(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.28);
    ctx.bezierCurveTo(x, y+s*0.08, x-s, y-s*0.28, x-s, y-s*0.48);
    ctx.bezierCurveTo(x-s, y-s, x, y-s*0.78, x, y-s*0.48);
    ctx.bezierCurveTo(x, y-s*0.78, x+s, y-s, x+s, y-s*0.48);
    ctx.bezierCurveTo(x+s, y-s*0.28, x, y+s*0.08, x, y+s*0.28);
    ctx.fill();
  }

  function animate() {
    ctx.fillStyle = 'rgba(13,6,16,0.16)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    celebParts.forEach(p => {
      if (p.alpha <= 0) return;
      p.vx     *= 0.99;
      p.vy     += p.gravity;
      p.x      += p.vx; p.y += p.vy;
      p.alpha  -= 0.007;
      p.rot    += p.rotV;

      ctx.save();
      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.fillStyle   = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if      (p.shape === 'heart')  drawH(ctx, 0, 0, p.size * 0.5);
      else if (p.shape === 'rect')   ctx.fillRect(-p.size/2, -p.size/4, p.size, p.size/2);
      else { ctx.beginPath(); ctx.arc(0, 0, p.size/2, 0, Math.PI*2); ctx.fill(); }
      ctx.restore();
    });

    celebParts = celebParts.filter(p => p.alpha > 0);
    celebRaf   = requestAnimationFrame(animate);
  }
  animate();
}

function replayCelebration() {
  cancelAnimationFrame(celebRaf);
  clearInterval(fireworkTimer);
  celebParts = [];
  const canvas = document.getElementById('celebCanvas');
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  startCelebration();
}

function closeCelebration() {
  const overlay = document.getElementById('celebration');
  overlay.classList.add('celeb-fading');
  overlay.addEventListener('transitionend', () => {
    overlay.classList.add('hidden');
    overlay.classList.remove('celeb-fading');
    /* Stop confetti/fireworks */
    cancelAnimationFrame(celebRaf);
    clearInterval(fireworkTimer);
    celebParts = [];
    /* Scroll to proposal/forever section so she can continue to messages */
    const proposal = document.getElementById('proposal');
    if (proposal) proposal.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, { once: true });
}


/* ────────────────────────────────────────────────────────────
   15. FOREVER MODAL
   ─────────────────────────────────────────────────────────── */
function showModal()   { document.getElementById('foreverModal').classList.remove('hidden'); }
function closeModal()  { document.getElementById('foreverModal').classList.add('hidden'); }

/* Expose globals used by inline handlers */
window.handleYes         = handleYes;
window.moveNoBtn         = moveNoBtn;
window.replayCelebration = replayCelebration;
window.closeCelebration  = closeCelebration;
window.closeModal        = closeModal;



/* ══════════════════════════════════════════════════════════════
   16. MESSAGES FROM LOVED ONES
   ══════════════════════════════════════════════════════════════

   ╔════════════════════════════════════════════════════════════╗
   ║  TO ADD OR EDIT MESSAGES — only touch this array           ║
   ║  Use backticks for the message field so you can safely     ║
   ║  include apostrophes, Arabic, emojis, and line breaks.     ║
   ║  Use \n\n for a new paragraph, \n for a line break.        ║
   ╚════════════════════════════════════════════════════════════╝ */

const MESSAGES = [
  {
    name:    "Batoul",
    emoji:   "👩🏽‍❤️‍💋‍👩🏽",
    tagline: "",
    message: `To my shalalala
Thank you for always being there for me, understanding me even when I can’t explain myself properly, and making every moment better just by being in it. No matter how chaotic life gets, having you as my best friend makes everything feel lighter.
I genuinely don’t know what I’d do without you.
I’d literally give you my heart, my kidney, probably jump off a cliff for you :)
Seeing you smile or knowing you’re okay genuinely heals something in me. Bahbek bby.`,
  },
  {
    name:    "Farida",
    emoji:   "🤞🏼",
    tagline: "",
    message: `To the closest one to my heart,
I can never describe how thankful I am to have you in my life, we are the literal meaning of match made in heaven. Koka, you are the only one who got this close to me and to my heart, I always thought I would never love someone this much, yet here you come to show me what I thought I wasn’t capable of. You are not just my best friend, you’re literally my sister, even more than that, words could never describe our relationship. Koka I literally can’t imagine my life without you, may we always stay the clingy besties who make everyone’s life miserable lol.
I really can’t understand how I was living before forming our beautiful, toxic free friendship and sisterhood, I love how we are always there for each other, and seeing each other succeed is a main point in our own success plan.
I promise to always stay by your side no matter what, until we are two successful hot women traveling the world together and doing everything that makes us happy with the people we love. You already know ya koka that will forever have your back no matter what you’re doing, you will never be alone again bestie, I love  you with every inch of my heart, and I wish you all the best, success and happiness in the world. Je t’adore énormément ma belle..`,
  },
  {
    name:    "Fadia",
    emoji:   "🤪",
    tagline: "",
    message: `Yaa Nouno happy birthday yaa rouh alby you don’t know how much I love you walahy 🥹❤️awel haga bgad moftakedaki awi awi fel shoghl bgad bgad maloush ta3m fa erga3i please 🥹 w tani haga moftakda safreyatna bgad fa lazem netla3 🥹 3ayza a2olek enek sahba helwa awi betheb dayman tekhali kol Eli hawaliha mabsoutin Rabena yekhaliki leya w nefdal dayman sohab w ekhwat bahebek awi awi yaa Nouno ana walahy malish awi fe eny akteb kalam bas enty akid 3arfa ghalawtek 3andy 3amla ezay rabena ye3lam walahy 🥹❤️❤️❤️❤️❤️.`,
  },
  {
    name:    "Doha",
    emoji:   "🤙🏻",
    tagline: " ",
    message: `happy birthday to the person who unknowingly healed parts of me ❤️

you came into my life at a time when i really needed someone, and somehow you made everything feel softer without even trying. being my first real friend in college will always mean something special to me, because you became part of some of the most important memories of my life.

i genuinely can’t remember these years without remembering you in every little moment. you always understood me in a way not many people do, even when i said nothing at all.

and even though life, work, and everything else made us less present in each other’s daily lives, i never felt like our bond changed. every time we meet, it still feels like home to me.

thank you for being my friend.
and thank you for simply being NOUGHAAN❤️
i love you more than you know ma belle.`,
  },
  {
    name:    "Rim",
    emoji:   "🫣",
    tagline: "",
    message: `Happy birthday to the safest and warmest person in my life🥺
I still can’t believe someone younger than me can hold me together the way you do. You always know how to comfort me, calm me down, and make everything feel lighter. Your hugs are one of the warmest and safest places I’ve ever known.

You’ve always been there for me, especially in my darkest moments. When I was drowning in sadness and when my heart was broken, you never left my side. You kept supporting me, listening to me, and making things easier for me without ever making me feel alone.

I’m so grateful for you and for every little thing you do for me. I genuinely don’t know what I would do without you. I hope this year gives you even a small piece of the love and comfort you always give to everyone around you, especially me..`,
  },
  {
    name:    "Haneen",
    emoji:   "🎀",
    tagline: "",
    message: ` my nouran🩷
Since the first day we met at uni you’ve become such an important part of my life , You're more than a friend, you're family to me .🎀
thank u for always being there , for the laughs, the support, and all the unforgettable memories . 🎀
On your special day i just want u to know how much u mean to me .🎀
I hope this year brings u as much happiness as you’ve brought into my life. 🎀
yamken msh byegy wa’t kteer a’olk ad eh ana bahebk w ad eh enty ghalyaa aandy bs bgd bahebkk awyy fo’ menty motkhylaa.🎀
Thank you for choosing my future husband for me ( zy ma konty bt’oly dyman) 🎀
I hope we stay together for the rest of our lives. 🎀 
Happy birthday my baby girl nouran.(🎀🐒)`,
  },
  {
    name:    "Mariam",
    emoji:   "🧠",
    tagline: "",
    message: `Happiest of birthdays to the friend i consider family , a sister i never knew i needed . May we always keep being lifetime mates and to forever finishing each other sentences.`,
  },
  {
    name:    "Jasmine",
    emoji:   "📨",
    tagline: "",
    message: `Happy birthday babyy . i wish i can explain or show you how much i love you , you're my chosen sister since day one you out of all have a very special place in my heart starting from our solo dates that i miss , words can never express how grateful i am to have you in my life , thank you for being with me no matter what you're always there for me putting effort into making me feel loved and appreciated.

thank you for showing me that i don't have to earn love by doing anything you really healed that wound . love you endlessly my baby🫀.`,
  },
  {
    name:    "Haidy",
    emoji:   "🫀",
    tagline: "",
    message: `*Happy Birthday my baby Mankosha Nouran* ❤️

I don’t think you realize how much our talks meant to me, all the late night conversations about frienships, loss, love and life. So many times I’d come talk to you carrying stress or overthinking something, and somehow we’d end up talking for hours. What always amazed me was how calm and wise you were without even trying. You have this rare way of making people feel heard and understood and i loved talking to you every single time.

Honestly, watching you grow over time made me really happy and proud. You’ve always had a good heart, and no matter how busy things got, I always wanted to make sure you were okay, you were always and will always be my baby w ay moshklla f ay w2t f ay 7ta i am always here for you always know that e7na zamayl 3'asala.

I truly hope life stays gentle with you because you deserve beautiful things, real happiness, and people who appreciate you properly. Never lose the kindness and warmth you have, i pray to god that you keep your shine always because you really are a bright light in all your friends' lives always giving your all for them. 

*Happy Birthday ya baby koka Mankosha Nouran. I’m really lucky I got to know you 🎂✨*.`,
  },
];

/* ── Safe text → HTML: preserves paragraphs, escapes injection ─ */
function safeHTML(str) {
  const escaped = str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return escaped
    .split(/\n\n+/)
    .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/* ── Short preview (first 110 chars) ───────────────────────── */
function previewText(str) {
  const flat = str.replace(/\n+/g, ' ').trim();
  return flat.length > 110 ? flat.slice(0, 110).trimEnd() + '…' : flat;
}

/* ── Build the counter pill ─────────────────────────────────── */
(function buildCounter() {
  const el = document.getElementById('msgCounter');
  if (!el) return;
  el.innerHTML = `
    <span class="msg-counter-heart">💌</span>
    <div>
      <div class="msg-counter-num">${MESSAGES.length}</div>
      <div class="msg-counter-text">people left you a message</div>
    </div>
    <span class="msg-counter-heart">💌</span>
  `;
})();

/* ── Render cards into the grid ─────────────────────────────── */
(function buildCards() {
  const grid = document.getElementById('msgGrid');
  if (!grid) return;

  MESSAGES.forEach((person, idx) => {
    const card = document.createElement('article');
    card.className = 'msg-card';
    card.setAttribute('role', 'listitem');
    card.style.transitionDelay = `${idx * 0.07}s`;

    const preview = previewText(person.message);

    card.innerHTML = `
      <div class="msg-sparkles" id="sparkles-${idx}"></div>
      <div class="msg-avatar" aria-hidden="true">${person.emoji || '💕'}</div>
      <p class="msg-name">${person.name}</p>
      <p class="msg-preview">${preview}</p>
      <button
        class="msg-open-btn"
        aria-label="Open message from ${person.name}"
        onclick="openMsgModal(${idx})"
      >Open Message ✨</button>
    `;

    grid.appendChild(card);
  });
})();

/* ── Scroll-reveal observer for cards ───────────────────────── */
(function observeCards() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('card-visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.msg-card').forEach(c => obs.observe(c));
})();

/* ── MESSAGE MODAL ──────────────────────────────────────────── */
function openMsgModal(idx) {
  const person  = MESSAGES[idx];
  const overlay = document.getElementById('msgModal');
  document.getElementById('msgModalEmoji').textContent = person.emoji || '💕';
  document.getElementById('msgModalName').textContent  = person.name;
  document.getElementById('msgModalBody').innerHTML    = safeHTML(person.message);
  /* Reset scroll */
  document.getElementById('msgModalBody').scrollTop = 0;

  overlay.classList.remove('hidden');
  void overlay.offsetWidth; /* force reflow for animation */
  overlay.classList.add('msg-modal-open');
  document.body.style.overflow = 'hidden';

  burstSparkles(idx);
}

function closeMsgModal(e) {
  if (e && e.type === 'click' && e.target !== document.getElementById('msgModal')) return;
  const overlay = document.getElementById('msgModal');
  overlay.classList.remove('msg-modal-open');
  overlay.addEventListener('transitionend', () => {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }, { once: true });
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('msgModal');
    if (overlay && !overlay.classList.contains('hidden')) closeMsgModal();
  }
});

/* ── Sparkle burst ──────────────────────────────────────────── */
function burstSparkles(idx) {
  const container = document.getElementById(`sparkles-${idx}`);
  if (!container) return;
  container.innerHTML = '';

  const EMOJIS = ['✨','💕','💖','🌸','⭐','💫','🌟','❤️'];
  const COUNT  = IS_TOUCH ? 8 : 14;

  for (let i = 0; i < COUNT; i++) {
    const sp = document.createElement('span');
    sp.className   = 'msg-sparkle';
    sp.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const angle = (i / COUNT) * 360;
    const dist  = 50 + Math.random() * 60;
    sp.style.cssText = `
      left: ${40 + Math.random() * 20}%;
      top:  ${30 + Math.random() * 30}%;
      --sx: ${Math.round(Math.cos(angle * Math.PI / 180) * dist)}px;
      --sy: ${Math.round(Math.sin(angle * Math.PI / 180) * dist)}px;
      animation-delay: ${Math.random() * 0.15}s;
      font-size: ${0.7 + Math.random() * 0.7}rem;
    `;
    container.appendChild(sp);
  }
  setTimeout(() => { container.innerHTML = ''; }, 1200);
}

/* ── Ambient floating hearts in background ──────────────────── */
(function initMsgBgHearts() {
  const container = document.getElementById('msgBgHearts');
  if (!container) return;

  const EMOJIS = ['💕','❤️','💖','🌸','✨','💗','🌟'];
  const COUNT  = IS_TOUCH ? 10 : 18;

  for (let i = 0; i < COUNT; i++) {
    const span = document.createElement('span');
    span.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const size     = 0.8 + Math.random() * 1.2;
    const duration = 12 + Math.random() * 16;
    const delay    = -Math.random() * duration;
    span.style.cssText = `
      left:             ${Math.random() * 100}%;
      bottom:           -60px;
      font-size:        ${size}rem;
      animation-name:   msgHeartFloat;
      animation-duration: ${duration}s;
      animation-delay:  ${delay}s;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
    `;
    container.appendChild(span);
  }
})();

/* Expose handlers */
window.openMsgModal  = openMsgModal;
window.closeMsgModal = closeMsgModal;