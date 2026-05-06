// ==================== AURA Development — Main JS ====================

const API_BASE = '/api';

// ==================== NAV SCROLL ====================
window.addEventListener('scroll', () => {
    const nav = document.getElementById('nav');
    const btt = document.getElementById('btt');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 80);
    if (btt) btt.classList.toggle('show', window.scrollY > 600);
});

// ==================== HERO SLIDER ====================
let currentSlide = 0;
let slideInterval;

function initSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    if (!slides.length) return;

    function goSlide(n) {
        slides[currentSlide].classList.remove('active');
        dots[currentSlide].classList.remove('active');
        currentSlide = n;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    // Expose to global for onclick
    window.goSlide = goSlide;

    // Auto advance
    slideInterval = setInterval(() => goSlide((currentSlide + 1) % slides.length), 5000);

    // Dot click
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            clearInterval(slideInterval);
            goSlide(i);
            slideInterval = setInterval(() => goSlide((currentSlide + 1) % slides.length), 5000);
        });
    });
}

// ==================== SCROLL CARDS ====================
function scrollCards(id, amount) {
    const el = document.getElementById(id);
    if (el) el.scrollBy({ left: amount, behavior: 'smooth' });
}
window.scrollCards = scrollCards;

// ==================== FADE-UP OBSERVER ====================
function initFadeUp() {
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));
}

// ==================== FAVORITE TOGGLE ====================
function initFavorites() {
    document.addEventListener('click', (e) => {
        const fav = e.target.closest('.project-fav');
        if (!fav) return;
        const icon = fav.querySelector('i');
        icon.classList.toggle('far');
        icon.classList.toggle('fas');
        const isLiked = icon.classList.contains('fas');
        fav.style.background = isLiked ? '#ef4444' : 'rgba(255,255,255,0.9)';
        icon.style.color = isLiked ? '#fff' : '#999';

        // Save to localStorage
        const card = fav.closest('.project-card');
        if (card) {
            const name = card.querySelector('.project-name')?.textContent;
            updateFavorites(name, isLiked);
        }
    });
}

function updateFavorites(name, add) {
    let favs = JSON.parse(localStorage.getItem('aura_favs') || '[]');
    if (add && !favs.includes(name)) favs.push(name);
    if (!add) favs = favs.filter(f => f !== name);
    localStorage.setItem('aura_favs', JSON.stringify(favs));
}

// ==================== MOBILE NAV ====================
function toggleNav() {
    const links = document.querySelector('.nav-links');
    if (!links) return;
    if (links.style.display === 'flex') {
        links.style.display = 'none';
    } else {
        links.style.display = 'flex';
        links.style.cssText = 'position:absolute;top:100%;left:0;right:0;background:white;flex-direction:column;padding:24px 40px;gap:16px;box-shadow:0 10px 30px rgba(0,0,0,0.1);border-radius:0 0 16px 16px;';
    }
}
window.toggleNav = toggleNav;

// ==================== API: LOAD PROJECTS ====================
async function loadProjects(containerId, filters = {}) {
    try {
        const params = new URLSearchParams(filters).toString();
        const res = await fetch(`${API_BASE}/projects?${params}`);
        const json = await res.json();

        if (!json.success) throw new Error(json.error);

        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = json.data.map(p => `
            <div class="project-card" data-id="${p.id}">
                <div class="project-img">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                    <div class="project-status">
                        <span class="status-badge status-${p.status}">${p.statusLabel}</span>
                    </div>
                    <button class="project-fav"><i class="far fa-heart"></i></button>
                </div>
                <div class="project-info">
                    <div class="project-brand">
                        <div class="project-brand-logo">A</div>
                        <span>${p.brand}</span>
                    </div>
                    <h3 class="project-name">${p.name}</h3>
                    <div class="project-loc"><i class="fas fa-map-marker-alt"></i> ${p.location}</div>
                    <div class="project-meta">
                        <span class="project-meta-item"><i class="fas fa-bed"></i> ${p.bedrooms}</span>
                        <span class="project-meta-item"><i class="fas fa-ruler-combined"></i> ${p.area}</span>
                    </div>
                    <div class="project-price-row">
                        <div class="project-price">${p.price}</div>
                        <a href="#" class="project-link">ดูรายละเอียด <i class="fas fa-chevron-right"></i></a>
                    </div>
                </div>
            </div>
        `).join('');

    } catch (err) {
        console.error('Failed to load projects:', err);
    }
}

