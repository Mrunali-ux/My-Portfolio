/* =========================================================
   Portfolio Interactions (Vanilla JS, no dependencies)
   - Light / dark theme toggle (persisted in localStorage)
   - Mobile hamburger menu toggle
   - Active navbar link highlight while scrolling (scrollspy)
   - Subtle fade-in reveal on scroll (IntersectionObserver)
   - Copy email button feedback
   - Lightweight floating particles in the hero background
   ========================================================= */

(function () {
  'use strict';

  const html = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. THEME TOGGLE (Dark by default) ---------- */
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = html.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  /* ---------- 2. MOBILE HAMBURGER MENU ---------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuOpenIcon = document.getElementById('menu-open-icon');
  const menuCloseIcon = document.getElementById('menu-close-icon');

  function setMenuOpen(open) {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.toggle('hidden', !open);
    menuToggle.setAttribute('aria-expanded', String(open));
    if (menuOpenIcon) menuOpenIcon.classList.toggle('hidden', open);
    if (menuCloseIcon) menuCloseIcon.classList.toggle('hidden', !open);
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isCurrentlyHidden = mobileMenu.classList.contains('hidden');
      setMenuOpen(isCurrentlyHidden);
    });

    // Close menu after clicking a link
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    // Close menu with Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    });
  }

  /* ---------- 3. ACTIVE NAVBAR HIGHLIGHT (Scrollspy) ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const navTargets = ['about', 'skills', 'projects', 'experience', 'certifications', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 140;
    let currentId = '';

    // Highlight Contact when scrolled to the bottom of the page
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom && navTargets.length > 0) {
      currentId = navTargets[navTargets.length - 1].id;
    } else {
      for (const section of navTargets) {
        if (section.offsetTop <= scrollPos) {
          currentId = section.id;
        }
      }
    }

    navLinks.forEach((link) => {
      const isActive = currentId && link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', Boolean(isActive));
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ---------- 4. SUBTLE FADE-IN ON SCROLL ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 5. COPY EMAIL BUTTON ---------- */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  const email = 'mrunalidhopte300@gmail.com';

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyLabel.textContent = 'Copied';
      } catch {
        // Fallback if clipboard API is unavailable (e.g., file:// context)
        const temp = document.createElement('textarea');
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        copyLabel.textContent = 'Copied';
      }
      setTimeout(() => {
        copyLabel.textContent = 'Copy';
      }, 2000);
    });
  }

  /* ---------- 6. LIGHTWEIGHT HERO PARTICLE BACKGROUND ---------- */
  const canvas = document.getElementById('hero-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const PARTICLE_COUNT = 28;
    let width = 0;
    let height = 0;
    let particles = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = Math.max(1, Math.floor(rect.width));
      height = canvas.height = Math.max(1, Math.floor(rect.height));
    }

    function initParticles() {
      particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.8,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.4 + 0.15,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isDark = html.classList.contains('dark');
      const rgb = isDark ? '45, 212, 191' : '13, 148, 136';

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${isDark ? p.alpha : p.alpha * 0.7})`;
        ctx.fill();
      }

      window.requestAnimationFrame(draw);
    }

    resize();
    initParticles();
    draw();
    window.addEventListener('resize', () => {
      resize();
      initParticles();
    }, { passive: true });
  }
})();
