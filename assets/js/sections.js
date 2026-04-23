// sections.js — Interactions for Sections 2, 5, 6, 7, 8, 9, 10

document.addEventListener('DOMContentLoaded', () => {

    // ═══════════════════════════════════
    // SECTION 2: Reality embers canvas
    // ═══════════════════════════════════
    const rc = document.getElementById('reality-embers-canvas');
    if (rc) {
        const ctx = rc.getContext('2d');
        let W, H, embers = [];
        function resize() {
            W = rc.parentElement.clientWidth;
            H = rc.parentElement.clientHeight;
            rc.width = W; rc.height = H;
        }
        resize();
        window.addEventListener('resize', resize);
        for (let i = 0; i < 60; i++) {
            embers.push({
                x: Math.random() * 2000, y: Math.random() * 1200,
                r: Math.random() * 2 + 0.5, vx: Math.random() * 0.8 + 0.3,
                vy: (Math.random() - 0.5) * 0.3, a: Math.random() * 0.6 + 0.2
            });
        }
        function drawEmbers() {
            ctx.clearRect(0, 0, W, H);
            embers.forEach(e => {
                e.x += e.vx;
                e.y += e.vy + Math.sin(e.x * 0.005) * 0.15;
                if (e.x > W + 10) { e.x = -10; e.y = Math.random() * H; }
                if (e.y < -10 || e.y > H + 10) e.y = Math.random() * H;
                ctx.beginPath();
                ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 91, 31, ${e.a})`;
                ctx.fill();
            });
            requestAnimationFrame(drawEmbers);
        }
        drawEmbers();
    }

    // ═══════════════════════════════════
    // SECTION 5: HIW card stagger reveal
    // ═══════════════════════════════════
    const hiwObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.delay || 0);
                setTimeout(() => entry.target.classList.add('visible'), delay);
                hiwObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('.hiw-reveal').forEach(el => hiwObserver.observe(el));

    // ═══════════════════════════════════
    // SECTION 6: Comparison row stagger
    // ═══════════════════════════════════
    const compObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const rows = entry.target.querySelectorAll('.comp-row');
                rows.forEach((row, i) => {
                    setTimeout(() => row.classList.add('visible'), i * 80);
                });
                compObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    const compPanel = document.querySelector('.comparison-panel');
    if (compPanel) compObserver.observe(compPanel);

    // ═══════════════════════════════════
    // SECTION 7: Flow timeline animation
    // ═══════════════════════════════════
    const flowLine = document.getElementById('flow-line-el');
    const flowSvg = document.querySelector('.flow-svg-path');
    const flowStages = document.querySelectorAll('.fs-reveal');
    if (flowLine && flowStages.length) {
        const flowObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Animate CSS line
                    flowLine.classList.add('active');
                    // Animate SVG path (the green line)
                    if (flowSvg) flowSvg.classList.add('drawn');
                    // Stagger stages with icon pulse
                    flowStages.forEach((s, i) => {
                        setTimeout(() => s.classList.add('visible'), 400 + i * 350);
                    });
                    flowObs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        flowObs.observe(document.querySelector('.flow-timeline'));
    }

    // ═══════════════════════════════════
    // SECTION 8: Number counters (ease-out-expo, 1800ms)
    // ═══════════════════════════════════
    function animateCounter(el, target, duration) {
        const start = performance.now();
        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // ease-out-expo
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            el.textContent = Math.floor(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    const numObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                const numEl = entry.target.querySelector('.ns-num');
                if (numEl) {
                    const target = parseFloat(numEl.dataset.target);
                    animateCounter(numEl, target, 1800);
                }
                numObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    document.querySelectorAll('.ns-reveal').forEach(el => numObserver.observe(el));

    // ═══════════════════════════════════
    // SECTION 9: Form handling
    // ═══════════════════════════════════
    const homeForm = document.getElementById('form-homeowner');
    const pilotForm = document.getElementById('form-pilot');

    if (homeForm) {
        homeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!homeForm.checkValidity()) {
                homeForm.reportValidity();
                return;
            }
            const data = {
                email: document.getElementById('wl-email')?.value,
                postcode: document.getElementById('wl-postcode')?.value,
                country: document.getElementById('wl-country')?.value
            };
            try {
                // POST to /api/waitlist — backend endpoint needs wiring
                // await fetch('/api/waitlist', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
                console.log('Waitlist submission (stub):', data);
            } catch(err) {
                console.warn('Waitlist endpoint not wired:', err);
            }
            homeForm.style.display = 'none';
            document.getElementById('wl-success').hidden = false;
        });
    }

    if (pilotForm) {
        pilotForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!pilotForm.checkValidity()) {
                pilotForm.reportValidity();
                return;
            }
            const data = {
                name: document.getElementById('pl-name')?.value,
                org: document.getElementById('pl-org')?.value,
                role: document.getElementById('pl-role')?.value,
                email: document.getElementById('pl-email')?.value,
                type: document.getElementById('pl-type')?.value,
                units: document.getElementById('pl-units')?.value
            };
            try {
                // POST to /api/pilot — backend endpoint needs wiring
                // await fetch('/api/pilot', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
                console.log('Pilot submission (stub):', data);
            } catch(err) {
                console.warn('Pilot endpoint not wired:', err);
            }
            pilotForm.style.display = 'none';
            document.getElementById('pl-success').hidden = false;
        });
    }
});
