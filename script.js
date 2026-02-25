/**
 * ============================================
 *  Abhisek Khuntia Portfolio — script.js
 *  Pure Vanilla JS · No frameworks
 * ============================================
 */

/* ─── 1. NAVBAR ──────────────────────────────────── */
(function initNavbar() {
  const nav       = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const allLinks  = navLinks.querySelectorAll('.nav__link');

  /* Scroll → glass effect */
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    highlightActiveLink();
  }, { passive: true });

  /* Hamburger toggle */
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  /* Close menu on link click */
  allLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* Close menu on outside click */
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });

  /* Highlight active link based on scroll position */
  function highlightActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY  = window.scrollY + 100;
    let current    = '';

    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop) current = sec.id;
    });

    allLinks.forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === `#${current}`
      );
    });
  }
})();


/* ─── 2. TYPING ANIMATION ────────────────────────── */
(function initTyping() {
  const el     = document.getElementById('typingEl');
  const cursor = document.getElementById('typingCursor');
  if (!el) return;

  const phrases  = ['AI & ML Student', 'Python Developer', 'Future Data Scientist', 'Problem Solver'];
  let pIdx       = 0;
  let cIdx       = 0;
  let deleting   = false;

  function tick() {
    const phrase = phrases[pIdx];

    if (deleting) {
      el.textContent = phrase.slice(0, --cIdx);
    } else {
      el.textContent = phrase.slice(0, ++cIdx);
    }

    let delay = deleting ? 55 : 95;

    if (!deleting && cIdx === phrase.length) {
      delay = 2200;
      deleting = true;
    } else if (deleting && cIdx === 0) {
      deleting = false;
      pIdx = (pIdx + 1) % phrases.length;
      delay = 380;
    }

    setTimeout(tick, delay);
  }

  /* Start after short pause */
  setTimeout(tick, 900);
})();


/* ─── 3. CANVAS PARTICLE BACKGROUND ─────────────── */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  /* Particle factory */
  function makeParticle() {
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.5 + 0.3,
      vx:   (Math.random() - 0.5) * 0.4,
      vy:   (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.45 + 0.1,
      hue:  Math.random() > 0.5 ? '79,70,229' : '6,182,212',
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 80 }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* Draw connection lines */
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(79,70,229,${0.08 * (1 - dist / 130)})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    /* Draw dots */
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${p.alpha})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;

      /* Wrap edges */
      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize, { passive: true });
  init();
  draw();
})();


/* ─── 4. SCROLL REVEAL ANIMATION ────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();


/* ─── 5. SKILL BAR ANIMATION ─────────────────────── */
(function initSkillBars() {
  const bars    = document.querySelectorAll('.skill-bar__fill');
  const section = document.querySelector('.skills');
  if (!section) return;

  let animated = false;

  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;
      /* Stagger each bar slightly */
      bars.forEach((bar, i) => {
        const target = bar.dataset.w || '0';
        setTimeout(() => {
          bar.style.width = target + '%';
        }, i * 90);
      });
      observer.disconnect();
    }
  }, { threshold: 0.3 });

  observer.observe(section);
})();


/* ─── 6. CONTACT FORM + POPUP ────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const popup   = document.getElementById('successPopup');
  const backdrop = document.getElementById('popupBackdrop');

  if (!form) return;

  /* ── Validation helpers ── */
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; }
  }
  function clearError(id) {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; }
  }
  function setInputState(input, hasError) {
    input.classList.toggle('has-error', hasError);
  }

  /* Clear errors on input */
  ['cName', 'cEmail', 'cMsg'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('input', () => {
      setInputState(input, false);
      clearError(id === 'cName' ? 'nameErr' : id === 'cEmail' ? 'emailErr' : 'msgErr');
    });
  });

  /* ── Form submit ── */
  form.addEventListener('submit', e => {
    e.preventDefault();

    const nameEl  = document.getElementById('cName');
    const emailEl = document.getElementById('cEmail');
    const msgEl   = document.getElementById('cMsg');

    const name    = nameEl.value.trim();
    const email   = emailEl.value.trim();
    const message = msgEl.value.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let valid = true;

    /* Name validation */
    if (!name) {
      showError('nameErr', 'Please enter your name.');
      setInputState(nameEl, true);
      valid = false;
    } else if (name.length < 2) {
      showError('nameErr', 'Name must be at least 2 characters.');
      setInputState(nameEl, true);
      valid = false;
    } else {
      clearError('nameErr');
      setInputState(nameEl, false);
    }

    /* Email validation */
    if (!email) {
      showError('emailErr', 'Please enter your email address.');
      setInputState(emailEl, true);
      valid = false;
    } else if (!emailRe.test(email)) {
      showError('emailErr', 'Please enter a valid email address.');
      setInputState(emailEl, true);
      valid = false;
    } else {
      clearError('emailErr');
      setInputState(emailEl, false);
    }

    /* Message validation */
    if (!message) {
      showError('msgErr', 'Please enter a message.');
      setInputState(msgEl, true);
      valid = false;
    } else if (message.length < 10) {
      showError('msgErr', 'Message must be at least 10 characters.');
      setInputState(msgEl, true);
      valid = false;
    } else {
      clearError('msgErr');
      setInputState(msgEl, false);
    }

    /* If all valid, show popup and reset form */
    if (valid) {
      openPopup();
      form.reset();
    }
  });

  /* ── Popup control ── */
  window.openPopup = function () {
    popup.classList.add('visible');
    backdrop.classList.add('visible');
    document.body.style.overflow = 'hidden';
    /* Trap focus */
    popup.querySelector('.btn').focus();
  };

  window.closePopup = function () {
    popup.classList.remove('visible');
    backdrop.classList.remove('visible');
    document.body.style.overflow = '';
  };

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closePopup();
  });
})();


/* ─── 7. SMOOTH SCROLL FOR ANCHOR LINKS ──────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


/* ─── 8. PAGE LOAD FADE IN ───────────────────────── */
(function pageEnter() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity .45s ease';
  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      document.body.style.opacity = '1';
    });
  });
})();
