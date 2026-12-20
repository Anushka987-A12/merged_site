/* Procedural milestone artwork for the accomplishments list.
 * Placeholder visuals — swap with real photos later.
 * Runs client-side only (canvas).
 */

function mulberry(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let z = t;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

/** Square themed art tile (640x640): giant year, badge strip, dot field. */
export function makeMilestoneArt(m: {
  year: string;
  badge?: string;
  seed: number;
}): string {
  const s = 640;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#0d2029');
  g.addColorStop(1, '#071720');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(119, 221, 164, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= s; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, s);
    ctx.stroke();
  }
  for (let y = 0; y <= s; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s, y);
    ctx.stroke();
  }

  const rand = mulberry(m.seed * 1013 + 29);
  ctx.fillStyle = 'rgba(105, 201, 219, 0.5)';
  for (let i = 0; i < 34; i++) {
    const dx = rand() * s;
    const dy = rand() * s;
    const r = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#77dda4';
  ctx.font = '800 150px Arial, Helvetica, sans-serif';
  ctx.fillText(m.year.slice(0, 4), s / 2, s / 2 - 20, s - 120);

  if (m.badge) {
    ctx.fillStyle = 'rgba(255, 173, 94, 0.92)';
    ctx.font = '700 30px Arial, Helvetica, sans-serif';
    ctx.fillText(m.badge.slice(0, 26), s / 2, s / 2 + 90, s - 140);
  }

  ctx.fillStyle = '#77dda4';
  ctx.fillRect(0, 0, s, 12);
  return c.toDataURL('image/png');
}
