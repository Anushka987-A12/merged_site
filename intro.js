(() => {
  const root = document.documentElement;
  const intro = document.querySelector('.intro');
  const canvas = document.querySelector('.intro-canvas');
  if (!intro || !canvas) return;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    intro.remove();
    canvas.remove();
    root.classList.remove('intro-lock');
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  };
  if (root.classList.contains('no-intro')) return finish();

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const logo = new Image();
  logo.src = 'pictures/RUGVED_removedBG.png';

  const S = Math.min(220, W * .42); // logo size
  const h = S / 2;
  const k = W < 600 ? .75 : 1;
  // Formation around the logo centre: [dx, dy, size]
  const crew = [[-h, -h, .8], [h, -h, .8], [-h, h, .8], [h, h, .8]]; // four carriers on the logo corners
  for (let i = 1; i <= 4; i++) crew.push([-h - i * 64, -i * 50, .62 - i * .04], [-h - i * 64, i * 50, .62 - i * .04]); // trailing wings
  crew.push([h + 90, -46, .6], [h + 150, 40, .56], [h + 215, -6, .52]); // scouts

  const ARMS = [[-30, -18], [30, -18], [-30, 18], [30, 18]];
  const drawDrone = (s, spin, blink) => {
    ctx.save();
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3d6079';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ARMS.forEach(([x, y]) => { ctx.moveTo(0, 0); ctx.lineTo(x, y); });
    ctx.stroke();
    ARMS.forEach(([x, y], i) => {
      ctx.fillStyle = '#16222b';
      ctx.strokeStyle = 'rgba(120, 165, 205, .8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(170, 205, 235, .4)';
      ctx.beginPath(); ctx.ellipse(x, y, 14, 2.6, spin + i, 0, 7); ctx.fill();
    });
    ctx.fillStyle = '#1d2b35';
    ctx.beginPath(); ctx.roundRect(-18, -9, 36, 18, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgba(109, 245, 154, ${.3 + blink * .7})`;
    ctx.beginPath(); ctx.arc(-6, 0, 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#5abee6';
    ctx.beginPath(); ctx.arc(12, 0, 2.2, 0, 7); ctx.fill();
    ctx.restore();
  };

  const DURATION = 4400;
  const ease = t => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const x0 = -(h + 300), x1 = W + h + 300;
  const y0 = H * .46;
  const start = performance.now();

  const frame = now => {
    if (finished) return;
    const t = Math.min((now - start) / DURATION, 1);
    const x = x0 + ease(t) * (x1 - x0);
    ctx.clearRect(0, 0, W, H);

    // The logo rides in the middle of the swarm
    if (logo.complete && logo.naturalWidth) {
      const ar = logo.naturalHeight / logo.naturalWidth;
      ctx.save();
      ctx.translate(x, y0 + Math.sin(now / 260) * 4);
      ctx.rotate(Math.sin(now / 500) * .03);
      ctx.shadowColor = 'rgba(61, 143, 214, .7)';
      ctx.shadowBlur = 28;
      ctx.drawImage(logo, -h, -h * ar, S, S * ar);
      ctx.restore();
    }

    crew.forEach(([dx, dy, size], i) => {
      const px = x + dx;
      const py = y0 + dy + Math.sin(now / 260 + i * 1.7) * 5;
      const trail = ctx.createLinearGradient(px - 150, 0, px, 0);
      trail.addColorStop(0, 'rgba(61, 143, 214, 0)');
      trail.addColorStop(1, 'rgba(111, 178, 240, .5)');
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px - 150, py); ctx.lineTo(px, py); ctx.stroke();
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(.08);
      drawDrone(size * k, now / 18 + i, (Math.sin(now / 200 + i) + 1) / 2);
      ctx.restore();
    });

    // The cover peels away just ahead of the lead scout
    intro.style.clipPath = `inset(0 0 0 ${Math.min(Math.max(x + h + 280, 0), W)}px)`;
    t < 1 ? requestAnimationFrame(frame) : finish();
  };
  requestAnimationFrame(frame);

  intro.addEventListener('click', finish);
  addEventListener('keydown', finish, { once: true });
})();
