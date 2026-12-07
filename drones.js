document.querySelectorAll('.particle-canvas').forEach(canvas => {
  const container = canvas.parentElement;
  const home = canvas.dataset.scene === 'home';
  const SZ = home ? 1.9 : 1;
  const SP = home ? 3 : 1;
  const ctx = canvas.getContext('2d');
  let stars = [];
  let drones = [];
  let ugvs = [];
  let width = 0;
  let height = 0;
  const ph = Array.from({ length: 6 }, () => Math.random() * Math.PI * 2);

  const THEME = '36, 95, 153';

  function randBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  const ridgeAt = x => height * .8 - (26 * Math.sin(x * .006 + ph[0]) + 15 * Math.sin(x * .016 + ph[1]) + 7 * Math.sin(x * .04 + ph[2]) + 3 * Math.sin(x * .11 + ph[3]));
  const farAt = x => height * .66 - (42 * Math.sin(x * .004 + ph[4]) + 24 * Math.sin(x * .011 + ph[5]) + 11 * Math.sin(x * .029 + ph[0]) + 4 * Math.sin(x * .09 + ph[2]));

  function drawMountains() {
    [
      [farAt, 'rgba(30, 58, 88, .55)', 'rgba(8, 16, 24, 0)', 'rgba(111, 178, 240, .18)'],
      [ridgeAt, 'rgba(16, 34, 52, .9)', 'rgba(2, 4, 6, 1)', 'rgba(111, 178, 240, .35)']
    ].forEach(([fn, top, bottom, rim]) => {
      const grad = ctx.createLinearGradient(0, height * .5, 0, height);
      grad.addColorStop(0, top);
      grad.addColorStop(1, bottom);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 6; x += 6) ctx.lineTo(x, fn(x));
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.beginPath();
      for (let x = 0; x <= width + 6; x += 6) (x ? ctx.lineTo(x, fn(x)) : ctx.moveTo(x, fn(x)));
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  }

  function resize() {
    const prevW = width;
    const rect = { width: innerWidth, height: innerHeight }; // the scene always fills the viewport
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, width * dpr);
    canvas.height = Math.max(1, height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Small size changes (a scrollbar appearing, a mobile address bar) must not restart the scene
    if (drones.length && Math.abs(width - prevW) < 40) return;

    const starCount = Math.min(90, Math.max(30, Math.floor(width / 14)));
    stars = Array.from({ length: starCount }, () => {
      const big = Math.random() < .18;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: big ? randBetween(1.5, 2.6) : randBetween(.5, 1.3),
        phase: Math.random() * Math.PI * 2,
        speed: randBetween(.008, .03),
        flare: big && Math.random() < .6
      };
    });

    const droneCount = home ? Math.max(3, Math.min(6, Math.round(width / 260))) : Math.max(4, Math.min(8, Math.round(width / 200)));

    const buildGroup = (count, dir) => Array.from({ length: count }, (_, index) => {
      const lane = (index + 1) / (count + 1);
      return {
        dir,
        x: dir > 0 ? -160 - randBetween(0, 420) : width + 160 + randBetween(0, 420),
        y: height * .05 + lane * height * .56 + randBetween(-10, 10),
        speed: randBetween(.5, .95) * SP * dir,
        scale: randBetween(.34, .58) * SZ,
        bob: Math.random() * Math.PI * 2,
        bobSpeed: randBetween(.012, .022) * (home ? 1.8 : 1),
        propAngle: Math.random() * Math.PI * 2,
        propSpeed: randBetween(.3, .55) * (home ? 1.6 : 1),
        tilt: randBetween(-.12, .12) * dir,
        lightPhase: Math.random() * Math.PI * 2
      };
    });

    const rightCount = Math.ceil(droneCount / 2);
    drones = buildGroup(rightCount, 1).concat(buildGroup(droneCount - rightCount, -1));

    for (let i = drones.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [drones[i], drones[j]] = [drones[j], drones[i]];
    }

    const ugv = {
      x: width + 40,
      speed: -.8,
      scale: Math.max(.7, Math.min(1.1, width / 1100)),
      track: 0,
      radar: 0,
      bob: 0,
      lightPhase: Math.random() * Math.PI * 2
    };
    if (home) ugv.scale = Math.min(1.15, ugv.scale * 1.1);
    ugvs = [ugv];
    if (home) ugvs.push({ ...ugv, x: width * 1.55 + 40, speed: -.55, scale: ugv.scale * .8, lightPhase: Math.random() * 6 });
  }

  // Home scene: side-view quadcopter
  function drawQuadSide(d) {
    const blink = (Math.sin(d.bob * 2.2 + d.lightPhase) + 1) / 2;
    const rotor = (x, y, k, i) => {
      ctx.fillStyle = '#16222b';
      ctx.strokeStyle = 'rgba(120, 165, 205, .8)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(x - 3.5 * k, y - 3 * k, 7 * k, 6 * k, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(170, 205, 235, .13)';
      ctx.beginPath(); ctx.ellipse(x, y - 5 * k, 22 * k, 3.4 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(215, 238, 252, .6)';
      ctx.beginPath(); ctx.ellipse(x, y - 5 * k, 4 + 18 * k * Math.abs(Math.cos(d.propAngle + i)), 1.5, 0, 0, 7); ctx.fill();
    };
    ctx.lineCap = 'round';
    rotor(-30, -16, .7, 2); rotor(30, -16, .7, 3);
    ctx.strokeStyle = '#4a6a82';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 6); ctx.lineTo(-16, 17); ctx.moveTo(12, 6); ctx.lineTo(16, 17); ctx.moveTo(-24, 17); ctx.lineTo(24, 17);
    ctx.stroke();
    ctx.strokeStyle = '#3d6079';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-38, -10); ctx.moveTo(8, -2); ctx.lineTo(38, -10); ctx.stroke();
    const body = ctx.createLinearGradient(0, -8, 0, 8);
    body.addColorStop(0, '#3a5061'); body.addColorStop(1, '#101a21');
    ctx.fillStyle = body;
    ctx.strokeStyle = 'rgba(130, 175, 215, .85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-17, -8, 34, 16, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(140, 200, 235, .35)';
    ctx.beginPath(); ctx.ellipse(1, -4, 9, 2.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b1218';
    ctx.beginPath(); ctx.arc(10, 9, 5, 0, Math.PI); ctx.fill();
    ctx.fillStyle = 'rgba(90, 200, 235, .9)';
    ctx.beginPath(); ctx.arc(12, 10, 1.8, 0, 7); ctx.fill();
    rotor(-38, -10, 1, 0); rotor(38, -10, 1, 1);
    ctx.fillStyle = `rgba(245, 109, 109, ${.3 + blink * .7})`;
    ctx.beginPath(); ctx.arc(-38, -4, 2, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(109, 245, 154, ${.3 + (1 - blink) * .7})`;
    ctx.beginPath(); ctx.arc(38, -4, 2, 0, 7); ctx.fill();
  }

  // Home scene: six-wheeled rover (drawn facing right, the caller mirrors it)
  function drawRover(u) {
    const beam = ctx.createLinearGradient(46, 0, 120, 0);
    beam.addColorStop(0, 'rgba(200, 230, 255, .22)');
    beam.addColorStop(1, 'rgba(200, 230, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(46, -3); ctx.lineTo(120, -20); ctx.lineTo(120, 16); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#3d6079';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    [[-24, [-40, -24, -6]], [28, [10, 28, 44]]].forEach(([px, xs]) => xs.forEach(x => { ctx.moveTo(px, 8); ctx.lineTo(x, 22); }));
    ctx.stroke();

    [-40, -24, -6, 10, 28, 44].forEach(x => {
      ctx.fillStyle = '#0d1418';
      ctx.strokeStyle = 'rgba(130, 175, 215, .8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, 22, 8, 0, 7); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.translate(x, 22);
      ctx.rotate(-u.track / 8);
      ctx.strokeStyle = 'rgba(90, 130, 165, .7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 1.571) * 7, Math.sin(i * 1.571) * 7); }
      ctx.stroke();
      ctx.restore();
    });

    const hull = ctx.createLinearGradient(0, -20, 0, 8);
    hull.addColorStop(0, '#3a5061'); hull.addColorStop(1, '#101a21');
    ctx.fillStyle = hull;
    ctx.strokeStyle = 'rgba(130, 175, 215, .85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-46, -6); ctx.lineTo(-44, -18); ctx.lineTo(20, -20); ctx.lineTo(44, -8); ctx.lineTo(46, 6); ctx.lineTo(-44, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(140, 200, 235, .25)';
    ctx.beginPath(); ctx.moveTo(-10, -17); ctx.lineTo(16, -18); ctx.lineTo(30, -8); ctx.lineTo(-10, -6); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = '#4a6a82';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, -19); ctx.lineTo(-26, -34); ctx.stroke();
    ctx.fillStyle = '#16222b';
    ctx.strokeStyle = 'rgba(130, 175, 215, .85)';
    ctx.beginPath(); ctx.ellipse(-26, -36, 11, 4, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(109, 245, 154, .8)';
    ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(-26 + Math.cos(u.radar * 2) * 10, -36 + Math.sin(u.radar * 2) * 3.5); ctx.stroke();

    const glow = (Math.sin(u.bob * 1.5) + 1) / 2;
    ctx.fillStyle = `rgba(90, 200, 235, ${.5 + glow * .5})`;
    ctx.beginPath(); ctx.arc(40, -10, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255, 245, 220, .95)';
    ctx.beginPath(); ctx.arc(46, -2, 2.6, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(245, 109, 109, ${.3 + (1 - glow) * .7})`;
    ctx.beginPath(); ctx.arc(-46, -2, 2.4, 0, 7); ctx.fill();
  }

  function drawStars() {
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      star.phase += star.speed;

      const twinkle = (Math.sin(star.phase) + 1) / 2;
      const alpha = .12 + twinkle * .78;

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * .85})`;

      if (star.flare) {
        const len = star.r * (3 + twinkle * 5);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = .8;
        ctx.beginPath();
        ctx.moveTo(star.x - len, star.y);
        ctx.lineTo(star.x + len, star.y);
        ctx.moveTo(star.x, star.y - len);
        ctx.lineTo(star.x, star.y + len);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDrone(drone) {
    drone.x += drone.speed;
    drone.bob += drone.bobSpeed;
    drone.propAngle += drone.propSpeed;

    if (drone.dir > 0 && drone.x > width + 140) {
      drone.x = -140;
      drone.y = randBetween(height * .08, height * .56);
      drone.speed = randBetween(.5, .95) * SP;
      drone.scale = randBetween(.34, .58) * SZ;
    } else if (drone.dir < 0 && drone.x < -140) {
      drone.x = width + 140;
      drone.y = randBetween(height * .08, height * .56);
      drone.speed = -randBetween(.5, .95) * SP;
      drone.scale = randBetween(.34, .58) * SZ;
    }

    const bobY = Math.sin(drone.bob) * 10 + (home ? Math.sin(drone.bob * .35 + drone.lightPhase) * 55 : 0);
    const scale = drone.scale;

    ctx.save();
    if (home) { ctx.shadowColor = 'rgba(61, 143, 214, .6)'; ctx.shadowBlur = 16; }
    ctx.translate(drone.x, drone.y + bobY);
    ctx.rotate(drone.tilt + Math.cos(drone.bob) * .04);
    ctx.scale(scale * drone.dir, scale);

    drawQuadSide(drone);
    ctx.restore();

    const tl = 140 * scale, tx = drone.x - tl * drone.dir, ty = drone.y + bobY;
    const tg = ctx.createLinearGradient(tx, ty, drone.x, ty);
    tg.addColorStop(0, `rgba(${THEME}, 0)`);
    tg.addColorStop(1, 'rgba(111, 178, 240, .35)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(drone.x, ty); ctx.stroke();
  }

  function drawUgv(ugv) {
    if (!ugv) return;

    ugv.x += ugv.speed;
    ugv.track += ugv.speed * .9;
    ugv.radar += .04;
    ugv.bob += .06;

    let groundY, slope;
    if (home) {
      // Sample the ridge at both wheel ends and ease toward it, so the rover glides over bumps
      const half = 45 * ugv.scale;
      const rear = ridgeAt(ugv.x - half), front = ridgeAt(ugv.x + half);
      const targetY = (rear + front) / 2 - 30 * ugv.scale;
      const targetA = Math.atan2(front - rear, half * 2);
      if (ugv.sy === undefined) { ugv.sy = targetY; ugv.sa = targetA; }
      ugv.sy += (targetY - ugv.sy) * .08;
      ugv.sa += (targetA - ugv.sa) * .06;
      groundY = ugv.sy;
      slope = ugv.sa;
    } else {
      groundY = height - Math.max(40, Math.min(60, height * .08));
      slope = 0;
    }
    if (ugv.x < -220) {
      ugv.x = width + 200;
    }

    const scale = ugv.scale;
    const bounce = Math.sin(ugv.bob) * (home ? .4 : 1.2);

    ctx.save();
    if (home) { ctx.shadowColor = 'rgba(61, 143, 214, .6)'; ctx.shadowBlur = 16; }
    ctx.translate(ugv.x, groundY + bounce);
    ctx.rotate(slope);
    ctx.scale(-scale, scale);
    drawRover(ugv);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (home) {
      drawMountains();
      ugvs.forEach(drawUgv);
      drones.forEach(drawDrone);
    } else {
      drawStars();
      drones.forEach(drawDrone);
      ugvs.forEach(drawUgv);
    }
    requestAnimationFrame(draw);
  }

  resize();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  const containerObserver = new ResizeObserver(() => resize());
  containerObserver.observe(container);
});