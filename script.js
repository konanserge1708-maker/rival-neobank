/* =========================================================================
   RIVAL — Interactive landing page logic
   ========================================================================= */

(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------
       1. Cursor glow follower
       ------------------------------------------------------------------ */
    const cursor = document.getElementById('cursorGlow');
    if (cursor && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        let mx = window.innerWidth / 2;
        let my = window.innerHeight / 2;
        let cx = mx, cy = my;

        document.addEventListener('mousemove', (e) => {
            mx = e.clientX;
            my = e.clientY;
        }, { passive: true });

        document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
        document.addEventListener('mouseenter', () => cursor.style.opacity = '1');

        const lerp = () => {
            cx += (mx - cx) * 0.12;
            cy += (my - cy) * 0.12;
            cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(lerp);
        };
        lerp();
    } else if (cursor) {
        cursor.style.display = 'none';
    }

    /* ------------------------------------------------------------------
       2. Navbar — scroll state
       ------------------------------------------------------------------ */
    const navbar = document.getElementById('navbar');
    if (navbar) {
        const onScroll = () => {
            if (window.scrollY > 30) navbar.classList.add('scrolled');
            else navbar.classList.remove('scrolled');
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ------------------------------------------------------------------
       3. Mobile burger
       ------------------------------------------------------------------ */
    const burger = document.getElementById('navBurger');
    const navLinks = document.querySelector('.nav-links');
    if (burger && navLinks) {
        burger.addEventListener('click', () => {
            const open = navLinks.classList.toggle('is-open');
            burger.classList.toggle('is-active', open);
            if (open) {
                navLinks.style.cssText = `
                    display: flex;
                    position: absolute;
                    top: calc(100% + 12px);
                    left: 0; right: 0;
                    flex-direction: column;
                    gap: 8px;
                    padding: 18px;
                    background: rgba(255,255,255,0.95);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255,255,255,0.6);
                    border-radius: 22px;
                    box-shadow: 0 14px 40px rgba(2,44,34,0.1);
                `;
            } else {
                navLinks.style.cssText = '';
            }
        });

        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                navLinks.classList.remove('is-open');
                burger.classList.remove('is-active');
                navLinks.style.cssText = '';
            });
        });
    }

    /* ------------------------------------------------------------------
       4. Reveal on scroll (Intersection Observer)
       ------------------------------------------------------------------ */
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const delay = parseInt(target.dataset.delay || (i % 4) * 80, 10);
                    setTimeout(() => target.classList.add('is-visible'), delay);
                    io.unobserve(target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('is-visible'));
    }

    /* ------------------------------------------------------------------
       5. Animated number counters in hero stats
       ------------------------------------------------------------------ */
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
        const animate = (el) => {
            const target = parseFloat(el.dataset.count);
            const duration = 1600;
            const decimals = (el.dataset.count.split('.')[1] || '').length;
            const start = performance.now();

            const tick = (now) => {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                const value = target * eased;
                el.textContent = decimals ? value.toFixed(decimals) : Math.floor(value).toString();
                if (t < 1) requestAnimationFrame(tick);
                else el.textContent = decimals ? target.toFixed(decimals) : target.toString();
            };
            requestAnimationFrame(tick);
        };

        const counterObs = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    animate(e.target);
                    counterObs.unobserve(e.target);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(el => counterObs.observe(el));
    } else {
        counters.forEach(el => el.textContent = el.dataset.count);
    }

    /* ------------------------------------------------------------------
       6. Hero card stack — 3D tilt + parallax on mouse move
       ------------------------------------------------------------------ */
    const cardsStack = document.getElementById('cardsStack');
    if (cardsStack && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        const cards = cardsStack.querySelectorAll('.hero-card');
        const baseTransforms = {
            'hero-card--back':  'translate(-90px, -120px) rotate(-12deg) scale(0.92)',
            'hero-card--mid':   'translate(0, -30px) rotate(-3deg)',
            'hero-card--front': 'translate(80px, 80px) rotate(7deg)',
        };

        let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

        cardsStack.addEventListener('mousemove', (e) => {
            const rect = cardsStack.getBoundingClientRect();
            targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        });

        cardsStack.addEventListener('mouseleave', () => {
            targetX = 0; targetY = 0;
        });

        const update = () => {
            currentX += (targetX - currentX) * 0.08;
            currentY += (targetY - currentY) * 0.08;

            cards.forEach((card, idx) => {
                const depth = (idx + 1) * 6;
                const rotY = currentX * 8 + (idx - 1) * 2;
                const rotX = -currentY * 8;
                const tx = currentX * depth;
                const ty = currentY * depth;
                const baseClass = card.classList[1];
                const base = baseTransforms[baseClass] || '';
                card.style.transform = `${base} translate3d(${tx}px, ${ty}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
            });

            requestAnimationFrame(update);
        };
        update();
    }

    /* ------------------------------------------------------------------
       7. Tier cards (showcase) — hover tilt + click-to-flip
       ------------------------------------------------------------------ */
    const tierItems = document.querySelectorAll('.card-tier-item');

    /* Click / keyboard flip — works for all input modes */
    tierItems.forEach(item => {
        const card = item.querySelector('.tier-card');
        if (!card) return;

        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', 'Tap to flip the card and see the back');

        const flip = () => card.classList.toggle('is-flipped');
        card.addEventListener('click', flip);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                flip();
            }
        });
    });

    /* Tilt + lift — pointer-fine only */
    if (tierItems.length && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        tierItems.forEach(item => {
            const card = item.querySelector('.tier-card');
            if (!card) return;

            item.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                // Clamp into [0,1] so hovering the description below stays calm
                const cx = Math.min(1, Math.max(0, x));
                const cy = Math.min(1, Math.max(0, y));
                const rotY = (cx - 0.5) * 16;
                const rotX = -(cy - 0.5) * 16;
                card.style.transform =
                    `perspective(900px) ` +
                    `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) ` +
                    `translateY(-10px) scale(1.04)`;
            });

            item.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    /* ------------------------------------------------------------------
       8. Feature card spotlight (radial gradient follows cursor)
       ------------------------------------------------------------------ */
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * 100;
            const my = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mx', `${mx}%`);
            card.style.setProperty('--my', `${my}%`);
        });
    });

    /* ------------------------------------------------------------------
       9. Subtle parallax on elements with [data-parallax]
       ------------------------------------------------------------------ */
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (parallaxEls.length && !reduceMotion) {
        let ticking = false;

        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    parallaxEls.forEach(el => {
                        const speed = parseFloat(el.dataset.parallax) || 0.05;
                        const rect = el.getBoundingClientRect();
                        const center = rect.top + rect.height / 2 - window.innerHeight / 2;
                        const offset = -center * speed;
                        el.style.transform = `translateY(${offset.toFixed(2)}px)`;
                    });
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ------------------------------------------------------------------
       10. Smooth scroll for anchor links
       ------------------------------------------------------------------ */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id.length <= 1) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const offset = 90;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    /* ------------------------------------------------------------------
       11. Magnetic effect on primary buttons
       ------------------------------------------------------------------ */
    if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.btn-primary').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.18}px, ${y * 0.25}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    /* ------------------------------------------------------------------
       12. Ambient orbs follow scroll subtly
       ------------------------------------------------------------------ */
    const orbs = document.querySelectorAll('.orb');
    if (orbs.length && !reduceMotion) {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const y = window.scrollY;
                    orbs.forEach((orb, i) => {
                        const speed = 0.05 + i * 0.03;
                        orb.style.transform = `translateY(${y * speed}px)`;
                    });
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

})();
