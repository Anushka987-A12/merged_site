(() => {
  const list = document.querySelector('.timeline');
  if (!list) return;

  // Glowing progress line and a little drone that flies down it as you scroll
  const fill = document.createElement('div');
  fill.className = 'timeline-fill';
  const drone = document.createElement('div');
  drone.className = 'timeline-drone';
  drone.setAttribute('aria-hidden', 'true');
  drone.innerHTML = '<svg viewBox="-40 -40 80 80"><path d="M-8-8L-26-26M8-8L26-26M-8 8L-26 26M8 8L26 26" stroke="#6fb2f0" stroke-width="3" stroke-linecap="round"/><g fill="rgba(170,205,235,.55)"><ellipse class="rt" cx="-26" cy="-26" rx="13" ry="3"/><ellipse class="rt" cx="26" cy="-26" rx="13" ry="3"/><ellipse class="rt" cx="-26" cy="26" rx="13" ry="3"/><ellipse class="rt" cx="26" cy="26" rx="13" ry="3"/></g><circle r="10" fill="#1d2b35" stroke="#6fb2f0" stroke-width="2"/><circle r="3" fill="#6df59a"/></svg>';
  list.append(fill, drone);

  const items = [...list.querySelectorAll('.timeline-item')];
  const update = () => {
    const box = list.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * .55 - box.top) / box.height, 0), 1);
    list.style.setProperty('--p', p);
    const y = box.top + p * box.height;
    items.forEach(item => item.classList.toggle('lit', y >= item.getBoundingClientRect().top + 34));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
