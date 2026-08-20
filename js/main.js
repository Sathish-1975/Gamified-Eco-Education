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

// ==========================================
// NOTIFICATIONS SYSTEM
// ==========================================
class NotificationSystem {
    constructor() {
        this.notifications = [
            { id: 1, type: 'xp', title: 'XP Gained!', text: 'You earned +500 XP for Native Pollinator Garden.', time: 'Just now', read: false, icon: '🌟', class: 'xp' },
            { id: 2, type: 'quest-app', title: 'Quest Approved', text: 'Mr. Chen approved your Campus Clean-up proof.', time: '2h ago', read: false, icon: '✓', class: 'quest-app' },
            { id: 3, type: 'squad', title: 'Cheer Received', text: 'Mike T. cheered your squad post.', time: '5h ago', read: false, icon: '💬', class: 'squad' },
            { id: 4, type: 'badge', title: 'New Badge Unlocked!', text: 'Zero Waste Hero added to your trophy case.', time: 'Yesterday', read: true, icon: '🏆', class: 'badge' },
            { id: 5, type: 'streak', title: 'Streak Milestone!', text: '7-day action streak! Keep it burning.', time: 'Yesterday', read: true, icon: '🔥', class: 'streak' }
        ];
        this.init();
    }

    init() {
        // Inject Bell into Nav
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) {
            const bellHTML = `
                <div class="nav-bell-wrapper" id="notifBellWrapper">
                    <button class="nav-bell-btn" id="notifBellBtn" aria-label="Notifications">
                        🔔
                        <span class="nav-bell-badge" id="notifBadge"></span>
                    </button>
                </div>
            `;
            navLinks.insertAdjacentHTML('afterbegin', bellHTML);
        }

        // Inject Dropdown & Toast Container into Body
        const dropdownHTML = `
            <div class="notif-dropdown" id="notifDropdown">
                <div class="notif-header">
                    <h3>Notifications</h3>
                    <div class="notif-actions">
                        <button class="notif-action-btn" id="notifMarkRead">Mark all read</button>
                        <button class="notif-action-btn" id="notifSettingsBtn">⚙️</button>
                    </div>
                </div>
                
                <div class="notif-settings" id="notifSettingsPanel">
                    <div class="setting-row">
                        <span class="setting-label">Email Digest</span>
                        <label class="toggle-switch">
                            <input type="checkbox" checked>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                    <div class="setting-row">
                        <span class="setting-label">Squad Activity</span>
                        <label class="toggle-switch">
                            <input type="checkbox" checked>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                    <div class="setting-row">
                        <span class="setting-label">Quest Updates</span>
                        <label class="toggle-switch">
                            <input type="checkbox" checked>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                    <button class="btn btn-outline" style="width: 100%; margin-top: 12px; padding: 6px; font-size: 0.85rem;" id="notifClearAll">Clear All Notifications</button>
                </div>

                <div class="notif-list" id="notifList"></div>
            </div>
            
            <div class="toast-container" id="toastContainer"></div>
        `;
        document.body.insertAdjacentHTML('beforeend', dropdownHTML);

        this.cacheDOM();
        this.bindEvents();
        this.renderList();
    }

    cacheDOM() {
        this.bellBtn = document.getElementById('notifBellBtn');
        this.badge = document.getElementById('notifBadge');
        this.dropdown = document.getElementById('notifDropdown');
        this.list = document.getElementById('notifList');
        this.markReadBtn = document.getElementById('notifMarkRead');
        this.settingsBtn = document.getElementById('notifSettingsBtn');
        this.settingsPanel = document.getElementById('notifSettingsPanel');
        this.clearAllBtn = document.getElementById('notifClearAll');
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        if(this.bellBtn) {
            this.bellBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.dropdown.classList.toggle('active');
            });
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (this.dropdown && this.dropdown.classList.contains('active') && !this.dropdown.contains(e.target) && !this.bellBtn.contains(e.target)) {
                this.dropdown.classList.remove('active');
                this.settingsPanel.classList.remove('active');
            }
        });

        if(this.markReadBtn) {
            this.markReadBtn.addEventListener('click', () => {
                this.notifications.forEach(n => n.read = true);
                this.renderList();
            });
        }

        if(this.settingsBtn) {
            this.settingsBtn.addEventListener('click', () => {
                this.settingsPanel.classList.toggle('active');
            });
        }

        if(this.clearAllBtn) {
            this.clearAllBtn.addEventListener('click', () => {
                this.notifications = [];
                this.renderList();
            });
        }

        // Intercept specific global buttons to mock toast trigger
        document.body.addEventListener('click', (e) => {
            // Quest submit button
            if (e.target.id === 'submitBtn') {
                setTimeout(() => {
                    this.showToast('Quest Submitted', 'Your proof was sent to Mr. Chen for approval.', 'quest-app', '✓');
                }, 500);
            }
            // Squad cheer post button
            if (e.target.id === 'sendBtn') {
                this.showToast('Cheer Posted', 'Your message is now on the squad wall.', 'squad', '💬');
            }
        });
    }

    renderList() {
        if(!this.list) return;
        
        this.list.innerHTML = '';
        let unreadCount = 0;

        if (this.notifications.length === 0) {
            this.list.innerHTML = `
                <div class="notif-empty">
                    <div class="notif-empty-icon">🍃</div>
                    <p>All caught up!</p>
                    <p style="font-size: 0.85rem;">No new notifications right now.</p>
                </div>
            `;
        } else {
            this.notifications.forEach(notif => {
                if (!notif.read) unreadCount++;
                const item = document.createElement('div');
                item.className = `notif-item ${notif.read ? '' : 'unread'}`;
                item.innerHTML = `
                    <div class="notif-icon ${notif.class}">${notif.icon}</div>
                    <div class="notif-content">
                        <p><strong>${notif.title}</strong><br>${notif.text}</p>
                        <div class="notif-time">${notif.time}</div>
                    </div>
                `;
                
                // Click to mark individual as read
                item.addEventListener('click', () => {
                    if(!notif.read) {
                        notif.read = true;
                        this.renderList();
                    }
                });
                
                this.list.appendChild(item);
            });
        }

        this.updateBadge(unreadCount);
    }

    updateBadge(count) {
        if(!this.badge) return;
        if (count > 0) {
            this.badge.textContent = count > 9 ? '9+' : count;
            this.badge.classList.remove('hidden');
        } else {
            this.badge.classList.add('hidden');
        }
    }

    showToast(title, text, typeClass, icon) {
        if(!this.toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <div class="toast-icon ${typeClass}">${icon}</div>
            <div class="toast-content">
                <p><strong>${title}</strong></p>
                <p style="font-size: 0.8rem; color: #666; margin-top: 2px;">${text}</p>
            </div>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Trigger reflow to animate
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        // Auto dismiss
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400); // Wait for transition
        }, 4000);
    }
}

// Initialize directly since main.js is at the bottom of the body
new NotificationSystem();

