// scroll-scenes.js
// Handles GSAP ScrollTrigger animations
document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);
    
    // Check for reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (!prefersReducedMotion) {
        initRealitySequence();
        initFadeUps();
    } else {
        // Fallback for reduced motion (just show everything normally)
        gsap.set(".reality-step", { opacity: 1, visibility: "visible", position: "relative", transform: "none", marginBottom: "4rem" });
        gsap.set(".reality-pin-container", { height: "auto", padding: "4rem 0" });
        gsap.set(".fade-up", { opacity: 1, y: 0 });
        document.getElementById("stat-ignite").textContent = "90";
        document.getElementById("stat-distance").textContent = "17";
        document.querySelector(".lifecycle-flow").classList.add("active");
        
        // Static numbers for fallback
        document.querySelectorAll('.counter').forEach(counter => {
            counter.textContent = counter.getAttribute('data-target');
        });
    }
});

function initFadeUps() {
    gsap.utils.toArray('.fade-up').forEach(element => {
        gsap.fromTo(element, 
            { opacity: 0, y: 40 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 0.8, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: element,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });
    
    // Lifecycle line animation trigger
    ScrollTrigger.create({
        trigger: ".lifecycle-flow",
        start: "top 60%",
        onEnter: () => document.querySelector(".lifecycle-flow").classList.add("active")
    });
    
    // Number counters
    gsap.utils.toArray('.counter').forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        ScrollTrigger.create({
            trigger: counter,
            start: "top 90%",
            once: true,
            onEnter: () => {
                gsap.to({ val: 0 }, {
                    val: target,
                    duration: 2,
                    ease: "power1.out",
                    onUpdate: function() {
                        counter.textContent = Math.floor(this.targets()[0].val);
                    }
                });
            }
        });
    });
}

function initRealitySequence() {
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".section-reality",
            start: "top top",
            end: "+=500%",
            pin: true,
            scrub: 1,
        }
    });

    // Step 1: "Most homes don't burn from the fire front."
    tl.to(".reality-step.step-1", { autoAlpha: 1, duration: 1 })
      .to(".reality-step.step-1", { autoAlpha: 0, duration: 1, delay: 1 })

    // Step 2: "They burn from embers you never see coming."
      .to(".reality-step.step-2", { autoAlpha: 1, duration: 1 })
      .to(".reality-ember-storm", { opacity: 1, duration: 1 }, "<")
      .to(".reality-step.step-2", { autoAlpha: 0, duration: 1, delay: 1.5 })

    // Step 3: 90%
      .to(".reality-step.step-3", { autoAlpha: 1, duration: 0.5 })
      .to({ val: 0 }, {
          val: 90,
          duration: 2,
          ease: "power2.out",
          onUpdate: function() {
              const el = document.getElementById("stat-ignite");
              if (el) el.textContent = Math.floor(this.targets()[0].val);
          }
      }, "<")
      .to(".reality-step.step-3", { autoAlpha: 0, duration: 1, delay: 1 })

    // Step 4: 17km
      .to(".reality-step.step-4", { autoAlpha: 1, duration: 0.5 })
      .to({ val: 0 }, {
          val: 17,
          duration: 2,
          ease: "power2.out",
          onUpdate: function() {
              const el = document.getElementById("stat-ember-dist");
              if (el) el.textContent = Math.floor(this.targets()[0].val);
          }
      }, "<")
      .to(".reality-step.step-4", { autoAlpha: 0, duration: 1, delay: 1 })

    // Step 5: $40B
      .to(".reality-step.step-5", { autoAlpha: 1, duration: 0.5 })
      .to({ val: 0 }, {
          val: 40,
          duration: 2,
          ease: "power2.out",
          onUpdate: function() {
              const el = document.getElementById("stat-losses");
              if (el) el.textContent = Math.floor(this.targets()[0].val);
          }
      }, "<")
      .to(".reality-step.step-5", { autoAlpha: 0, duration: 1, delay: 1 })
      .to(".reality-ember-storm", { opacity: 0, duration: 1 }, "<");
}
