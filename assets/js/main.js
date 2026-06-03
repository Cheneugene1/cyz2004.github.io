/* ============================================================
   Personal Site — Main JS
   - Mermaid rendering + Panzoom
   - Lightbox for screenshots
   - Smooth scroll helpers
   - Scroll reveal (Intersection Observer)
   - Mouse-follow glow
   - Vanilla 3D tilt on cards
   - Floating orbs
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ================================================================
  // 1. Mouse-follow glow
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
    glowTimeout = setTimeout(() => glow.classList.remove('active'), 1500);
  }, { passive: true });

  // ================================================================
  // 2. Floating orbs — inject into hero areas
  // ================================================================
  const heroAreas = document.querySelectorAll('.case-hero');
  heroAreas.forEach(container => {
    for (let i = 1; i <= 3; i++) {
      const orb = document.createElement('div');
      orb.className = `orb orb-${i}`;
      container.appendChild(orb);
    }
  });

  // ================================================================
  // 3. Vanilla 3D tilt on project cards
  // ================================================================
  const cards = document.querySelectorAll('.card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const tiltX = ((y - cy) / cy) * -4;
      const tiltY = ((x - cx) / cx) * 4;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      card.style.transition = 'none';
      const shineX = (x / rect.width) * 100;
      const shineY = (y / rect.height) * 100;
      card.style.background = `
        radial-gradient(circle at ${shineX}% ${shineY}%, rgba(167,139,250,0.08) 0%, transparent 50%),
        var(--bg-glass)
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = '';
      card.style.background = '';
    });
  });

  // ================================================================
  // 5. Mermaid + Panzoom
  // ================================================================
  const mermaidEls = document.querySelectorAll('.mermaid');
  if (mermaidEls.length > 0 && typeof mermaid !== 'undefined') {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      themeVariables: {
        primaryColor: '#191923',
        primaryTextColor: '#e2e0e7',
        primaryBorderColor: '#A78BFA',
        lineColor: '#56545e',
        secondaryColor: '#131318',
        tertiaryColor: '#101014',
      },
      flowchart: { useMaxWidth: true, htmlLabels: true },
      sequence: { useMaxWidth: true },
    });

    // Render mermaid, then wrap SVGs with Panzoom
    mermaid.run({ nodes: mermaidEls }).then(() => {
      initPanzoomOnMermaid();
    });
  }

  function initPanzoomOnMermaid() {
    // Check if panzoom is loaded (CDN)
    if (typeof Panzoom === 'undefined') return;

    document.querySelectorAll('.mermaid-wrapper').forEach(wrapper => {
      const svg = wrapper.querySelector('svg');
      if (!svg || svg.closest('.panzoom-wrap')) return;

      // Wrap SVG in a panzoom container
      const wrap = document.createElement('div');
      wrap.className = 'panzoom-wrap';
      svg.parentNode.insertBefore(wrap, svg);
      wrap.appendChild(svg);

      // Add zoom controls
      const controls = document.createElement('div');
      controls.className = 'panzoom-controls';
      controls.innerHTML = `
        <button data-action="zoom-in" title="放大">+</button>
        <button data-action="zoom-out" title="缩小">−</button>
        <button data-action="reset" title="重置">⟲</button>
      `;
      wrapper.appendChild(controls);

      const pz = Panzoom(wrap, {
        maxScale: 4,
        minScale: 0.4,
        canvas: true,
        animate: true,
        startScale: 1,
        cursor: 'grab',
      });

      // Wheel zoom
      wrap.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -1 : 1;
        pz.zoomWithWheel(e);
      }, { passive: false });

      // Control buttons
      controls.querySelector('[data-action="zoom-in"]').addEventListener('click', () => pz.zoomIn());
      controls.querySelector('[data-action="zoom-out"]').addEventListener('click', () => pz.zoomOut());
      controls.querySelector('[data-action="reset"]').addEventListener('click', () => {
        pz.reset({ animate: true });
      });

      // WASD panning
      document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        const step = 50;
        switch (e.key.toLowerCase()) {
          case 'w': pz.pan(0, step, { relative: true }); break;
          case 'a': pz.pan(step, 0, { relative: true }); break;
          case 's': pz.pan(0, -step, { relative: true }); break;
          case 'd': pz.pan(-step, 0, { relative: true }); break;
        }
      });

      // Edge-scroll hint — when mouse near edges of wrapper
      let edgeTimer;
      wrapper.addEventListener('mousemove', (e) => {
        const r = wrapper.getBoundingClientRect();
        const edge = 60;
        const nearRight = e.clientX > r.right - edge;
        const nearBottom = e.clientY > r.bottom - edge;
        const nearLeft = e.clientX < r.left + edge;
        const nearTop = e.clientY < r.top + edge;

        wrapper.style.cursor = (nearRight || nearLeft || nearTop || nearBottom) ? 'move' : 'grab';
      });
    });
  }

  // ================================================================
  // 6. Scroll reveal animation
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
  // 7. Lightbox for screenshots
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
  // 8. Smooth scroll for anchor links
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
