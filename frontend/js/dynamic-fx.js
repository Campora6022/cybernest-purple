/**
 * CyberNest 0x01 — Couche interactive & background animé (additive)
 * - Particules réseau connectées + pluie hexadécimale subtile (#B548E7 / #7B5FE6)
 * - Parallaxe légère sur le fond du Hero
 * - Halo lumineux réactif au curseur sur les cartes HUD / Bento / Programme
 * - Barre de progression de lecture
 * - Révélation fluide au scroll + cascade automatique sur #scheduleTimeline
 */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Barre de progression de lecture + ligne de balayage HUD
  const scrollBar = document.createElement('div');
  scrollBar.className = 'cn-scroll-progress';
  scrollBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(scrollBar);

  if (!prefersReduced) {
    const scanline = document.createElement('div');
    scanline.className = 'cn-ambient-scanline';
    scanline.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scanline);
  }

  const updateScrollProgress = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    scrollBar.style.width = `${pct.toFixed(2)}%`;
  };
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 2. Canvas animé global (réseau cyber + micro-glyphes hexadécimaux)
  if (!prefersReduced) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cyber-matrix-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    const GLYPHS = ['0', '1', 'x', 'A', 'F', '0x01', '7', 'C', 'E'];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let drops = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const initScene = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nodeCount = Math.min(60, Math.max(22, Math.floor((width * height) / 27000)));
      nodes = Array.from({ length: nodeCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.65 + 1,
        isPurple: i % 4 === 0
      }));

      const dropCount = Math.min(22, Math.max(8, Math.floor(width / 90)));
      drops = Array.from({ length: dropCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 0.36 + Math.random() * 0.56,
        text: GLYPHS[i % GLYPHS.length],
        alpha: 0.055 + Math.random() * 0.095,
        isPurple: i % 3 === 0
      }));
    };

    window.addEventListener('resize', initScene, { passive: true });
    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      },
      { passive: true }
    );
    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    initScene();

    const maxDist = 148;
    let rafId = null;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Glyphes hexadécimaux flottants discrets
      ctx.font = '11px "JetBrains Mono", monospace';
      for (const d of drops) {
        d.y += d.speed;
        if (d.y > height + 24) {
          d.y = -18;
          d.x = Math.random() * width;
          d.text = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        ctx.fillStyle = d.isPurple
          ? `rgba(123, 95, 230, ${d.alpha})`
          : `rgba(181, 72, 231, ${d.alpha})`;
        ctx.fillText(d.text, d.x, d.y);
      }

      // Nœuds et liaisons réseau interactives
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        if (mouse.active) {
          const mdx = mouse.x - a.x;
          const mdy = mouse.y - a.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < 185 && mdist > 0) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            const alpha = (1 - mdist / 185) * 0.24;
            ctx.strokeStyle = a.isPurple
              ? `rgba(123, 95, 230, ${alpha})`
              : `rgba(181, 72, 231, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.17;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              a.isPurple || b.isPurple
                ? `rgba(123, 95, 230, ${alpha})`
                : `rgba(181, 72, 231, ${alpha})`;
            ctx.lineWidth = 0.72;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.isPurple
          ? 'rgba(123, 95, 230, 0.58)'
          : 'rgba(181, 72, 231, 0.58)';
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    });

    rafId = requestAnimationFrame(renderFrame);
  }

  // 3. Parallaxe légère sur l'arrière-plan du Hero
  const hero = document.getElementById('hero');
  const heroBackdrop = document.querySelector('.hero-backdrop');
  if (hero && heroBackdrop && !prefersReduced) {
    hero.addEventListener(
      'mousemove',
      (e) => {
        const rect = hero.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        heroBackdrop.style.transform = `translate3d(${(nx * -12).toFixed(1)}px, ${(ny * -10).toFixed(1)}px, 0) scale(1.04)`;
      },
      { passive: true }
    );
    hero.addEventListener('mouseleave', () => {
      heroBackdrop.style.transform = 'translate3d(0, 0, 0) scale(1)';
    });
  }

  // 4. Halo directionnel réactif au curseur sur les cartes
  if (!prefersReduced) {
    const SPOTLIGHT_SEL = '.mega-cd-box, .bento-card, .track-card, .perimeter-card, .timeline-item';
    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target.closest ? e.target.closest(SPOTLIGHT_SEL) : null;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--cn-mx', `${(e.clientX - rect.left).toFixed(0)}px`);
        card.style.setProperty('--cn-my', `${(e.clientY - rect.top).toFixed(0)}px`);
      },
      { passive: true }
    );
  }

  // 5. Révélation fluide au scroll pour les cartes et panneaux
  const targets = document.querySelectorAll(
    '.section-header, .bento-card, .track-card, .perimeter-card, .action-panel, .faq-item'
  );
  if ('IntersectionObserver' in window && !prefersReduced) {
    targets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      el.classList.add('cn-reveal');
      el.style.transitionDelay = `${(idx % 4) * 55}ms`;
      if (rect.top < window.innerHeight * 1.05) {
        el.classList.add('is-visible');
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );
    targets.forEach((el) => {
      if (!el.classList.contains('is-visible')) io.observe(el);
    });
  }

  // 6. Cascade automatique sur l'agenda (#scheduleTimeline) à chaque filtre / changement de jour
  const timeline = document.getElementById('scheduleTimeline');
  if (timeline && !prefersReduced) {
    const tagStagger = () => {
      Array.from(timeline.children).forEach((item, index) => {
        item.style.setProperty('--cn-delay', `${Math.min(index * 45, 420)}ms`);
      });
    };
    tagStagger();

    const mo = new MutationObserver(tagStagger);
    mo.observe(timeline, { childList: true });
  }
})();
