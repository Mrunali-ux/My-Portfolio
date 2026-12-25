/* =========================================================
   Portfolio Interactive Script (Vanilla JS, zero dependencies)
   1. Light / Dark theme toggle (persisted in localStorage)
   2. Slide-out mobile menu drawer + overlay
   3. Top scroll progress bar & back-to-top button
   4. Active navbar highlight on scroll (scrollspy)
   5. Smooth reveal-on-scroll animations (IntersectionObserver)
   6. Typing tagline animation in Hero
   7. Mouse-reactive constellation particle network canvas
   8. Spotlight glow border tracking on cards
   9. Interactive developer terminal in About section
   10. Live skill filter search
   11. Project category filter + Project Overview modal
   12. Experience timeline filter (All / Internships / Leadership)
   13. Copy email button feedback
   14. Quick Command Palette (Ctrl+K / Cmd+K)
   ========================================================= */

(function () {
  'use strict';

  const html = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'mrunalidhopte300@gmail.com';

  /* ---------- Helper: copy email ---------- */
  async function copyEmailToClipboard() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = EMAIL;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
  }

  /* ---------- 1. THEME TOGGLE ---------- */
  const themeToggle = document.getElementById('theme-toggle');
  function toggleTheme() {
    const isDark = html.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

  /* ---------- 2. MOBILE SLIDE-OUT DRAWER ---------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileOverlay = document.getElementById('mobile-overlay');

  function setDrawerOpen(open) {
    if (!mobileMenu || !mobileOverlay || !mobileMenuBtn) return;
    mobileMenu.classList.toggle('open', open);
    mobileOverlay.classList.toggle('hidden', !open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => setDrawerOpen(true));
  if (mobileMenuClose) mobileMenuClose.addEventListener('click', () => setDrawerOpen(false));
  if (mobileOverlay) mobileOverlay.addEventListener('click', () => setDrawerOpen(false));
  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  /* ---------- 3. SCROLL PROGRESS BAR & BACK TO TOP ---------- */
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  function handleScrollChrome() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;

    if (backToTop) {
      const show = window.scrollY > 420;
      backToTop.classList.toggle('opacity-0', !show);
      backToTop.classList.toggle('pointer-events-none', !show);
      backToTop.classList.toggle('translate-y-3', !show);
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 4. ACTIVE NAVBAR SCROLLSPY ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const navSections = ['about', 'skills', 'projects', 'experience', 'certifications', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateScrollspy() {
    const scrollPos = window.scrollY + 150;
    let currentId = '';

    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom && navSections.length > 0) {
      currentId = navSections[navSections.length - 1].id;
    } else {
      for (const sec of navSections) {
        if (sec.offsetTop <= scrollPos) currentId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const active = currentId && link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', Boolean(active));
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      handleScrollChrome();
      updateScrollspy();
    },
    { passive: true }
  );
  handleScrollChrome();
  updateScrollspy();

  /* ---------- 5. SCROLL REVEAL ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );
    reveals.forEach((el) => obs.observe(el));
  }

  /* ---------- 6. TYPING TAGLINE ---------- */
  const typingEl = document.getElementById('typing-text');
  if (typingEl && !prefersReducedMotion) {
    const phrases = ['Python Developer', 'AI/ML & Generative AI', 'Data Analytics'];
    let pIdx = 0;
    let cIdx = phrases[0].length;
    let deleting = false;

    function tick() {
      const current = phrases[pIdx];
      if (!deleting) {
        typingEl.textContent = current.slice(0, cIdx);
        if (cIdx < current.length) {
          cIdx += 1;
          setTimeout(tick, 68);
        } else {
          deleting = true;
          setTimeout(tick, 1700);
        }
      } else {
        typingEl.textContent = current.slice(0, cIdx);
        if (cIdx > 0) {
          cIdx -= 1;
          setTimeout(tick, 38);
        } else {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
        }
      }
    }

    setTimeout(() => {
      deleting = true;
      tick();
    }, 1400);
  }

  /* ---------- 7. CONSTELLATION PARTICLE NETWORK ---------- */
  const canvas = document.getElementById('particle-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: null, y: null, radius: 135 };

    function getCount() {
      return Math.min(62, Math.max(24, Math.floor((window.innerWidth * window.innerHeight) / 26000)));
    }

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = getCount();
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.9,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    }

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    function drawNetwork() {
      ctx.clearRect(0, 0, width, height);
      const isDark = html.classList.contains('dark');
      const dotRgb = isDark ? '45, 212, 191' : '13, 148, 136';
      const lineRgb = isDark ? '56, 189, 248' : '2, 132, 199';
      const maxDist = 135;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRgb}, ${isDark ? 0.5 : 0.32})`;
        ctx.fill();

        // Connect nearby nodes
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.1);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Subtle interactive link to mouse cursor
        if (mouse.x !== null && mouse.y !== null) {
          const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (md < mouse.radius) {
            const mAlpha = (1 - md / mouse.radius) * (isDark ? 0.28 : 0.16);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${dotRgb}, ${mAlpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      window.requestAnimationFrame(drawNetwork);
    }

    resizeCanvas();
    drawNetwork();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 200);
    });
  }

  /* ---------- 8. SPOTLIGHT BORDER GLOW ON CARDS ---------- */
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener(
      'mousemove',
      (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });

  /* ---------- 9. INTERACTIVE DEVELOPER TERMINAL ---------- */
  const termOutput = document.getElementById('terminal-output');
  const termForm = document.getElementById('terminal-form');
  const termInput = document.getElementById('terminal-input');

  const TERM_COMMANDS = {
    help: 'Available commands: whoami, skills, projects, experience, education, contact, clear',
    whoami: 'Mrunali Dhopte — Final-year B.Tech CSE (Data Science) student at Suryodaya College of Engineering and Technology, Nagpur. Looking for entry-level opportunities in AI, data and software development.',
    skills: 'GenAI: Agentic AI Development, LLMs, Prompt Engineering, AI Tools, Semantic Search, Vector Embeddings, Knowledge Graphs | Programming: Python, C++, SQL, HTML, CSS | Data & ML: Pandas, NumPy, Microsoft Excel, Data Collection & Research, ML Fundamentals | Databases: PostgreSQL, MongoDB | Tools: Git & GitHub, NVIDIA Jetson Nano',
    projects: '1) Cognitive Storage System (CSS) — LLMs, semantic search, vector embeddings & knowledge graphs. 2) EduPredict (Personal Project) — ML student performance & early risk prediction with Python, Pandas, NumPy, PostgreSQL.',
    experience: '• Microsoft AI Internship Training Program — Nirmaan Organization (Jul 2026 – Dec 2026) | • Data Research & Analysis Intern — InAmigos Foundation (Oct 19 – Nov 1, 2026) | • Leadership: Co-Organizer & PR Head (Central India Hackathon), Vice President (DSSA), and more.',
    education: 'B.Tech, Computer Science – Data Science | Suryodaya College of Engineering and Technology, Nagpur | Sep 2023 – Jun 2027',
    contact: 'Email: mrunalidhopte300@gmail.com | GitHub: github.com/Mrunali-ux | LinkedIn: linkedin.com/in/mrunali-dhopte-944a181aa',
  };

  function runTerminalCommand(rawCmd) {
    if (!termOutput) return;
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      termOutput.innerHTML = '<p class="text-slate-400">Terminal cleared. Type <span class="text-accent-400">help</span> for commands.</p>';
      return;
    }

    const cmdLine = document.createElement('p');
    const prompt = document.createElement('span');
    prompt.className = 'text-accent-400';
    prompt.textContent = '$ ';
    const cmdText = document.createElement('span');
    cmdText.className = 'text-white';
    cmdText.textContent = cmd;
    cmdLine.append(prompt, cmdText);

    const resLine = document.createElement('p');
    resLine.className = 'pl-3 ' + (TERM_COMMANDS[cmd] ? 'text-slate-300' : 'text-rose-400');
    resLine.textContent = TERM_COMMANDS[cmd] || `Command not found: "${cmd}". Try "help".`;

    termOutput.append(cmdLine, resLine);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  if (termForm && termInput) {
    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runTerminalCommand(termInput.value);
      termInput.value = '';
    });
  }

  document.querySelectorAll('.term-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      runTerminalCommand(chip.dataset.cmd || '');
    });
  });

  /* ---------- 10. LIVE SKILL FILTER SEARCH ---------- */
  const skillSearch = document.getElementById('skill-search');
  const skillGroups = Array.from(document.querySelectorAll('.skill-group'));
  const skillEmpty = document.getElementById('skill-empty');

  if (skillSearch) {
    skillSearch.addEventListener('input', () => {
      const q = skillSearch.value.trim().toLowerCase();
      let anyVisible = false;

      skillGroups.forEach((group) => {
        const pills = Array.from(group.querySelectorAll('.skill-pill'));
        let groupMatches = 0;

        pills.forEach((pill) => {
          const match = !q || pill.textContent.toLowerCase().includes(q);
          pill.classList.toggle('hidden', !match);
          pill.classList.toggle('ring-1', Boolean(q && match));
          pill.classList.toggle('ring-accent-400', Boolean(q && match));
          if (match) groupMatches += 1;
        });

        group.classList.toggle('hidden', groupMatches === 0);
        if (groupMatches > 0) anyVisible = true;
      });

      if (skillEmpty) skillEmpty.classList.toggle('hidden', anyVisible);
    });
  }

  /* ---------- 11. PROJECT FILTER + DETAIL MODAL ---------- */
  const projectFilters = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('.project-card');

  projectFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      projectFilters.forEach((b) => b.classList.toggle('active', b === btn));
      projectCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  const PROJECT_DETAILS = {
    css: {
      title: 'Cognitive Storage System (CSS)',
      category: 'Generative AI',
      summary: 'Applies LLMs, semantic search, vector embeddings and knowledge graphs to retrieve files by meaning rather than keywords.',
      tags: ['LLMs', 'Semantic Search', 'Vector Embeddings', 'Knowledge Graphs'],
    },
    edupredict: {
      title: 'EduPredict: AI-Based Student Performance & Early Risk Prediction',
      category: 'Personal Project · Machine Learning',
      summary: 'An ML system that identifies at-risk students early.',
      tags: ['Python', 'Pandas', 'NumPy', 'PostgreSQL'],
    },
  };

  const projectModal = document.getElementById('project-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const closeProjectModalBtn = document.getElementById('close-project-modal');

  function openProjectModal(key) {
    const data = PROJECT_DETAILS[key];
    if (!data || !projectModal || !modalTitle || !modalBody) return;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = '';

    const badge = document.createElement('span');
    badge.className = 'inline-block px-2.5 py-1 rounded-full text-xs font-mono bg-accent-500/10 text-accent-600 dark:text-accent-300 border border-accent-500/20';
    badge.textContent = data.category;

    const desc = document.createElement('p');
    desc.textContent = data.summary;

    const label = document.createElement('p');
    label.className = 'font-mono text-xs uppercase tracking-wider text-slate-400 pt-2';
    label.textContent = 'Tech Stack';

    const tagRow = document.createElement('div');
    tagRow.className = 'flex flex-wrap gap-2';
    data.tags.forEach((tag) => {
      const t = document.createElement('span');
      t.className = 'px-2.5 py-1 rounded-md text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700';
      t.textContent = tag;
      tagRow.appendChild(t);
    });

    const repoNote = document.createElement('p');
    repoNote.className = 'pt-3 text-xs font-mono text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800';
    repoNote.textContent = 'GitHub repository link coming soon.';

    modalBody.append(badge, desc, label, tagRow, repoNote);
    projectModal.classList.remove('hidden');
    projectModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.add('hidden');
    projectModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-project-modal').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
  });
  if (closeProjectModalBtn) closeProjectModalBtn.addEventListener('click', closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  /* ---------- 12. EXPERIENCE TIMELINE FILTER ---------- */
  const expFilterBtns = document.querySelectorAll('[data-exp-filter]');
  const expItems = document.querySelectorAll('.exp-item');

  expFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.expFilter;
      expFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      expItems.forEach((item) => {
        const show = filter === 'all' || item.dataset.expType === filter;
        item.classList.toggle('hidden', !show);
      });
    });
  });

  /* ---------- 13. COPY EMAIL BUTTON ---------- */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      await copyEmailToClipboard();
      copyLabel.textContent = 'Copied';
      setTimeout(() => {
        copyLabel.textContent = 'Copy';
      }, 2000);
    });
  }

  /* ---------- 14. QUICK COMMAND PALETTE (Ctrl+K / Cmd+K) ---------- */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const cmdTrigger = document.getElementById('cmd-trigger');
  const mobileCmdBtn = document.getElementById('mobile-cmd-btn');

  const COMMANDS = [
    { label: 'Go to About', hint: 'section', action: () => (location.hash = '#about') },
    { label: 'Go to Technical Skills', hint: 'section', action: () => (location.hash = '#skills') },
    { label: 'Go to Featured Projects', hint: 'section', action: () => (location.hash = '#projects') },
    { label: 'Go to Experience', hint: 'section', action: () => (location.hash = '#experience') },
    { label: 'Go to Education', hint: 'section', action: () => (location.hash = '#education') },
    { label: 'Go to Certifications', hint: 'section', action: () => (location.hash = '#certifications') },
    { label: 'Go to Contact', hint: 'section', action: () => (location.hash = '#contact') },
    { label: 'Open Project: Cognitive Storage System', hint: 'modal', action: () => openProjectModal('css') },
    { label: 'Open Project: EduPredict', hint: 'modal', action: () => openProjectModal('edupredict') },
    { label: 'Toggle Light / Dark Theme', hint: 'theme', action: toggleTheme },
    { label: `Copy Email (${EMAIL})`, hint: 'action', action: copyEmailToClipboard },
    { label: 'Open GitHub Profile', hint: 'link', action: () => window.open('https://github.com/Mrunali-ux', '_blank', 'noopener,noreferrer') },
    { label: 'Open LinkedIn Profile', hint: 'link', action: () => window.open('https://www.linkedin.com/in/mrunali-dhopte-944a181aa', '_blank', 'noopener,noreferrer') },
  ];

  function renderCommands(query) {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    const q = (query || '').trim().toLowerCase();
    const filtered = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.includes(q));

    if (filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'px-3 py-4 text-center text-slate-500 text-xs font-mono';
      empty.textContent = 'No matching commands.';
      cmdList.appendChild(empty);
      return;
    }

    filtered.forEach((cmd) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-accent-500/10 hover:text-accent-700 dark:hover:text-accent-300 transition-colors';
      btn.innerHTML = `<span>${cmd.label}</span><span class="font-mono text-[10px] uppercase tracking-wider text-slate-400">${cmd.hint}</span>`;
      btn.addEventListener('click', () => {
        closeCmdPalette();
        cmd.action();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openCmdPalette() {
    if (!cmdModal || !cmdInput) return;
    setDrawerOpen(false);
    cmdModal.classList.remove('hidden');
    cmdModal.classList.add('flex');
    cmdInput.value = '';
    renderCommands('');
    setTimeout(() => cmdInput.focus(), 20);
  }

  function closeCmdPalette() {
    if (!cmdModal) return;
    cmdModal.classList.add('hidden');
    cmdModal.classList.remove('flex');
  }

  if (cmdTrigger) cmdTrigger.addEventListener('click', openCmdPalette);
  if (mobileCmdBtn) mobileCmdBtn.addEventListener('click', openCmdPalette);
  if (cmdInput) cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));
  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmdPalette();
    });
  }

  /* ---------- Global Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && !cmdModal.classList.contains('hidden')) closeCmdPalette();
      else openCmdPalette();
    } else if (e.key === 'Escape') {
      closeCmdPalette();
      closeProjectModal();
      setDrawerOpen(false);
    }
  });
})();