(() => {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const addMotionOverlays = () => {
    const root = document.querySelector('.sheet') || document.querySelector('.content-sheet');
    if (!root) return;
    const pageImage = root.querySelector(':scope > img');
    if (!pageImage) return;
    root.classList.add('sr-motion-ready');

    const src = (pageImage.getAttribute('src') || '').toLowerCase();
    const starSets = {
      'menu.png': [[8,18],[92,17],[48,28],[8,79],[91,79]],
      'premium.png': [[8,18],[92,18],[48,28],[8,78],[91,78]],
      'standar.png': [[8,18],[92,18],[48,29],[8,78],[91,78]],
      'beranda-content.png': [[7,13],[92,14],[49,41],[7,73],[92,73]],
      'tentang.png': [[8,18],[91,18],[8,73],[92,73]],
      'kontak.png': [[8,15],[91,15],[8,75],[91,75]]
    };
    const stars = starSets[src.split('/').pop()] || [[7,18],[92,22],[8,76],[91,76]];
    stars.forEach(([left, top], i) => {
      const star = document.createElement('span');
      star.className = 'sr-motion-star';
      star.textContent = i % 2 ? '✦' : '✧';
      star.setAttribute('aria-hidden', 'true');
      star.style.left = left + '%';
      star.style.top = top + '%';
      star.style.animationDelay = `${i * -0.65}s, ${i * -0.42}s`;
      root.appendChild(star);
    });

    const cardSets = {
      'menu.png': [
        [2.1,32.5,44.2,19.5],[51.1,32.5,44.2,19.5],
        [2.1,56.7,44.2,20.2],[51.1,56.7,44.2,20.2]
      ],
      'premium.png': [
        [2.1,32.5,44.2,19.5],[51.1,32.5,44.2,19.5],
        [2.1,56.7,44.2,20.0],[51.1,56.7,44.2,20.0]
      ],
      'standar.png': [
        [2.1,32.7,44.2,19.5],[51.1,32.7,44.2,19.5],
        [27.8,57.0,44.2,20.0]
      ],
      'beranda-content.png': [
        [10.0,13.7,34.0,13.0],[55.0,13.7,34.0,13.0]
      ]
    };
    const cards = cardSets[src.split('/').pop()] || [];
    cards.forEach(([left, top, width, height], i) => {
      const glow = document.createElement('span');
      glow.className = 'sr-card-glow';
      glow.setAttribute('aria-hidden', 'true');
      glow.style.left = left + '%';
      glow.style.top = top + '%';
      glow.style.width = width + '%';
      glow.style.height = height + '%';
      glow.style.animationDelay = `${i * .7}s`;
      root.appendChild(glow);
    });
  };

  const enableVideoPlayback = () => {
    document.querySelectorAll('video').forEach((video) => {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      const wrapper = video.parentElement;
      const removePlayButton = () => wrapper && wrapper.querySelectorAll('.sr-video-play').forEach((button) => button.remove());
      const attemptPlay = () => {
        if (document.visibilityState === 'hidden') return;
        const result = video.play();
        if (result && typeof result.catch === 'function') {
          result.catch(() => {
            if (!wrapper || wrapper.querySelector('.sr-video-play')) return;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'sr-video-play';
            button.textContent = '▶ Putar video';
            button.addEventListener('click', () => {
              video.play().then(removePlayButton).catch(() => {});
            });
            wrapper.appendChild(button);
          });
        }
      };
      video.addEventListener('playing', removePlayButton);
      video.addEventListener('loadeddata', attemptPlay, { once: true });
      if (video.readyState >= 2) attemptPlay();
      else attemptPlay();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && video.paused) attemptPlay();
      });
    });
  };

  const updateFooterFill = () => {
    const root = document.querySelector('.content-sheet') || document.querySelector('.sheet');
    if (!root) return;
    const pageImage = root.querySelector(':scope > img');
    if (!pageImage) return;
    const viewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight || document.documentElement.clientHeight;
    const pageBottom = pageImage.getBoundingClientRect().bottom + window.scrollY;
    const remaining = Math.max(0, Math.ceil(viewportHeight - pageBottom));
    root.style.setProperty('--bottom-fill', `${remaining}px`);
  };

  const scheduleFooterFill = () => {
    requestAnimationFrame(() => {
      updateFooterFill();
      requestAnimationFrame(updateFooterFill);
    });
  };

  addMotionOverlays();
  enableVideoPlayback();
  window.addEventListener('load', scheduleFooterFill, { once: true });
  window.addEventListener('resize', scheduleFooterFill, { passive: true });
  window.addEventListener('orientationchange', scheduleFooterFill, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleFooterFill, { passive: true });
  document.querySelectorAll('.sheet > img,.content-sheet > img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', scheduleFooterFill, { once: true });
  });
  scheduleFooterFill();
})();
