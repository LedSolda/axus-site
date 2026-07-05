/* ================================================
   AXUS STUDIO v2 — JavaScript
   Water Ripple Engine (refatorado + mais belo)
   FAQ, Nav scroll, cursor track, animações
   ================================================ */

// ============ WATER RIPPLE (gota d'água) ============
class Ripple {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.drops = [];
    this.W = 0;
    this.H = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindMouse();
    this.loop();
  }

  resize() {
    this.W = this.c.width = window.innerWidth;
    this.H = this.c.height = window.innerHeight;
  }

  add(x, y, big = false) {
    const max = big ? 180 : Math.random() * 110 + 60;
    this.drops.push({
      x, y,
      r:   0,
      max,
      op:  big ? 0.5 : 0.38,
      spd: Math.random() * 1.4 + 0.9,
      rings: big ? 4 : 3
    });
    if (this.drops.length > 18) this.drops.shift();
  }

  bindMouse() {
    let lx = -999, ly = -999, lt = 0;

    document.addEventListener('mousemove', e => {
      const now = Date.now();
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (Math.hypot(dx, dy) > 90 && now - lt > 180) {
        this.add(e.clientX, e.clientY);
        lx = e.clientX; ly = e.clientY; lt = now;
      }
    });

    document.addEventListener('click', e => {
      this.add(e.clientX, e.clientY, true);
      setTimeout(() => this.add(e.clientX + 14, e.clientY - 10), 60);
      setTimeout(() => this.add(e.clientX - 10, e.clientY + 12), 120);
    });

    // Touch support
    document.addEventListener('touchstart', e => {
      const t = e.touches[0];
      this.add(t.clientX, t.clientY, true);
    }, { passive: true });
  }

  draw() {
    this.ctx.clearRect(0, 0, this.W, this.H);

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.r   += d.spd;
      d.op  -= 0.006;

      if (d.op <= 0 || d.r >= d.max) { this.drops.splice(i, 1); continue; }

      for (let k = 0; k < d.rings; k++) {
        const rr = d.r - k * 16;
        if (rr < 0) continue;

        const ro = d.op * (1 - k * 0.28);

        // Soft glow ring
        const g = this.ctx.createRadialGradient(d.x, d.y, Math.max(0, rr - 10), d.x, d.y, rr + 10);
        g.addColorStop(0,   `rgba(0,0,0,0)`);
        g.addColorStop(0.4, `rgba(80,80,80,${ro * 0.25})`);
        g.addColorStop(0.75,`rgba(30,30,30,${ro * 0.55})`);
        g.addColorStop(1,   `rgba(0,0,0,0)`);

        this.ctx.beginPath();
        this.ctx.arc(d.x, d.y, rr, 0, Math.PI * 2);
        this.ctx.strokeStyle = g;
        this.ctx.lineWidth = 5;
        this.ctx.stroke();

        // Crisp highlight rim
        this.ctx.beginPath();
        this.ctx.arc(d.x, d.y, rr, 0, Math.PI * 2);
        this.ctx.strokeStyle = `rgba(255,255,255,${ro * 0.65})`;
        this.ctx.lineWidth = 0.8;
        this.ctx.stroke();
      }

      // Central drop splash
      if (d.r < 18) {
        const t = 1 - d.r / 18;
        const sg = this.ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, 10);
        sg.addColorStop(0, `rgba(255,255,255,${t * 0.7})`);
        sg.addColorStop(1, `rgba(255,255,255,0)`);
        this.ctx.beginPath();
        this.ctx.arc(d.x, d.y, 10, 0, Math.PI * 2);
        this.ctx.fillStyle = sg;
        this.ctx.fill();
      }
    }
  }

  loop() {
    this.draw();
    requestAnimationFrame(() => this.loop());
  }
}

// ============ CURSOR TRACK para glass cards ============
function initCursorTrack() {
  document.querySelectorAll('.ripple-el').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

// ============ NAV SCROLL ============
function initNav() {
  const nav  = document.getElementById('nav');
  const burg = document.getElementById('burger');
  const links = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  burg?.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burg.setAttribute('aria-expanded', open);
    const [s1, s2] = burg.querySelectorAll('span');
    if (open) {
      s1.style.transform = 'rotate(45deg) translate(4.5px, 4.5px)';
      s2.style.transform = 'rotate(-45deg) translate(4.5px, -4.5px)';
    } else {
      s1.style.transform = '';
      s2.style.transform = '';
    }
  });

  links?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      burg?.setAttribute('aria-expanded', 'false');
      const [s1, s2] = burg.querySelectorAll('span');
      s1.style.transform = '';
      s2.style.transform = '';
    });
  });
}

// ============ FAQ ============
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// ============ SCROLL ANIMATIONS ============
function initAnims() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));
}

// ============ SMOOTH SCROLL ============
function initScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// ============ WHATSAPP CTAs ============
function initCTAs() {
  const num = document.querySelector('meta[name="whatsapp"]')?.content || '';

  document.querySelectorAll('[data-cta-general]').forEach(el => {
    el.addEventListener('click', () => {
      const msg = encodeURIComponent('Olá! Gostaria de saber mais sobre os serviços da Axus Studio.');
      window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
    });
  });

  document.querySelectorAll('[data-plan-cta]').forEach(el => {
    el.addEventListener('click', () => {
      const plan = el.getAttribute('data-plan-cta');
      const msg = encodeURIComponent(`Olá! Tenho interesse no Plano ${plan} da Axus Studio. Podemos conversar?`);
      window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
    });
  });

  document.querySelectorAll('[data-cta-custom]').forEach(el => {
    el.addEventListener('click', () => {
      const msg = encodeURIComponent('Olá! Gostaria de conversar sobre um projeto personalizado com a Axus Studio.');
      window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
    });
  });
}

// ============ ADD fade-up CLASSES ============
function tagFadeUps() {
  const groups = [
    { sel: '.section-head', delay: '' },
    { sel: '.srv-card',     delay: ['d1','d2','d3','d4'] },
    { sel: '.proc-item',    delay: ['d1','d2','d3'] },
    { sel: '.proc-info',    delay: 'd3' },
    { sel: '.plan-card',    delay: ['d1','d2','d3'] },
    { sel: '.custom-callout', delay: 'd3' },
    { sel: '.faq-item',     delay: '' },
    { sel: '.cta-inner',    delay: '' },
    { sel: '.statement-text', delay: '' },
    { sel: '.hero-content', delay: '' },
  ];

  groups.forEach(({ sel, delay }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('fade-up');
      if (Array.isArray(delay) && delay[i]) el.classList.add(delay[i]);
      else if (typeof delay === 'string' && delay) el.classList.add(delay);
    });
  });
}

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
  // Water ripple
  const canvas = document.getElementById('ripple');
  if (canvas) new Ripple(canvas);

  tagFadeUps();
  initNav();
  initFAQ();
  initScroll();
  initCTAs();
  initCursorTrack();
  initAnims();

  // Hero instant reveal
  requestAnimationFrame(() => {
    document.querySelectorAll('#hero .fade-up, .display, .hero-sub, .hero-top, .hero-actions, .hero-scroll-hint').forEach(el => {
      el.classList.add('fade-up', 'in');
    });
  });
});
