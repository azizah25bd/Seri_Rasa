(() => {
  'use strict';
  document.documentElement.classList.add('js-motion');

  // Mobile navigation: open/close, outside click, Escape, and close after selecting a page.
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const closeNav = () => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka navigasi');
    nav.classList.remove('is-open');
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(willOpen));
      toggle.setAttribute('aria-label', willOpen ? 'Tutup navigasi' : 'Buka navigasi');
      nav.classList.toggle('is-open', willOpen);
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeNav();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
  }

  // Scroll reveal with a safe fallback for browsers without IntersectionObserver.
  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Muted inline video playback, with graceful handling of autoplay restrictions.
  document.querySelectorAll('video').forEach((video) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    const tryPlay = () => video.play().catch(() => {});
    if (document.visibilityState === 'visible') tryPlay();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && video.paused) tryPlay();
    });
  });

  // Product quantity and total calculator. Prices come from each product card's data attributes.
  document.querySelectorAll('[data-cart-summary]').forEach((summary) => {
    const quantityInputs = Array.from(document.querySelectorAll('[data-cart-quantity]'));
    const lines = summary.querySelector('[data-cart-lines]');
    const totalOutput = summary.querySelector('[data-cart-total]');
    const countOutput = summary.querySelector('[data-cart-count]');
    const resetButton = summary.querySelector('[data-cart-reset]');
    if (!lines || !totalOutput || !countOutput) return;

    const rupiah = (amount) => new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', maximumFractionDigits: 0
    }).format(amount).replace(/\u00a0/g, ' ');

    const updateCart = () => {
      const chosen = quantityInputs.map((input) => {
        const parsed = Number.parseInt(input.value, 10);
        const quantity = Number.isFinite(parsed) ? Math.min(99, Math.max(0, parsed)) : 0;
        input.value = String(quantity);
        return {
          name: input.dataset.productName || 'Produk Seri Rasa',
          price: Number.parseInt(input.dataset.unitPrice, 10) || 0,
          quantity
        };
      }).filter((item) => item.quantity > 0);

      const totalQuantity = chosen.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = chosen.reduce((sum, item) => sum + item.price * item.quantity, 0);
      lines.replaceChildren();

      if (chosen.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'cart-empty';
        empty.textContent = 'Belum ada produk yang dipilih.';
        lines.appendChild(empty);
      } else {
        chosen.forEach((item) => {
          const row = document.createElement('li');
          const name = document.createElement('span');
          const amount = document.createElement('strong');
          name.textContent = `${item.name} · ${item.quantity} × ${rupiah(item.price)}`;
          amount.textContent = rupiah(item.price * item.quantity);
          row.append(name, amount);
          lines.appendChild(row);
        });
      }
      totalOutput.textContent = rupiah(totalPrice);
      countOutput.textContent = `${totalQuantity} item dipilih dari ${chosen.length} jenis produk.`;
    };

    quantityInputs.forEach((input) => {
      input.addEventListener('input', updateCart);
      input.addEventListener('change', updateCart);
    });
    if (resetButton) {
      resetButton.addEventListener('click', () => {
        quantityInputs.forEach((input) => { input.value = '0'; });
        updateCart();
      });
    }
    updateCart();
  });
})();
