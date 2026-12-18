/* Procedural member artwork for team profile cards.
 * Placeholder names/initials — swap with real member data later.
 * Runs client-side only (canvas); SSR gets imageless placeholders.
 */

export type ProfileMember = {
  key: string;
  name: string;
  role: string;
  handle: string;
  avatar?: string;
};

const FIELD = '#77dda4';
const SURFACE = '#0d2029';
const PAGE = '#071720';

let logoCache: Promise<HTMLImageElement | null> | null = null;

export function loadRugvedLogo(): Promise<HTMLImageElement | null> {
  if (logoCache) return logoCache;
  logoCache = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/pictures/RUGVED_removedBG.png';
  });
  return logoCache;
}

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

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function drawLogo(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  x: number,
  y: number,
  size: number
) {
  if (!logo) return;
  const s = Math.min(size / logo.width, size / logo.height);
  const w = logo.width * s;
  const h = logo.height * s;
  ctx.drawImage(logo, x - w / 2, y - h / 2, w, h);
}

/** Portrait avatar backdrop (512x640) in RUGVED theme with member initials. */
export function makeMemberAvatar(
  m: { name: string; seed: number },
  logo: HTMLImageElement | null
): string {
  const w = 512;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, SURFACE);
  g.addColorStop(1, PAGE);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(119, 221, 164, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  drawLogo(ctx, logo, w / 2, 92, 96);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 + 20, 130, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(119, 221, 164, 0.14)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = FIELD;
  ctx.stroke();
  ctx.fillStyle = FIELD;
  ctx.font = '800 120px Arial, Helvetica, sans-serif';
  ctx.fillText(initials(m.name), w / 2, h / 2 + 26);
  const rand = mulberry(m.seed * 331 + 7);
  ctx.fillStyle = 'rgba(238, 247, 245, 0.5)';
  for (let i = 0; i < 26; i++) {
    const dx = rand() * w;
    const dy = rand() * h;
    const r = 1 + rand() * 2;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return c.toDataURL('image/png');
}

const PROFILE_NAMES = [
  'Member 01',
  'Member 02',
  'Member 03',
  'Member 04',
  'Member 05',
  'Member 06',
  'Member 07',
];

export function makeProfileMembers(
  div: { code: string; title: string; leadRole: string },
  logo: HTMLImageElement | null
): ProfileMember[] {
  return PROFILE_NAMES.map((name, i) => ({
    key: `${div.code}-${i}`,
    name,
    role: i === 0 ? div.leadRole : `${div.title} Member`,
    handle: `${div.code.toLowerCase().replace('-', '')}-0${i + 1}`,
    avatar: makeMemberAvatar({ name, seed: i + 1 }, logo),
  }));
}

/** SSR-safe first paint: members without generated avatars. */
export function placeholderProfileMembers(div: {
  code: string;
  title: string;
  leadRole: string;
}): ProfileMember[] {
  return PROFILE_NAMES.map((name, i) => ({
    key: `${div.code}-${i}`,
    name,
    role: i === 0 ? div.leadRole : `${div.title} Member`,
    handle: `${div.code.toLowerCase().replace('-', '')}-0${i + 1}`,
  }));
}
