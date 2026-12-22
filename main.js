/* ============================================================
   MAYUR MORE — Executive Portfolio JS
   Exact Antigravity Organic Radial Dash Ripple + Interactive UI
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    initAntigravityRipple();
    initProfile3DEmblem();
    initNavbarAndDrawer();
    initRoleTabs();
    initExperienceFilters();
    initCertFilters();
    initCopyButtons();
});

function initProfile3DEmblem() {
    const stage = document.getElementById('profile3dStage');
    const card = document.getElementById('profile3dCard');
    if (!stage || !card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const applyTilt = (clientX, clientY) => {
        const rect = stage.getBoundingClientRect();
        const x = (clientX - rect.left) / rect.width;
        const y = (clientY - rect.top) / rect.height;
        const clampedX = Math.max(0, Math.min(1, x));
        const clampedY = Math.max(0, Math.min(1, y));
        const rotateY = (clampedX - 0.5) * 24;
        const rotateX = (0.5 - clampedY) * 20;
        card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
        card.style.setProperty('--glare-x', `${(clampedX * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(clampedY * 100).toFixed(1)}%`);
    };

    const resetTilt = () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };

    stage.addEventListener('mousemove', (e) => applyTilt(e.clientX, e.clientY), { passive: true });
    stage.addEventListener('mouseleave', resetTilt);
    stage.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
            applyTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });
    stage.addEventListener('touchend', resetTilt);
}

function initAntigravityRipple() {
    const canvas = document.getElementById('antigravity-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PALETTE = [
        [41, 98, 255],
        [123, 97, 255],
        [234, 67, 53],
        [255, 109, 0],
        [251, 188, 4],
    ];

    function sampleSpectrum(t) {
        const wrapped = ((t % 1) + 1) % 1;
        const scaled = wrapped * PALETTE.length;
        const idx = Math.floor(scaled) % PALETTE.length;
        const next = (idx + 1) % PALETTE.length;
        const f = scaled - Math.floor(scaled);
        const c0 = PALETTE[idx];
        const c1 = PALETTE[next];
        return [
            Math.round(c0[0] + (c1[0] - c0[0]) * f),
            Math.round(c0[1] + (c1[1] - c0[1]) * f),
            Math.round(c0[2] + (c1[2] - c0[2]) * f),
        ];
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    const center = { x: 0, y: 0 };
    const target = { x: 0, y: 0, hasPointer: false };
    let lastTime = performance.now();
    let elapsed = 0;

    function buildField() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (!target.hasPointer) {
            center.x = target.x = width * 0.62;
            center.y = target.y = height * 0.44;
        }

        const isMobile = width < 768;
        const cell = isMobile ? 32 : 27;
        const cols = Math.ceil(width / cell) + 2;
        const rows = Math.ceil(height / cell) + 2;

        particles = [];
        let seed = 1337;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };

        for (let r = -1; r < rows; r++) {
            for (let c = -1; c < cols; c++) {
                particles.push({
                    ox: (c + 0.15 + rand() * 0.7) * cell,
                    oy: (r + 0.15 + rand() * 0.7) * cell,
                    phase: rand() * Math.PI * 2,
                    speed: 0.45 + rand() * 0.65,
                    sizeBias: 0.8 + rand() * 0.45,
                });
            }
        }
    }

    buildField();

    let resizeTimer;
    const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildField, 160);
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    window.addEventListener('mousemove', (e) => {
        target.x = e.clientX;
        target.y = e.clientY;
        target.hasPointer = true;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
            target.x = e.touches[0].clientX;
            target.y = e.touches[0].clientY;
            target.hasPointer = true;
        }
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
        target.hasPointer = false;
    });

    function render(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        elapsed += dt;

        ctx.clearRect(0, 0, width, height);
        const isMobile = width < 768;

        const driftX = width * (0.5 + 0.22 * Math.sin(elapsed * 0.25));
        const driftY = height * (0.48 + 0.16 * Math.cos(elapsed * 0.21));
        const goalX = target.hasPointer ? target.x : driftX;
        const goalY = target.hasPointer ? target.y : driftY;
        const follow = target.hasPointer ? 0.08 : 0.035;
        center.x += (goalX - center.x) * follow;
        center.y += (goalY - center.y) * follow;

        const maxRadius = isMobile ? Math.min(width, height) * 0.78 : Math.min(width, height) * 0.64;
        const innerHole = isMobile ? 28 : 54;
        const colorShift = elapsed * 0.04;
        const twoPi = Math.PI * 2;
        const activeGrains = [];

        ctx.fillStyle = 'rgba(148, 163, 184, 0.10)';
        ctx.beginPath();

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const px = p.ox + Math.sin(elapsed * p.speed + p.phase) * 3.5;
            const py = p.oy + Math.cos(elapsed * p.speed * 0.85 + p.phase) * 3.5;

            const dx = px - center.x;
            const dy = py - center.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 1 || dist > maxRadius * 1.18) {
                ctx.rect(px - 0.6, py - 0.6, 1.2, 1.2);
                continue;
            }

            const angle = Math.atan2(dy, dx);
            const lobeWarp = 1 + 0.14 * Math.sin(angle * 3 + elapsed * 0.65) + 0.08 * Math.cos(angle * 2 - elapsed * 0.5);
            const norm = dist / (maxRadius * lobeWarp);

            let intensity = 0;
            if (dist < innerHole) {
                const holeT = Math.max(0, (dist - innerHole * 0.32) / (innerHole * 0.68));
                intensity = holeT * holeT * 0.7;
            } else if (norm < 1.0) {
                intensity = Math.pow(1 - norm, 0.65);
            }

            if (intensity <= 0.04) {
                ctx.rect(px - 0.6, py - 0.6, 1.2, 1.2);
                continue;
            }

            const blastWave = 0.5 + 0.5 * Math.sin(dist * 0.017 - elapsed * 2.4);
            const eff = Math.max(0, Math.min(1, intensity * (0.65 + blastWave * 0.5)));
            const push = eff * (isMobile ? (10 + blastWave * 14) : (16 + blastWave * 28));
            const swirl = eff * 0.2 * Math.sin(elapsed * 1.2 + dist * 0.01);
            const ux = dx / dist;
            const uy = dy / dist;
            const rotAngle = angle + swirl;

            activeGrains.push({
                x: px + ux * push,
                y: py + uy * push,
                rx: Math.cos(rotAngle),
                ry: Math.sin(rotAngle),
                eff,
                angle,
                bias: p.sizeBias,
            });
        }
        ctx.fill();

        ctx.lineCap = 'round';
        for (let i = 0; i < activeGrains.length; i++) {
            const d = activeGrains[i];
            const spectrumT = (d.angle / twoPi + 0.5) + colorShift;
            const [r, g, b] = sampleSpectrum(spectrumT);
            const alpha = (0.09 + d.eff * 0.34).toFixed(3);
            const halfLen = (0.65 + d.eff * (isMobile ? 1.1 : 1.45)) * d.bias;
            const thickness = (1.15 + d.eff * 0.7) * d.bias;

            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.lineWidth = thickness;
            ctx.beginPath();
            ctx.moveTo(d.x - d.rx * halfLen, d.y - d.ry * halfLen);
            ctx.lineTo(d.x + d.rx * halfLen, d.y + d.ry * halfLen);
            ctx.stroke();
        }

        if (!prefersReducedMotion) {
            requestAnimationFrame(render);
        }
    }

    if (!prefersReducedMotion) {
        requestAnimationFrame(render);
    } else {
        render(performance.now());
    }
}

function initNavbarAndDrawer() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('mobileToggle');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        if (!navbar) return;
        if (window.scrollY > 40) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    }, { passive: true });

    if (!toggle || !navLinks) return;

    const closeMenu = () => {
        navLinks.classList.remove('open');
        if (navbar) navbar.classList.remove('menu-open');
        toggle.innerHTML = '☰';
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    };

    const openMenu = () => {
        navLinks.classList.add('open');
        if (navbar) navbar.classList.add('menu-open');
        toggle.innerHTML = '✕';
        toggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    };

    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (navLinks.classList.contains('open')) closeMenu();
        else openMenu();
    });

    navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
    });
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024 && navLinks.classList.contains('open')) closeMenu();
    }, { passive: true });
}

function initRoleTabs() {
    const buttons = document.querySelectorAll('[data-role-tab]');
    const panels = document.querySelectorAll('[data-role-panel]');
    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-role-tab');
            buttons.forEach((b) => b.classList.toggle('active', b === btn));
            panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-role-panel') === target));
        });
    });
}

function initExperienceFilters() {
    const buttons = document.querySelectorAll('[data-exp-filter]');
    const items = document.querySelectorAll('.timeline-item[data-exp-cat]');
    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-exp-filter');
            buttons.forEach((b) => b.classList.toggle('active', b === btn));
            items.forEach((item) => {
                const cats = (item.getAttribute('data-exp-cat') || '').split(',');
                const show = filter === 'all' || cats.includes(filter);
                item.classList.toggle('hidden', !show);
            });
        });
    });
}

function initCertFilters() {
    const buttons = document.querySelectorAll('[data-cert-filter]');
    const items = document.querySelectorAll('.cert-card[data-cert-cat]');
    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-cert-filter');
            buttons.forEach((b) => b.classList.toggle('active', b === btn));
            items.forEach((item) => {
                const cats = (item.getAttribute('data-cert-cat') || '').split(',');
                const show = filter === 'all' || cats.includes(filter);
                item.classList.toggle('hidden', !show);
            });
        });
    });
}

function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-copy') || '';
            navigator.clipboard.writeText(val).then(() => {
                const orig = btn.textContent;
                btn.textContent = 'Copied ✓';
                setTimeout(() => { btn.textContent = orig; }, 2000);
            });
        });
    });
}
