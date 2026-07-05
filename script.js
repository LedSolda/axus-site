/* ===================================================
   AXUS STUDIO — JavaScript Principal
   Features: Water Ripple, Particles, Animations, FAQ
   =================================================== */

// =================== WATER RIPPLE ENGINE ===================
class WaterRipple {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ripples = [];
    this.width = 0;
    this.height = 0;
    this.init();
    this.animate();
    this.bindEvents();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  addRipple(x, y) {
    this.ripples.push({
      x,
      y,
      radius: 0,
      maxRadius: Math.random() * 120 + 80,
      opacity: 0.6,
      speed: Math.random() * 1.5 + 1,
      rings: Math.floor(Math.random() * 3) + 2
    });

    // Limit ripples
    if (this.ripples.length > 15) {
      this.ripples.shift();
    }
  }

  bindEvents() {
    let lastX = -200, lastY = -200, lastTime = 0;

    document.addEventListener('mousemove', (e) => {
      const now = Date.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 80 && now - lastTime > 200) {
        this.addRipple(e.clientX, e.clientY);
        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = now;
      }
    });

    document.addEventListener('click', (e) => {
      // Multiple ripples on click
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          this.addRipple(
            e.clientX + (Math.random() - 0.5) * 40,
            e.clientY + (Math.random() - 0.5) * 40
          );
        }, i * 80);
      }
    });
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];

      r.radius += r.speed;
      r.opacity -= 0.008;

      if (r.opacity <= 0 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }

      // Draw multiple concentric rings (water drop effect)
      for (let ring = 0; ring < r.rings; ring++) {
        const ringRadius = r.radius - ring * 18;
        if (ringRadius < 0) continue;

        const ringOpacity = r.opacity * (1 - ring * 0.3);
        const ringWidth = 1.5 - ring * 0.3;

        // Outer glow
        const gradient = this.ctx.createRadialGradient(
          r.x, r.y, Math.max(0, ringRadius - 8),
          r.x, r.y, ringRadius + 8
        );
        gradient.addColorStop(0, `rgba(0, 200, 255, 0)`);
        gradient.addColorStop(0.4, `rgba(0, 200, 255, ${ringOpacity * 0.4})`);
        gradient.addColorStop(0.7, `rgba(0, 200, 255, ${ringOpacity})`);
        gradient.addColorStop(1, `rgba(0, 200, 255, 0)`);

        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, ringRadius, 0, Math.PI * 2);
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = ringWidth + 4;
        this.ctx.stroke();

        // Sharp inner ring
        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, ringRadius, 0, Math.PI * 2);
        this.ctx.strokeStyle = `rgba(100, 230, 255, ${ringOpacity * 0.8})`;
        this.ctx.lineWidth = ringWidth;
        this.ctx.stroke();
      }

      // Center drop
      if (r.radius < 20) {
        const dropOpacity = (1 - r.radius / 20) * r.opacity * 3;
        const dropGrad = this.ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 8);
        dropGrad.addColorStop(0, `rgba(150, 240, 255, ${dropOpacity})`);
        dropGrad.addColorStop(1, `rgba(0, 200, 255, 0)`);
        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, 8, 0, Math.PI * 2);
        this.ctx.fillStyle = dropGrad;
        this.ctx.fill();
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// =================== PARTICLE BACKGROUND ===================
class ParticleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.width = 0;
    this.height = 0;
    this.init();
    this.animate();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.createParticles();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  createParticles() {
    const count = Math.min(80, Math.floor((this.width * this.height) / 15000));
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        pulse: Math.random() * Math.PI * 2
      });
    }
  }

  drawConnections() {
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          const opacity = (1 - dist / 120) * 0.12;
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.strokeStyle = `rgba(0, 200, 255, ${opacity})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    this.drawConnections();

    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;

      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height;
      if (p.y > this.height) p.y = 0;

      const pulse = Math.sin(p.pulse) * 0.3 + 0.7;
      const size = p.size * pulse;

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(0, 200, 255, ${p.opacity * pulse})`;
      this.ctx.fill();
    });

    requestAnimationFrame(() => this.animate());
  }
}

// =================== NAVIGATION ===================
function initNav() {
  const nav = document.querySelector('nav');
  const mobileBtn = document.querySelector('.nav-mobile-btn');
  const navLinks = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      // Animate hamburger
      const spans = mobileBtn.querySelectorAll('span');
      if (navLinks.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });
  }

  // Close nav on link click (mobile)
  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      const spans = mobileBtn?.querySelectorAll('span');
      if (spans) {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });
  });
}

// =================== SCROLL ANIMATIONS ===================
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-in');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

// =================== FAQ ===================
function initFAQ() {
  const items = document.querySelectorAll('.faq-item');

  items.forEach(item => {
    const btn = item.querySelector('.faq-question');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Close all
      items.forEach(i => i.classList.remove('active'));

      // Open clicked (if wasn't open)
      if (!isOpen) {
        item.classList.add('active');
      }
    });
  });
}

// =================== SMOOTH SCROLL ===================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

// =================== PLAN CTA ===================
function initPlanCTAs() {
  document.querySelectorAll('[data-plan-cta]').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.getAttribute('data-plan-cta');
      const phone = document.querySelector('meta[name="whatsapp"]')?.content || '';
      const msg = encodeURIComponent(`Olá! Tenho interesse no Plano ${plan} da Axus Studio. Podemos conversar?`);
      window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
    });
  });

  document.querySelectorAll('[data-cta-custom]').forEach(btn => {
    btn.addEventListener('click', () => {
      const phone = document.querySelector('meta[name="whatsapp"]')?.content || '';
      const msg = encodeURIComponent('Olá! Gostaria de conversar sobre um projeto personalizado com a Axus Studio.');
      window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
    });
  });

  document.querySelectorAll('[data-cta-general]').forEach(btn => {
    btn.addEventListener('click', () => {
      const phone = document.querySelector('meta[name="whatsapp"]')?.content || '';
      const msg = encodeURIComponent('Olá! Gostaria de saber mais sobre os serviços da Axus Studio.');
      window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
    });
  });
}

// =================== RIPPLE ON CARDS ===================
function initCardRipple() {
  document.querySelectorAll('.ripple-hover').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

// =================== COUNTER ANIMATION ===================
function animateCounter(el, target, suffix = '') {
  let current = 0;
  const step = target / 40;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current) + suffix;
  }, 40);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-counter'));
        const suffix = el.getAttribute('data-suffix') || '';
        animateCounter(el, target, suffix);
        observer.unobserve(el);
      }
    });
  });

  counters.forEach(el => observer.observe(el));
}

// =================== ACTIVE NAV LINK ===================
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active-nav');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active-nav');
      }
    });
  });
}

// =================== INIT ===================
document.addEventListener('DOMContentLoaded', () => {
  // Particle background
  const bgCanvas = document.getElementById('canvas-bg');
  if (bgCanvas) new ParticleField(bgCanvas);

  // Water ripple
  const rippleCanvas = document.getElementById('ripple-canvas');
  if (rippleCanvas) new WaterRipple(rippleCanvas);

  // UI
  initNav();
  initScrollAnimations();
  initFAQ();
  initSmoothScroll();
  initPlanCTAs();
  initCardRipple();
  initCounters();
  initActiveNav();

  // Hero entrance
  setTimeout(() => {
    document.querySelector('.hero-content')?.classList.add('visible');
  }, 100);
});
