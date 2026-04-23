// Initialize Lucide Icons
lucide.createIcons();

// (Smooth scroll now handled by polish.js)
// (Form tabs removed — replaced by split card layout in sections.js)




// Ember Particle System for Hero Background
class EmberParticles {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        
        window.addEventListener('resize', () => this.resize());
        
        // Respect prefers-reduced-motion
        this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (!this.prefersReducedMotion) {
            this.initParticles(50); // 40-60 as requested
            this.animate();
        }
    }
    
    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }
    
    initParticles(count) {
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle());
        }
    }
    
    createParticle() {
        return {
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            size: Math.random() * 2 + 0.5,
            speedX: Math.random() * 0.5 - 0.25, // Subtle drift sideways
            speedY: Math.random() * -0.5 - 0.2, // Subtle drift upwards
            life: Math.random() * 100,
            maxLife: Math.random() * 200 + 100,
            opacity: Math.random() * 0.8 + 0.2
        };
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            let p = this.particles[i];
            
            // Move
            p.x += p.speedX;
            p.y += p.speedY;
            p.life++;
            
            // Fade out based on life
            let currentOpacity = p.opacity;
            if (p.life > p.maxLife * 0.8) {
                currentOpacity = p.opacity * (1 - (p.life - p.maxLife * 0.8) / (p.maxLife * 0.2));
            }
            
            // Draw
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            // Using ember primary color
            this.ctx.fillStyle = `rgba(255, 91, 31, ${Math.max(0, currentOpacity)})`; 
            this.ctx.fill();
            
            // Add subtle glow
            this.ctx.shadowBlur = p.size * 3;
            this.ctx.shadowColor = '#FF8A3D';
            
            // Reset particle if dead or out of bounds
            if (p.life > p.maxLife || p.y < -10) {
                this.particles[i] = this.createParticle();
                this.particles[i].y = this.height + 10; // Reset at bottom
            }
        }
    }
}

// Hero Animations
function initHeroAnimations() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
        // Fallback: just show text
        gsap.set(".word-split", { opacity: 1, y: 0 });
        gsap.set(".fade-up-hero", { opacity: 1, y: 0 });
        return;
    }
    
    // Initial entrance animation
    const tl = gsap.timeline();
    
    // Set initial states for elements not handled by CSS classes
    gsap.set(".fade-up-hero", { opacity: 0, y: 30 });
    
    tl.to(".word-split", {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.2
    })
    .to(".fade-up-hero", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out"
    }, "-=0.6");
    
    // Parallax scroll effect
    if (typeof ScrollTrigger !== 'undefined') {
        gsap.to(".hero-content", {
            y: 100,
            opacity: 0,
            scale: 0.95,
            ease: "none",
            scrollTrigger: {
                trigger: ".section-hero",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });
        
        gsap.to("#hero-embers-canvas", {
            y: 200,
            ease: "none",
            scrollTrigger: {
                trigger: ".section-hero",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new EmberParticles('hero-embers-canvas');
    initHeroAnimations();
    
    // Initialize D3 map if map.js is loaded and the container exists
    if (typeof initMap === 'function' && document.getElementById('globe-container')) {
        initMap();
    }
});
