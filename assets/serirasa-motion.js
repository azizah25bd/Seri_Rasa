(() => {
  const fillPageToViewport = () => {
    const pageImage = document.querySelector('.content-sheet > img') ||
                      document.querySelector('.sheet > img');
    if (!pageImage) return;
    const container = pageImage.parentElement;
    const viewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const pageBottom = pageImage.getBoundingClientRect().bottom + window.scrollY;
    const remaining = Math.max(0, Math.ceil(viewportHeight - pageBottom));
    container.style.setProperty('--bottom-fill', `${remaining}px`);
  };
  const schedule = () => requestAnimationFrame(() => {
    fillPageToViewport();
    setTimeout(fillPageToViewport, 180);
    setTimeout(fillPageToViewport, 650);
  });
  window.addEventListener('load', schedule);
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedule);
  document.querySelectorAll('.sheet > img,.content-sheet > img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', schedule, { once: true });
  });
  schedule();
})();
