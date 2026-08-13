// 1. Ticker duplication for infinite smooth scrolling
const tickerContent = document.getElementById('ticker-content');
if (tickerContent) {
    const clone = tickerContent.innerHTML;
    tickerContent.innerHTML += clone + clone; // duplicate for seamless loop
}

// 2. Intersection Observer for Scroll Reveals
const revealElements = document.querySelectorAll('.reveal');

const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const revealOnScroll = new IntersectionObserver(function (entries, observer) {
    entries.forEach(entry => {
        if (!entry.isIntersecting) {
            return;
        } else {
            entry.target.classList.add('active');

            // Specific trigger for hero SVG rings
            if (entry.target.classList.contains('hero-visual') || entry.target.classList.contains('growth-ring-wrapper')) {
                setTimeout(() => {
                    const rings = entry.target.querySelectorAll('.ring-fill');
                    rings.forEach((ring, index) => {
                        // Delay each ring slightly
                        setTimeout(() => {
                            // Set to specific offsets based on level (simulating progress)
                            if (ring.classList.contains('level-3')) ring.style.strokeDashoffset = '150';
                            if (ring.classList.contains('level-2')) ring.style.strokeDashoffset = '50';
                            if (ring.classList.contains('level-1')) ring.style.strokeDashoffset = '0';
                        }, index * 300);
                    });
                }, 500);
            }

            // Specific trigger for numbers in impact section
            if (entry.target.classList.contains('counter-item')) {
                const numEl = entry.target.querySelector('.number');
                if (numEl) {
                    const targetAttr = numEl.getAttribute('data-target');
                    if (targetAttr) {
                        const target = parseFloat(targetAttr);
                        const isFloat = targetAttr.includes('.');

                        let start = 0;
                        const duration = 2000;
                        const step = target / (duration / 16); // 60fps

                        const updateNumber = () => {
                            start += step;
                            if (start < target) {
                                numEl.textContent = isFloat ? start.toFixed(1) : Math.floor(start).toLocaleString();
                                requestAnimationFrame(updateNumber);
                            } else {
                                numEl.textContent = isFloat ? target.toFixed(1) : target.toLocaleString();
                            }
                        };
                        updateNumber();
                    }
                }
            }

            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

revealElements.forEach(el => revealOnScroll.observe(el));

// 3. Quest Board Filtering
const filterBtns = document.querySelectorAll('.filter-btn');
const questCards = document.querySelectorAll('.quest-card');

if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const filter = btn.getAttribute('data-filter');

            questCards.forEach(card => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.classList.remove('hidden');
                    // Small animation reset
                    card.style.animation = 'none';
                    card.offsetHeight; // trigger reflow
                    card.style.animation = null;
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

// 4. Mobile Menu Toggle
const mobileBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
        if (navLinks.style.display === 'flex') {
            navLinks.style.display = 'none';
            mobileBtn.setAttribute('aria-expanded', 'false');
        } else {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '80px';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = 'rgba(251, 246, 236, 0.95)';
            navLinks.style.padding = '20px 0';
            navLinks.style.boxShadow = '0 10px 15px -3px rgba(11, 61, 46, 0.1)';
            mobileBtn.setAttribute('aria-expanded', 'true');
        }
    });

    // Reset mobile menu on resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'row';
            navLinks.style.position = 'static';
            navLinks.style.padding = '0';
            navLinks.style.background = 'transparent';
            navLinks.style.boxShadow = 'none';
        } else {
            navLinks.style.display = 'none';
        }
    });
}
