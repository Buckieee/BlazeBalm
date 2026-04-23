// polish.js — Nav, intro, smooth scroll, progress bar, custom cursor, mobile menu

(function() {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ═══════════════════════════════════
    // INTRO ANIMATION (first load only)
    // ═══════════════════════════════════
    function runIntro() {
        const overlay = document.getElementById('intro-overlay');
        if (!overlay) return Promise.resolve();
        if (prefersReducedMotion || sessionStorage.getItem('bb_intro_done') || window.location.hash) {
            overlay.remove();
            return Promise.resolve();
        }
        return new Promise(resolve => {
            const logo = overlay.querySelector('.intro-logo');
            // Phase 1: fade in logo
            setTimeout(() => logo.classList.add('show'), 100);
            // Phase 2: shrink + fade
            setTimeout(() => logo.classList.add('shrink'), 500);
            // Phase 3: remove overlay
            setTimeout(() => {
                overlay.classList.add('done');
                sessionStorage.setItem('bb_intro_done', '1');
                setTimeout(() => overlay.remove(), 400);
                resolve();
            }, 800);
        });
    }

    // ═══════════════════════════════════
    // LENIS SMOOTH SCROLL
    // ═══════════════════════════════════
    let lenisInstance = null;
    function initLenis() {
        if (prefersReducedMotion || typeof Lenis === 'undefined') return;
        lenisInstance = new Lenis({
            duration: 1.2,
            easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            smoothWheel: true,
        });
        function raf(time) {
            lenisInstance.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
        // Tell GSAP ScrollTrigger about Lenis
        if (typeof ScrollTrigger !== 'undefined') {
            lenisInstance.on('scroll', ScrollTrigger.update);
        }
    }

    // ═══════════════════════════════════
    // SCROLL PROGRESS BAR
    // ═══════════════════════════════════
    function initProgressBar() {
        const bar = document.getElementById('scroll-progress');
        if (!bar) return;
        function update() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            bar.style.width = pct + '%';
        }
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    // ═══════════════════════════════════
    // STICKY NAV (show after 80vh)
    // ═══════════════════════════════════
    function initNav() {
        const nav = document.getElementById('site-nav');
        if (!nav) return;
        const threshold = window.innerHeight * 0.8;
        function check() {
            if (window.scrollY > threshold) {
                nav.classList.add('visible');
            } else {
                nav.classList.remove('visible');
            }
        }
        window.addEventListener('scroll', check, { passive: true });
        check();
    }

    // ═══════════════════════════════════
    // SMOOTH SCROLL LINKS (with -80px offset)
    // ═══════════════════════════════════
    function initSmoothScroll() {
        document.addEventListener('click', function(e) {
            const link = e.target.closest('a[href^="#"]');
            if (!link) return;
            const id = link.getAttribute('href');
            if (id === '#') return;
            const el = document.querySelector(id);
            if (!el) return;
            e.preventDefault();
            const top = el.getBoundingClientRect().top + window.scrollY - 80;
            if (lenisInstance) {
                lenisInstance.scrollTo(top, { duration: 1.2 });
            } else {
                window.scrollTo({ top, behavior: 'smooth' });
            }
            // Close mobile menu if open
            closeMobileMenu();
        });
    }

    // ═══════════════════════════════════
    // MOBILE MENU
    // ═══════════════════════════════════
    function initMobileMenu() {
        const btn = document.getElementById('nav-hamburger');
        const menu = document.getElementById('mobile-menu');
        if (!btn || !menu) return;

        btn.addEventListener('click', () => {
            const isOpen = !menu.hidden;
            if (isOpen) {
                closeMobileMenu();
            } else {
                menu.hidden = false;
                btn.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
                // Stagger links
                const links = menu.querySelector('.mobile-links');
                setTimeout(() => {
                    links.classList.add('stagger-in');
                    const items = links.querySelectorAll('li');
                    items.forEach((li, i) => {
                        li.style.transitionDelay = (i * 80) + 'ms';
                    });
                }, 50);
            }
        });
    }

    function closeMobileMenu() {
        const btn = document.getElementById('nav-hamburger');
        const menu = document.getElementById('mobile-menu');
        if (!btn || !menu) return;
        menu.hidden = true;
        btn.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        const links = menu.querySelector('.mobile-links');
        if (links) {
            links.classList.remove('stagger-in');
            links.querySelectorAll('li').forEach(li => li.style.transitionDelay = '');
        }
    }

    // ═══════════════════════════════════
    // CUSTOM CURSOR
    // ═══════════════════════════════════
    function initCursor() {
        const cursor = document.getElementById('custom-cursor');
        if (!cursor) return;
        // Only on fine pointer (non-touch)
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        let cx = -100, cy = -100;
        document.addEventListener('mousemove', e => {
            cx = e.clientX;
            cy = e.clientY;
        }, { passive: true });

        function render() {
            cursor.style.transform = `translate(${cx - 6}px, ${cy - 6}px)`;
            requestAnimationFrame(render);
        }
        requestAnimationFrame(render);

        // Scale up on interactive elements
        const interactives = 'a, button, input, select, textarea, [role="button"], .btn, .hiw-card, .wl-card, .partner-logo';
        document.addEventListener('mouseover', e => {
            if (e.target.closest(interactives)) cursor.classList.add('active');
        });
        document.addEventListener('mouseout', e => {
            if (e.target.closest(interactives)) cursor.classList.remove('active');
        });
    }

    // ═══════════════════════════════════
    // BOOT
    // ═══════════════════════════════════
    document.addEventListener('DOMContentLoaded', async () => {
        await runIntro();
        initLenis();
        initProgressBar();
        initNav();
        initSmoothScroll();
        initMobileMenu();
        initCursor();
    });
})();
