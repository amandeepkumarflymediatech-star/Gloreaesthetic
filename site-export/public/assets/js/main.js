/* ─── Glore Aesthetic — Main JS ───────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {

    // ── Sticky Header ───────────────────────────────────────────────────────────
    const header = document.getElementById('site-header');
    if (header) {
        const handleScroll = () => {
            header.classList.toggle('scrolled', window.scrollY > 80);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    }

    // ── Mobile Drawer ───────────────────────────────────────────────────────────
    const hamburger = document.getElementById('hamburger');
    const drawer    = document.getElementById('mobile-drawer');
    const overlay   = document.getElementById('drawer-overlay');
    const closeBtn  = document.getElementById('drawer-close');

    function openDrawer() {
        drawer?.classList.add('open');
        overlay?.classList.add('open');
        hamburger?.classList.add('active');
        hamburger?.setAttribute('aria-expanded', 'true');
        drawer?.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        drawer?.classList.remove('open');
        overlay?.classList.remove('open');
        hamburger?.classList.remove('active');
        hamburger?.setAttribute('aria-expanded', 'false');
        drawer?.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    hamburger?.addEventListener('click', openDrawer);
    closeBtn?.addEventListener('click', closeDrawer);
    overlay?.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

    // ── Scroll Reveal ───────────────────────────────────────────────────────────
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('visible'));
    }

    // ── Testimonials Slider ─────────────────────────────────────────────────────
    const track = document.querySelector('.testimonials-track');
    const dots  = document.querySelectorAll('.slider-dot');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    let current = 0;

    function goToSlide(idx) {
        if (!track) return;
        const total = track.children.length;
        current = ((idx % total) + total) % total;
        track.style.transform = `translateX(-${current * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    prevBtn?.addEventListener('click', () => goToSlide(current - 1));
    nextBtn?.addEventListener('click', () => goToSlide(current + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i)));

    // Auto-advance
    if (track && track.children.length > 1) {
        setInterval(() => goToSlide(current + 1), 6000);
    }

    // ── Gallery Lightbox ────────────────────────────────────────────────────────
    const lightbox    = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lbClose     = document.getElementById('lightbox-close');

    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
            const src = item.dataset.src;
            const alt = item.dataset.alt || '';
            if (lightbox && lightboxImg && src) {
                lightboxImg.src = src;
                lightboxImg.alt = alt;
                lightbox.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    function closeLightbox() {
        lightbox?.classList.remove('open');
        document.body.style.overflow = '';
    }

    lbClose?.addEventListener('click', closeLightbox);
    lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

    // ── Stats Counter ───────────────────────────────────────────────────────────
    const statsSection = document.querySelector('.stats-bar');
    if (statsSection && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                document.querySelectorAll('.stat-number[data-target]').forEach(el => {
                    animateCounter(el, parseInt(el.dataset.target, 10));
                });
                observer.unobserve(statsSection);
            }
        }, { threshold: 0.4 });
        observer.observe(statsSection);
    }

    function animateCounter(el, target) {
        let current = 0;
        const duration = 1800;
        const step = target / (duration / 16);
        const suffix = el.dataset.suffix || '';
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.floor(current) + suffix;
        }, 16);
    }

    // ── Services Filter ─────────────────────────────────────────────────────────
    const filterBtns = document.querySelectorAll('.filter-btn');
    const serviceCards = document.querySelectorAll('.service-page-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = btn.dataset.cat;
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            serviceCards.forEach(card => {
                if (cat === 'all' || card.dataset.cat === cat) {
                    card.style.display = '';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // Handle URL category filter
    const urlParams = new URLSearchParams(window.location.search);
    const urlCat = urlParams.get('cat');
    if (urlCat) {
        const matchBtn = document.querySelector(`.filter-btn[data-cat="${urlCat}"]`);
        if (matchBtn) matchBtn.click();
    }

    // ── Smooth Scroll ───────────────────────────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const id = a.getAttribute('href').slice(1);
            const el = document.getElementById(id);
            if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        });
    });

});
