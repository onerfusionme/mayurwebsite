(() => {
  'use strict';

  // Google Antigravity-inspired interactive floating particle canvas
  const canvas = document.getElementById('antigravity-canvas');
  const hero = document.querySelector('.hero');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && hero && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    const palette = [
      'rgba(66, 133, 244, 0.55)',   // Google Blue
      'rgba(94, 151, 246, 0.45)',   // Soft Sky Blue
      'rgba(52, 168, 83, 0.42)',    // Emerald Teal
      'rgba(234, 67, 53, 0.34)',    // Subtle Coral
      'rgba(251, 188, 4, 0.44)',    // Warm Amber
      'rgba(100, 116, 139, 0.28)'   // Cool Slate
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const createParticles = () => {
      const count = Math.min(95, Math.max(40, Math.floor((width * height) / 11500)));
      particles = Array.from({ length: count }, () => {
        const isCapsule = Math.random() > 0.62;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.28 - 0.06,
          size: isCapsule ? Math.random() * 2.2 + 1.8 : Math.random() * 2.4 + 1.2,
          length: isCapsule ? Math.random() * 6 + 4 : 0,
          angle: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.008,
          color: palette[Math.floor(Math.random() * palette.length)],
          isCapsule
        };
      });
    };

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });

    hero.addEventListener('pointerleave', () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const step = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const radius = 140;
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (radius - dist) / radius;
            p.vx += (dx / dist) * force * 0.08;
            p.vy += (dy / dist) * force * 0.08;
          }
        }

        // Gentle damping back to weightless drift
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        // Soft wrap edges
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;
        if (p.y < -16) p.y = height + 16;
        if (p.y > height + 16) p.y = -16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (p.isCapsule) {
          const r = p.size / 2;
          const w = p.length;
          ctx.beginPath();
          ctx.roundRect(-w / 2, -r, w, p.size, r);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      window.requestAnimationFrame(step);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.requestAnimationFrame(step);
  }

  // Sticky header elevation
  const header = document.getElementById('site-header');
  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  // Mobile navigation drawer
  const menuToggle = document.getElementById('mobile-menu-button');
  const mobileDrawer = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  const setMenuState = (isOpen) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    if (menuIconOpen && menuIconClose) {
      menuIconOpen.style.display = isOpen ? 'none' : 'block';
      menuIconClose.style.display = isOpen ? 'block' : 'none';
    }
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setMenuState(!mobileDrawer.classList.contains('open'));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  // Multi-Hat Role Lens Tabs
  const roleTabs = Array.from(document.querySelectorAll('.role-tab'));
  const rolePanels = Array.from(document.querySelectorAll('.role-panel'));

  roleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-role-target');
      roleTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      rolePanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === targetId);
      });
    });
  });

  // Active nav link highlighting on scroll
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const sectionIds = navLinks
    .map((link) => link.getAttribute('href'))
    .filter((href) => href && href.startsWith('#'))
    .map((href) => href.slice(1));

  if ('IntersectionObserver' in window && sectionIds.length) {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
            });
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // Filter groups (Experience & Certifications)
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const targetSelector = group.getAttribute('data-filter-target');
    if (!targetSelector) return;
    const items = Array.from(document.querySelectorAll(targetSelector));
    const buttons = Array.from(group.querySelectorAll('.filter-btn'));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        buttons.forEach((b) => {
          const isSelected = b === btn;
          b.classList.toggle('active', isSelected);
          b.setAttribute('aria-pressed', String(isSelected));
        });
        items.forEach((item) => {
          const categories = (item.getAttribute('data-category') || '').split(/\s+/);
          item.classList.toggle('hidden-item', !(filter === 'all' || categories.includes(filter)));
        });
      });
    });
  });

  // One-click email copy + toast notification
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  };

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${value} to clipboard`);
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`Copied ${value} to clipboard`);
      }
    });
  });

  // Subtle scroll-reveal animations
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReduced && 'IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // Dynamic copyright year
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
