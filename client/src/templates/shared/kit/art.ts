/**
 * Procedural decorative artwork (SVG data URIs) for the Event and Social & NGO designs: shown where the client has not supplied a
 * photograph, and used as ornament. Purely abstract shapes in the design's own colours. It never contains text, people or
 * anything that could pass for real content, so it cannot misrepresent an event or an organisation.
 */
export type ArtKind = 'mesh' | 'grid' | 'rings' | 'stripes' | 'waves' | 'dots' | 'sunburst' | 'petals' | 'blocks' | 'topo' | 'arcs' | 'confetti';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function rng(seed: string) {
  let x = hash(seed) || 1;
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
}

const W = 800;
const H = 600;

/** `colors`: [background, colour 1, colour 2, (colour 3)]. */
export function art(kind: ArtKind, seed: string, colors: string[]): string {
  const [bg, a, b, c = a] = colors;
  const r = rng(`${kind}:${seed}`);
  let body = '';
  switch (kind) {
    case 'mesh':
      body = `<defs><filter id="b"><feGaussianBlur stdDeviation="70"/></filter></defs><g filter="url(#b)">${[a, b, c, a].map((col, i) => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(180 + r() * 180).toFixed(0)}" fill="${col}" opacity="${(0.55 + i * 0.08).toFixed(2)}"/>`).join('')}</g>`;
      break;
    case 'grid': {
      const g = 40;
      let lines = '';
      for (let x = 0; x <= W; x += g) lines += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
      for (let y = 0; y <= H; y += g) lines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
      body = `<g stroke="${a}" stroke-opacity=".35" stroke-width="1">${lines}</g><circle cx="${(W * (0.3 + r() * 0.4)).toFixed(0)}" cy="${(H * (0.3 + r() * 0.4)).toFixed(0)}" r="160" fill="${b}" opacity=".55"/>`;
      break;
    }
    case 'rings':
      body = Array.from({ length: 9 }, (_, i) => `<circle cx="${W * 0.62}" cy="${H * 0.5}" r="${40 + i * 38}" fill="none" stroke="${i % 2 ? a : b}" stroke-width="${2 + (i % 3)}" opacity="${(0.9 - i * 0.07).toFixed(2)}"/>`).join('');
      break;
    case 'stripes':
      body = Array.from({ length: 14 }, (_, i) => `<rect x="${i * 70 - 200}" y="-100" width="34" height="900" fill="${i % 3 === 0 ? b : a}" opacity=".8" transform="rotate(${(18 + r() * 6).toFixed(1)} 400 300)"/>`).join('');
      break;
    case 'waves':
      body = Array.from({ length: 7 }, (_, i) => {
        const y = 140 + i * 60;
        return `<path d="M0 ${y} C 200 ${y - 60 - r() * 40}, 400 ${y + 60 + r() * 40}, 800 ${y - 20}" fill="none" stroke="${i % 2 ? a : b}" stroke-width="${10 - i}" opacity=".75"/>`;
      }).join('');
      break;
    case 'dots':
      body = Array.from({ length: 140 }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(2 + r() * 9).toFixed(1)}" fill="${r() > 0.5 ? a : b}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join('');
      break;
    case 'sunburst':
      body = Array.from({ length: 24 }, (_, i) => `<path d="M400 640 L${(400 + Math.cos((Math.PI * i) / 23 + Math.PI) * 900).toFixed(0)} ${(640 + Math.sin((Math.PI * i) / 23 + Math.PI) * 900).toFixed(0)} L${(400 + Math.cos((Math.PI * (i + 0.5)) / 23 + Math.PI) * 900).toFixed(0)} ${(640 + Math.sin((Math.PI * (i + 0.5)) / 23 + Math.PI) * 900).toFixed(0)}Z" fill="${i % 2 ? a : b}" opacity=".7"/>`).join('') + `<circle cx="400" cy="640" r="150" fill="${c}"/>`;
      break;
    case 'petals':
      body = Array.from({ length: 12 }, (_, i) => `<ellipse cx="400" cy="200" rx="46" ry="150" fill="${i % 2 ? a : b}" opacity=".55" transform="rotate(${i * 30} 400 300)"/>`).join('') + `<circle cx="400" cy="300" r="46" fill="${c}"/>`;
      break;
    case 'blocks':
      body = Array.from({ length: 16 }, () => {
        const w = 60 + r() * 220; const h = 60 + r() * 160;
        return `<rect x="${(r() * (W - w)).toFixed(0)}" y="${(r() * (H - h)).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${r() > 0.5 ? a : b}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
      }).join('');
      break;
    case 'topo':
      body = Array.from({ length: 12 }, (_, i) => `<ellipse cx="${(380 + r() * 40).toFixed(0)}" cy="${(300 + r() * 30).toFixed(0)}" rx="${60 + i * 34}" ry="${36 + i * 24}" fill="none" stroke="${i % 3 === 0 ? b : a}" stroke-width="2" opacity=".7" transform="rotate(${(r() * 20 - 10).toFixed(1)} 400 300)"/>`).join('');
      break;
    case 'arcs':
      body = Array.from({ length: 6 }, (_, i) => `<path d="M${-100 + i * 40} 700 A ${380 - i * 50} ${380 - i * 50} 0 0 1 ${700 - i * 40} 700" fill="none" stroke="${i % 2 ? a : b}" stroke-width="28" opacity=".85"/>`).join('');
      break;
    case 'confetti':
      body = Array.from({ length: 70 }, () => `<rect x="${(r() * W).toFixed(0)}" y="${(r() * H).toFixed(0)}" width="${(8 + r() * 14).toFixed(0)}" height="${(4 + r() * 6).toFixed(0)}" fill="${[a, b, c][Math.floor(r() * 3)]}" transform="rotate(${(r() * 180).toFixed(0)} ${(r() * W).toFixed(0)} ${(r() * H).toFixed(0)})"/>`).join('');
      break;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
