/* ============================================================
   Personal Site — Main JS
   - Theme toggle (dark/light, persisted in localStorage)
   - Scroll reveal (Intersection Observer)
   - Case-page scroll-spy (section subnav)
   - Lightbox for screenshots
   - Smooth scroll for anchor links
   - Mouse-follow glow (subtle)
   - Floating orbs (case hero)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ================================================================
  // 1. Theme toggle
  // ================================================================
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('cyz-theme', next); } catch (e) {}
    });
  }

  // ================================================================
  // 2. Mouse-follow glow (subtle)
  // ================================================================
  const glow = document.createElement('div');
  glow.className = 'mouse-glow';
  document.body.prepend(glow);

  let glowTimeout;
  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
    glow.classList.add('active');
    clearTimeout(glowTimeout);
    glowTimeout = setTimeout(() => glow.classList.remove('active'), 1200);
  }, { passive: true });

  // ================================================================
  // 3. Floating orbs into case heroes
  // ================================================================
  document.querySelectorAll('.case-hero').forEach(container => {
    for (let i = 1; i <= 3; i++) {
      const orb = document.createElement('div');
      orb.className = `orb orb-${i}`;
      container.appendChild(orb);
    }
  });

  // ================================================================
  // 4. Scroll reveal
  // ================================================================
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px',
    });
    revealEls.forEach(el => observer.observe(el));
  }

  // ================================================================
  // 5. Case-page scroll-spy (section subnav)
  // ================================================================
  const subnavLinks = document.querySelectorAll('.subnav-link');
  const sections = [...subnavLinks]
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (subnavLinks.length > 0 && sections.length > 0) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          subnavLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(s => spy.observe(s));
  }

  // ================================================================
  // 6. Lightbox for screenshots
  // ================================================================
  const screenshots = document.querySelectorAll('.screenshot-grid img[data-full]');
  let lightbox = document.querySelector('.lightbox');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = '<img src="" alt="enlarged" />';
    document.body.appendChild(lightbox);
    lightbox.addEventListener('click', () => lightbox.classList.remove('active'));
  }
  screenshots.forEach(img => {
    img.addEventListener('click', (e) => {
      e.preventDefault();
      const fullSrc = img.getAttribute('data-full') || img.src;
      lightbox.querySelector('img').src = fullSrc;
      lightbox.classList.add('active');
    });
  });

  // ================================================================
  // 7. Smooth scroll for anchor links
  // ================================================================
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