// ==================== API: SEARCH ====================
function initSearch() {
    const searchBtn = document.querySelector('.search-submit');
    if (!searchBtn) return;

    searchBtn.addEventListener('click', async () => {
        const selects = document.querySelectorAll('.search-field select');
        const filters = {};
        const keys = ['type', 'location', 'priceRange', 'bedrooms'];

        selects.forEach((sel, i) => {
            const val = sel.value;
            if (val && val !== 'ทั้งหมด' && val !== 'ทุกทำเล' && val !== 'ทุกช่วงราคา') {
                filters[keys[i]] = val;
            }
        });

        // Scroll to projects
        const projectsSection = document.getElementById('projects');
        if (projectsSection) projectsSection.scrollIntoView({ behavior: 'smooth' });

        // Load filtered
        await loadProjects('scrollHot', filters);
    });
}

// ==================== API: CONTACT FORM ====================
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('.form-submit, button[type="submit"]');
        const originalText = btn.innerHTML;

        const data = Object.fromEntries(new FormData(form));

        try {
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังส่ง...';
            btn.disabled = true;

            const res = await fetch(`${API_BASE}/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const json = await res.json();

            if (json.success) {
                btn.innerHTML = '<i class="fas fa-check"></i> ส่งสำเร็จ!';
                btn.style.background = '#10b981';
                form.reset();
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    btn.disabled = false;
                }, 3000);
            } else {
                throw new Error(json.error);
            }
        } catch (err) {
            btn.innerHTML = '<i class="fas fa-times"></i> ' + err.message;
            btn.style.background = '#ef4444';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '';
                btn.disabled = false;
            }, 3000);
        }
    });
}

// ==================== API: NEWSLETTER ====================
function initNewsletter() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = form.querySelector('input').value;
        if (!email) return;

        try {
            const res = await fetch(`${API_BASE}/newsletter`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const json = await res.json();
            if (json.success) {
                form.querySelector('input').value = '';
                alert('สมัครรับข่าวสารเรียบร้อยแล้ว!');
            }
        } catch (err) {
            console.error(err);
        }
    });
}

// ==================== RENDER CATEGORIES FROM API ====================
async function loadCategories() {
    try {
        const res = await fetch(`${API_BASE}/categories`);
        const json = await res.json();
        if (!json.success) return;

        const grid = document.querySelector('.cat-grid');
        if (!grid) return;

        grid.innerHTML = json.data.map(c => `
            <div class="cat-card fade-up">
                <img src="${c.image}" alt="${c.name}" loading="lazy">
                <div class="cat-overlay">
                    <span class="cat-count">${c.count} โครงการ</span>
                    <h3>${c.name}</h3>
                    <p>${c.subtitle}</p>
                </div>
            </div>
        `).join('');

        initFadeUp(); // re-observe new elements
    } catch (err) {
        console.error('Failed to load categories:', err);
    }
}

// ==================== RENDER LOCATIONS FROM API ====================
async function loadLocations() {
    try {
        const res = await fetch(`${API_BASE}/locations`);
        const json = await res.json();
        if (!json.success) return;

        const grid = document.querySelector('.loc-grid');
        if (!grid) return;

        grid.innerHTML = json.data.map(l => `
            <div class="loc-card fade-up">
                <img src="${l.image}" alt="${l.name}" loading="lazy">
                <div class="loc-overlay">
                    <h4>${l.name}</h4>
                    <span>${l.count} โครงการ</span>
                </div>
            </div>
        `).join('');

        initFadeUp();
    } catch (err) {
        console.error('Failed to load locations:', err);
    }
}

// ==================== RENDER BLOG FROM API ====================
async function loadBlog() {
    try {
        const res = await fetch(`${API_BASE}/blog`);
        const json = await res.json();
        if (!json.success) return;

        const grid = document.querySelector('.blog-grid');
        if (!grid) return;

        grid.innerHTML = json.data.map(b => `
            <div class="blog-card fade-up">
                <div class="blog-img">
                    <img src="${b.image}" alt="${b.title}" loading="lazy">
                </div>
                <div class="blog-body">
                    <div class="blog-cat">${b.category}</div>
                    <h3>${b.title}</h3>
                    <p>${b.excerpt}</p>
                    <div class="blog-date"><i class="far fa-calendar"></i> ${b.date}</div>
                </div>
            </div>
        `).join('');

        initFadeUp();
    } catch (err) {
        console.error('Failed to load blog:', err);
    }
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
    initSlider();
    initFadeUp();
    initFavorites();
    initSearch();
    initContactForm();
    initNewsletter();

    // Load dynamic content from API
    loadCategories();
    loadLocations();
    loadBlog();
    loadProjects('scrollHot');
});
