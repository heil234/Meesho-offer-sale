// Generates every local image used by the storefront (products, categories,
// banners, logo, icons) as lightweight SVG illustrations.
// Run with: npm run assets
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => join(root, 'public', 'assets', p);
const seeds = JSON.parse(readFileSync(join(root, 'src/data/productSeeds.json'), 'utf8'));

for (const dir of ['products', 'categories', 'banners', 'icons', 'logo']) {
  mkdirSync(out(dir), { recursive: true });
}

/* ---------- colour helpers ---------- */
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r, g, b) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (hex, target, amt) => {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  return rgbToHex(...a.map((v, i) => v + (b[i] - v) * amt));
};
const lighten = (hex, amt) => mix(hex, '#ffffff', amt);
const darken = (hex, amt) => mix(hex, '#000000', amt);
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

/* ---------- textile patterns ---------- */
const patternFor = (kind, accent) => {
  const map = {
    kurti: `<circle cx="12" cy="12" r="3" fill="${accent}" opacity=".55"/><circle cx="0" cy="0" r="1.6" fill="${accent}" opacity=".5"/><circle cx="24" cy="24" r="1.6" fill="${accent}" opacity=".5"/>`,
    saree: `<path d="M12 4 L20 12 L12 20 L4 12 Z" fill="none" stroke="${accent}" stroke-width="1.4" opacity=".55"/>`,
    shirt: `<path d="M0 12 H24 M12 0 V24" stroke="${accent}" stroke-width="2" opacity=".28"/>`,
    dress: `<circle cx="6" cy="6" r="2.6" fill="${accent}" opacity=".5"/><circle cx="18" cy="18" r="2.6" fill="${accent}" opacity=".5"/>`,
    frock: `<circle cx="12" cy="12" r="2" fill="${accent}" opacity=".6"/>`,
    bedsheet: `<path d="M0 24 L24 0" stroke="${accent}" stroke-width="3" opacity=".35"/>`,
    cushion: `<circle cx="12" cy="12" r="5" fill="none" stroke="${accent}" stroke-width="2" opacity=".55"/>`,
    pan: `<circle cx="5" cy="7" r="1.2" fill="#fff" opacity=".25"/><circle cx="17" cy="15" r="1" fill="#fff" opacity=".2"/><circle cx="10" cy="20" r=".8" fill="#fff" opacity=".2"/>`,
  };
  return map[kind] ?? '';
};

/* ---------- shape library (400 x 500 canvas) ---------- */
const fabric = (d, c, extra = '') =>
  `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#pat)"/><path d="${d}" fill="url(#sh)"/>${extra}`;

const tee = (c, a, bottom = 420, graphic = true) => {
  const d = `M150 85 Q200 118 250 85 L330 120 L348 192 L296 204 L290 168 L290 ${bottom} L110 ${bottom} L110 168 L104 204 L52 192 L70 120 Z`;
  return fabric(
    d,
    c,
    `<path d="M150 85 Q200 118 250 85" fill="none" stroke="${darken(c, 0.25)}" stroke-width="8"/>` +
      (graphic ? `<circle cx="200" cy="${(168 + bottom) / 2}" r="38" fill="${a}" opacity=".85"/><path d="M182 ${(168 + bottom) / 2} l12 12 l24 -24" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>` : ''),
  );
};

const shapes = {
  kurti: (c, a) =>
    fabric(
      'M160 70 Q200 100 240 70 L290 85 L335 175 L300 192 L282 160 L292 440 L108 440 L118 160 L100 192 L65 175 L110 85 Z',
      c,
      `<path d="M160 70 Q200 128 240 70" fill="none" stroke="${a}" stroke-width="7"/>
       <path d="M200 112 L200 310" stroke="${a}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
       <path d="M110 418 L290 418 L292 440 L108 440 Z" fill="${a}" opacity=".9"/>`,
    ),
  saree: (c, a) => {
    const d1 = darken(c, 0.3);
    return `<rect x="84" y="316" width="232" height="96" rx="12" fill="${d1}"/>
      <rect x="84" y="388" width="232" height="16" fill="${a}" opacity=".9"/>
      <rect x="72" y="230" width="256" height="104" rx="12" fill="${darken(c, 0.12)}"/>
      <rect x="72" y="306" width="256" height="18" fill="${a}" opacity=".9"/>
      ${fabric('M60 110 Q60 98 72 98 L328 98 Q340 98 340 110 L340 244 L60 244 Z', c)}
      <rect x="60" y="214" width="280" height="22" fill="${a}"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${88 + i * 37}" cy="225" r="5" fill="${c}"/>`).join('')}
      <path d="M260 98 L340 98 L340 244 Z" fill="${a}" opacity=".35"/>`;
  },
  dress: (c, a) =>
    fabric(
      'M168 60 L182 60 L190 110 L210 110 L218 60 L232 60 L245 150 L332 440 L68 440 L155 150 Z',
      c,
      `<rect x="153" y="148" width="94" height="16" rx="4" fill="${a}" opacity=".9"/>
       <path d="M68 440 Q200 420 332 440" fill="none" stroke="${darken(c, 0.2)}" stroke-width="6"/>`,
    ),
  top: (c, a) => tee(c, a, 380),
  tshirt: (c, a) => tee(c, a, 430),
  shirt: (c, a) => {
    const d = 'M150 80 Q200 100 250 80 L320 110 L350 300 L310 306 L290 172 L290 430 L110 430 L110 172 L90 306 L50 300 L80 110 Z';
    const lc = lighten(c, 0.25);
    return fabric(
      d,
      c,
      `<path d="M162 78 L200 136 L184 154 L146 96 Z" fill="${lc}"/><path d="M238 78 L200 136 L216 154 L254 96 Z" fill="${lc}"/>
       <path d="M200 136 L200 430" stroke="${darken(c, 0.25)}" stroke-width="3"/>
       ${[175, 220, 265, 310, 355, 400].map((y) => `<circle cx="200" cy="${y}" r="5" fill="${a}"/>`).join('')}
       <rect x="226" y="184" width="42" height="46" rx="4" fill="none" stroke="${darken(c, 0.25)}" stroke-width="3"/>`,
    );
  },
  kurta: (c, a) =>
    fabric(
      'M160 72 L240 72 L300 95 L332 232 L300 238 L285 150 L292 448 L108 448 L115 150 L100 238 L68 232 L100 95 Z',
      c,
      `<rect x="168" y="58" width="64" height="18" rx="5" fill="${a}"/>
       <path d="M200 76 L200 210" stroke="${a}" stroke-width="6"/>
       ${[100, 135, 170].map((y) => `<circle cx="200" cy="${y}" r="6" fill="${darken(a, 0.2)}"/>`).join('')}
       <path d="M108 430 L292 430" stroke="${a}" stroke-width="6"/>`,
    ),
  frock: (c, a) =>
    fabric(
      'M165 90 Q200 112 235 90 L258 100 L284 142 L256 158 L244 140 L240 200 L322 400 Q200 432 78 400 L160 200 L156 140 L144 158 L116 142 L142 100 Z',
      c,
      `<rect x="158" y="196" width="84" height="16" rx="6" fill="${a}"/>
       <path d="M86 384 Q107 366 128 384 T170 384 T212 384 T254 384 T296 384 T318 392" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/>
       <circle cx="200" cy="204" r="12" fill="${lighten(a, 0.3)}"/>`,
    ),
  romper: (c, a) =>
    fabric(
      'M155 100 Q200 126 245 100 L302 126 L292 178 L266 172 L266 300 Q266 362 240 382 L214 382 L206 332 L194 332 L186 382 L160 382 Q134 362 134 300 L134 172 L108 178 L98 126 Z',
      c,
      `<circle cx="200" cy="232" r="34" fill="${a}" opacity=".9"/><circle cx="188" cy="224" r="5" fill="${c}"/><circle cx="212" cy="224" r="5" fill="${c}"/>
       <path d="M186 244 Q200 256 214 244" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
       ${[136, 160].map((y) => `<circle cx="200" cy="${y}" r="5" fill="${a}"/>`).join('')}`,
    ),
  jeans: (c, a) =>
    fabric(
      'M125 60 L275 60 L296 446 L214 446 L200 172 L186 446 L104 446 Z',
      c,
      `<rect x="125" y="60" width="150" height="26" fill="${darken(c, 0.2)}"/>
       <circle cx="200" cy="73" r="5" fill="${a}"/>
       <path d="M140 90 Q150 128 182 128 M260 90 Q250 128 218 128" fill="none" stroke="${a}" stroke-width="3" stroke-dasharray="6 5"/>
       <path d="M124 110 L112 430 M276 110 L288 430" stroke="${a}" stroke-width="3" stroke-dasharray="6 6" opacity=".7"/>`,
    ),
  pan: (c, a) => `<rect x="268" y="244" width="124" height="32" rx="16" fill="${a}" transform="rotate(-28 268 260)"/>
    <circle cx="170" cy="262" r="124" fill="${darken(c, 0.15)}"/>
    <circle cx="170" cy="262" r="104" fill="${c}"/><circle cx="170" cy="262" r="104" fill="url(#pat)"/>
    <path d="M110 200 Q140 170 180 168" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".25"/>`,
  bedsheet: (c, a) => `<rect x="66" y="284" width="268" height="122" rx="14" fill="${darken(c, 0.12)}"/>
    ${fabric('M60 250 Q60 236 74 236 L326 236 Q340 236 340 250 L340 360 L60 360 Z', c)}
    <path d="M60 336 L340 336" stroke="${a}" stroke-width="10" opacity=".85"/>
    <rect x="78" y="128" width="116" height="92" rx="34" fill="${lighten(c, 0.35)}"/><rect x="206" y="128" width="116" height="92" rx="34" fill="${lighten(c, 0.35)}"/>
    <rect x="78" y="128" width="116" height="92" rx="34" fill="url(#pat)"/><rect x="206" y="128" width="116" height="92" rx="34" fill="url(#pat)"/>`,
  cushion: (c, a) => `<rect x="140" y="110" width="200" height="200" rx="34" fill="${darken(c, 0.2)}" transform="rotate(8 240 210)"/>
    ${fabric('M96 176 Q96 146 126 146 L274 146 Q304 146 304 176 L304 324 Q304 354 274 354 L126 354 Q96 354 96 324 Z', c)}
    <circle cx="200" cy="250" r="46" fill="none" stroke="${a}" stroke-width="10"/><circle cx="200" cy="250" r="14" fill="${a}"/>`,
  jars: (c, a) =>
    [
      [62, 210, 84],
      [158, 150, 88],
      [258, 240, 80],
    ]
      .map(
        ([x, y, w]) => `<rect x="${x}" y="${y + 26}" width="${w}" height="${410 - y - 26}" rx="16" fill="${lighten(c, 0.75)}" stroke="${lighten(c, 0.4)}" stroke-width="3"/>
      <rect x="${x + 8}" y="${y + 90}" width="${w - 16}" height="${410 - y - 104}" rx="10" fill="${lighten(c, 0.35)}"/>
      <rect x="${x - 4}" y="${y}" width="${w + 8}" height="32" rx="10" fill="${c}"/><rect x="${x + 6}" y="${y + 8}" width="${w - 12}" height="6" rx="3" fill="${a}" opacity=".6"/>`,
      )
      .join(''),
  lamp: (c, a) => `<circle cx="200" cy="200" r="150" fill="url(#glow)"/>
    <path d="M132 112 L268 112 L312 252 L88 252 Z" fill="${c}"/><path d="M132 112 L268 112 L312 252 L88 252 Z" fill="url(#sh)"/>
    <rect x="192" y="252" width="16" height="142" fill="${a}"/><ellipse cx="200" cy="404" rx="84" ry="20" fill="${a}"/>`,
  bottle: (c, a) => `<rect x="158" y="132" width="84" height="296" rx="36" fill="${c}"/><rect x="158" y="132" width="84" height="296" rx="36" fill="url(#sh)"/>
    <rect x="168" y="86" width="64" height="56" rx="12" fill="${darken(c, 0.35)}"/>
    <rect x="158" y="246" width="84" height="40" fill="${a}"/>
    <rect x="174" y="160" width="10" height="70" rx="5" fill="#fff" opacity=".35"/>`,
  lipstick: (c, a) =>
    [118, 200, 282]
      .map(
        (x, i) => `<path d="M${x - 20} ${208 + i * 8} L${x + 20} ${190 + i * 8} L${x + 20} ${262 + i * 8} L${x - 20} ${262 + i * 8} Z" fill="${mix(c, i === 1 ? '#ff4081' : '#4a0018', i === 0 ? 0 : 0.3)}"/>
      <rect x="${x - 24}" y="${262 + i * 8}" width="48" height="40" fill="#D4AF37"/>
      <rect x="${x - 28}" y="${302 + i * 8}" width="56" height="${118 - i * 8}" rx="6" fill="${a}"/>`,
      )
      .join(''),
  serum: (c, a) => `<ellipse cx="200" cy="114" rx="24" ry="36" fill="${darken(c, 0.5)}"/>
    <rect x="174" y="146" width="52" height="58" rx="6" fill="${darken(c, 0.4)}"/>
    <rect x="146" y="198" width="108" height="214" rx="22" fill="${c}"/><rect x="146" y="198" width="108" height="214" rx="22" fill="url(#sh)"/>
    <rect x="160" y="262" width="80" height="90" rx="8" fill="${a}"/><rect x="174" y="282" width="52" height="8" rx="4" fill="${c}"/><rect x="180" y="302" width="40" height="6" rx="3" fill="${c}" opacity=".6"/>`,
  perfume: (c, a) => `<rect x="164" y="102" width="72" height="62" rx="10" fill="${darken(c, 0.4)}"/>
    <rect x="182" y="160" width="36" height="34" fill="#B0BEC5"/>
    <rect x="114" y="190" width="172" height="214" rx="28" fill="${c}"/><rect x="114" y="190" width="172" height="214" rx="28" fill="url(#sh)"/>
    <rect x="150" y="260" width="100" height="70" rx="6" fill="${a}"/><rect x="132" y="206" width="14" height="120" rx="7" fill="#fff" opacity=".35"/>`,
  cream: (c, a) => `<rect x="110" y="236" width="180" height="150" rx="28" fill="${c}"/><rect x="110" y="236" width="180" height="150" rx="28" fill="url(#sh)"/>
    <rect x="98" y="192" width="204" height="58" rx="18" fill="${darken(c, 0.3)}"/>
    <rect x="140" y="276" width="120" height="72" rx="10" fill="${a}"/>
    <path d="M200 290 Q220 312 200 334 Q180 312 200 290 Z" fill="${c}"/>`,
  necklace: (c, a) => {
    const beads = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const x = (1 - t) ** 2 * 90 + 2 * (1 - t) * t * 200 + t * t * 310;
      const y = (1 - t) ** 2 * 110 + 2 * (1 - t) * t * 370 + t * t * 110;
      beads.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 3 === 0 ? 10 : 7}" fill="${i % 3 === 0 ? a : c}"/>`);
    }
    return `<path d="M90 110 Q200 370 310 110" fill="none" stroke="${darken(c, 0.2)}" stroke-width="4"/>${beads.join('')}
      <path d="M200 252 L238 300 L200 372 L162 300 Z" fill="${c}"/><path d="M200 268 L224 300 L200 346 L176 300 Z" fill="${a}"/>
      <circle cx="200" cy="384" r="9" fill="${c}"/>`;
  },
  earrings: (c, a) =>
    [138, 262]
      .map(
        (x) => `<path d="M${x} 110 q-18 -26 0 -40" fill="none" stroke="${darken(c, 0.3)}" stroke-width="4"/>
      <circle cx="${x}" cy="150" r="22" fill="${c}"/><circle cx="${x}" cy="150" r="10" fill="${a}"/>
      <rect x="${x - 3}" y="170" width="6" height="34" fill="${darken(c, 0.2)}"/>
      <path d="M${x - 50} 300 Q${x - 44} 210 ${x} 204 Q${x + 44} 210 ${x + 50} 300 Z" fill="${c}"/><path d="M${x - 50} 300 Q${x - 44} 210 ${x} 204 Q${x + 44} 210 ${x + 50} 300 Z" fill="url(#sh)"/>
      ${[-40, -20, 0, 20, 40].map((dx) => `<circle cx="${x + dx}" cy="${314}" r="8" fill="${a}"/>`).join('')}`,
      )
      .join(''),
  bangles: (c, a) =>
    [0, 1, 2, 3]
      .map(
        (i) => `<ellipse cx="200" cy="${178 + i * 52}" rx="122" ry="42" fill="none" stroke="${i % 2 ? darken(c, 0.12) : c}" stroke-width="18"/>
      <ellipse cx="200" cy="${172 + i * 52}" rx="118" ry="38" fill="none" stroke="${a}" stroke-width="3" opacity=".7"/>`,
      )
      .join(''),
  ring: (c, a) => `<ellipse cx="200" cy="300" rx="94" ry="84" fill="none" stroke="${c}" stroke-width="22"/>
    <ellipse cx="200" cy="296" rx="94" ry="84" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>
    <path d="M150 200 L170 160 L230 160 L250 200 L200 250 Z" fill="${a}" stroke="${darken(c, 0.3)}" stroke-width="3"/>
    <path d="M150 200 L250 200 M170 160 L190 200 L200 250 L210 200 L230 160" fill="none" stroke="${darken(c, 0.3)}" stroke-width="2"/>`,
  handbag: (c, a) => `<path d="M138 204 Q138 108 200 108 Q262 108 262 204" fill="none" stroke="${darken(c, 0.35)}" stroke-width="16" stroke-linecap="round"/>
    <path d="M88 200 L312 200 L334 410 Q334 432 312 432 L88 432 Q66 432 66 410 Z" fill="${c}"/><path d="M88 200 L312 200 L334 410 Q334 432 312 432 L88 432 Q66 432 66 410 Z" fill="url(#sh)"/>
    <path d="M88 200 L312 200 L318 270 Q200 300 82 270 Z" fill="${darken(c, 0.15)}"/>
    <rect x="184" y="268" width="32" height="28" rx="6" fill="#D4AF37"/><path d="M96 410 L304 410" stroke="${a}" stroke-width="3" stroke-dasharray="6 6"/>`,
  backpack: (c, a) => `<path d="M160 116 Q160 76 200 76 Q240 76 240 116" fill="none" stroke="${darken(c, 0.3)}" stroke-width="12"/>
    <rect x="108" y="110" width="184" height="324" rx="54" fill="${c}"/><rect x="108" y="110" width="184" height="324" rx="54" fill="url(#sh)"/>
    <rect x="134" y="262" width="132" height="140" rx="28" fill="${darken(c, 0.18)}"/>
    <path d="M150 292 L250 292" stroke="${a}" stroke-width="6" stroke-linecap="round"/><rect x="190" y="282" width="20" height="22" rx="4" fill="${a}"/>
    <path d="M140 170 Q200 150 260 170" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/>`,
  clutch: (c, a) => `<path d="M100 214 Q200 120 300 214" fill="none" stroke="#C9A227" stroke-width="5" stroke-dasharray="4 4"/>
    <rect x="68" y="204" width="264" height="156" rx="22" fill="${c}"/><rect x="68" y="204" width="264" height="156" rx="22" fill="url(#sh)"/>
    <path d="M68 222 L200 304 L332 222 L332 226 Q332 204 310 204 L90 204 Q68 204 68 226 Z" fill="${darken(c, 0.18)}"/>
    <circle cx="200" cy="300" r="15" fill="${a}" stroke="${darken(c, 0.3)}" stroke-width="3"/>
    ${[110, 140, 260, 290].map((x) => `<circle cx="${x}" cy="336" r="5" fill="${a}"/>`).join('')}`,
  wallet: (c, a) => `<rect x="206" y="150" width="96" height="70" rx="8" fill="${a}"/>
    <rect x="88" y="172" width="224" height="176" rx="18" fill="${c}"/><rect x="88" y="172" width="224" height="176" rx="18" fill="url(#sh)"/>
    <rect x="102" y="186" width="196" height="148" rx="12" fill="none" stroke="${a}" stroke-width="3" stroke-dasharray="7 6"/>
    <path d="M200 172 L200 348" stroke="${darken(c, 0.3)}" stroke-width="4"/>`,
  sneaker: (c, a) => `<path d="M58 332 Q58 272 110 262 L172 250 Q204 198 244 208 L284 228 Q334 250 348 302 L352 342 L58 346 Z" fill="${c}" stroke="${darken(c, 0.25)}" stroke-width="4"/>
    <path d="M58 332 Q58 272 110 262 L172 250 Q204 198 244 208 L284 228 Q334 250 348 302 L352 342 L58 346 Z" fill="url(#sh)"/>
    <path d="M52 340 L358 340 L358 364 Q358 378 344 378 L66 378 Q52 378 52 364 Z" fill="${luminance(c) > 0.8 ? '#ECEFF1' : '#FAFAFA'}" stroke="${darken(c, 0.25)}" stroke-width="3"/>
    <path d="M120 300 Q220 270 320 318" fill="none" stroke="${a}" stroke-width="10" stroke-linecap="round"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${190 + i * 18} ${232 + i * 6} l18 -12" stroke="${a}" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
  heels: (c, a) => `<path d="M68 338 Q186 330 262 298 L334 298 L334 322 L304 322 L304 402 L272 402 L266 336 Q172 368 68 368 Z" fill="${a}"/>
    <path d="M84 336 Q120 270 170 258 Q150 300 132 334 Z" fill="${c}"/><path d="M180 326 Q214 240 266 230 Q284 260 262 298 Q226 318 180 326 Z" fill="${c}"/>
    <path d="M262 232 Q292 214 316 240" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/><circle cx="318" cy="244" r="7" fill="#D4AF37"/>`,
  slipper: (c, a) =>
    [146, 254]
      .map((x) => {
        const d = `M${x} 108 C ${x + 56} 108 ${x + 50} 262 ${x + 42} 330 C ${x + 36} 400 ${x + 22} 422 ${x} 422 C ${x - 22} 422 ${x - 38} 400 ${x - 44} 330 C ${x - 50} 262 ${x - 56} 108 ${x} 108 Z`;
        return `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#sh)"/>
        <path d="M${x - 44} 240 Q${x} 150 ${x + 44} 240" fill="none" stroke="${a}" stroke-width="16" stroke-linecap="round"/>
        <circle cx="${x}" cy="176" r="8" fill="${a}"/>`;
      })
      .join(''),
  earbuds: (c, a) => `<circle cx="160" cy="150" r="34" fill="${c}"/><rect x="150" y="160" width="20" height="78" rx="10" fill="${c}"/>
    <circle cx="240" cy="150" r="34" fill="${c}"/><rect x="230" y="160" width="20" height="78" rx="10" fill="${c}"/>
    <circle cx="160" cy="150" r="14" fill="${a}" opacity=".7"/><circle cx="240" cy="150" r="14" fill="${a}" opacity=".7"/>
    <rect x="112" y="250" width="176" height="150" rx="62" fill="${lighten(c, 0.12)}"/><rect x="112" y="250" width="176" height="150" rx="62" fill="url(#sh)"/>
    <path d="M112 300 L288 300" stroke="${darken(c, 0.4)}" stroke-width="3"/><circle cx="200" cy="350" r="6" fill="${a}"/>`,
  smartwatch: (c, a) => `<rect x="162" y="62" width="76" height="376" rx="30" fill="${darken(c, 0.15)}"/>
    ${[110, 360, 390].map((y) => `<circle cx="200" cy="${y}" r="5" fill="${darken(c, 0.45)}"/>`).join('')}
    <rect x="124" y="156" width="152" height="188" rx="40" fill="${c}"/><rect x="138" y="170" width="124" height="160" rx="30" fill="#0d0f12"/>
    <text x="200" y="244" font-family="Arial, sans-serif" font-size="40" font-weight="700" fill="#fff" text-anchor="middle">10:09</text>
    <path d="M176 284 q8 -12 16 0 q8 -12 16 0 q0 12 -16 22 q-16 -10 -16 -22z" fill="${a}"/><rect x="286" y="226" width="10" height="48" rx="5" fill="${c}"/>`,
  headphones: (c, a) => `<path d="M100 290 Q100 112 200 112 Q300 112 300 290" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round"/>
    <rect x="62" y="252" width="80" height="132" rx="34" fill="${c}"/><rect x="258" y="252" width="80" height="132" rx="34" fill="${c}"/>
    <rect x="62" y="252" width="80" height="132" rx="34" fill="url(#sh)"/><rect x="258" y="252" width="80" height="132" rx="34" fill="url(#sh)"/>
    <rect x="124" y="268" width="26" height="100" rx="12" fill="${a}"/><rect x="250" y="268" width="26" height="100" rx="12" fill="${a}"/>`,
  speaker: (c, a) => {
    const holes = [];
    for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) holes.push(`<circle cx="${134 + k * 22}" cy="${214 + r * 24}" r="5" fill="${a}" opacity=".55"/>`);
    return `<path d="M150 172 Q150 132 200 132 Q250 132 250 172" fill="none" stroke="${a}" stroke-width="12"/>
      <rect x="100" y="168" width="200" height="224" rx="52" fill="${c}"/><rect x="100" y="168" width="200" height="224" rx="52" fill="url(#sh)"/>${holes.join('')}
      <rect x="166" y="360" width="68" height="12" rx="6" fill="${a}"/>`;
  },
  powerbank: (c, a) => `<rect x="128" y="96" width="144" height="308" rx="24" fill="${c}" stroke="#B0BEC5" stroke-width="3"/><rect x="128" y="96" width="144" height="308" rx="24" fill="url(#sh)"/>
    <path d="M208 180 L176 254 L202 254 L190 320 L228 236 L202 236 Z" fill="${a}"/>
    ${[0, 1, 2, 3].map((i) => `<circle cx="${170 + i * 20}" cy="364" r="5" fill="${i < 3 ? a : '#CFD8DC'}"/>`).join('')}
    <rect x="182" y="398" width="36" height="10" rx="3" fill="#90A4AE"/>`,
  sunglasses: (c, a) => `<path d="M60 220 L20 206 M340 220 L380 206" stroke="${darken(c, 0.2)}" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 214 Q70 190 100 190 L170 190 Q190 190 186 214 L178 262 Q170 306 128 306 Q78 306 72 262 Z" fill="${c}"/>
    <path d="M330 214 Q330 190 300 190 L230 190 Q210 190 214 214 L222 262 Q230 306 272 306 Q322 306 328 262 Z" fill="${c}"/>
    <path d="M186 210 Q200 196 214 210" fill="none" stroke="${a}" stroke-width="7"/>
    <path d="M86 204 L172 204" stroke="${a}" stroke-width="5"/><path d="M228 204 L314 204" stroke="${a}" stroke-width="5"/>
    <path d="M96 236 L130 214 M110 262 L156 230" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".3"/>
    <path d="M244 236 L278 214 M258 262 L304 230" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".3"/>`,
  watch: (c, a) => `<rect x="168" y="58" width="64" height="134" rx="12" fill="${c}"/><rect x="168" y="308" width="64" height="134" rx="12" fill="${c}"/>
    ${[90, 120, 380, 410].map((y) => `<rect x="182" y="${y}" width="36" height="5" rx="2" fill="${darken(c, 0.3)}"/>`).join('')}
    <circle cx="200" cy="250" r="88" fill="${a}"/><circle cx="200" cy="250" r="74" fill="#FFF8E7"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const ang = (i * Math.PI) / 6;
      return `<line x1="${(200 + Math.sin(ang) * 62).toFixed(1)}" y1="${(250 - Math.cos(ang) * 62).toFixed(1)}" x2="${(200 + Math.sin(ang) * 70).toFixed(1)}" y2="${(250 - Math.cos(ang) * 70).toFixed(1)}" stroke="#333" stroke-width="${i % 3 ? 2 : 4}"/>`;
    }).join('')}
    <path d="M200 250 L200 202 M200 250 L236 268" stroke="#222" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="250" r="7" fill="${a}"/>
    <rect x="286" y="240" width="14" height="22" rx="4" fill="${a}"/>`,
  cap: (c, a) => `<path d="M86 300 Q86 146 216 146 Q332 146 332 300 Z" fill="${c}"/><path d="M86 300 Q86 146 216 146 Q332 146 332 300 Z" fill="url(#sh)"/>
    <path d="M216 146 Q170 210 176 300 M216 146 Q272 210 270 300" fill="none" stroke="${darken(c, 0.25)}" stroke-width="3"/>
    <circle cx="216" cy="146" r="10" fill="${darken(c, 0.2)}"/>
    <path d="M58 300 Q200 268 344 300 L356 322 Q200 300 54 334 Z" fill="${darken(c, 0.15)}"/>
    <rect x="200" y="210" width="44" height="26" rx="5" fill="${a}"/>`,
};

/* ---------- SVG document builders ---------- */
const defs = (seed, bgA, bgB) => `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></linearGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="${lighten(seed.color, 0.4)}" stop-opacity=".7"/><stop offset="1" stop-color="${seed.color}" stop-opacity="0"/></radialGradient>
  <pattern id="pat" width="24" height="24" patternUnits="userSpaceOnUse">${patternFor(seed.kind, seed.accent)}</pattern>
</defs>`;

const background = (seed, variant) => {
  const light = luminance(seed.color) > 0.8;
  const base = light ? '#D9DEE6' : seed.color;
  if (variant === 2) return [lighten(seed.accent === '#FFFFFF' ? base : seed.accent, 0.82), lighten(base, 0.88)];
  if (variant === 3) return ['#F4F4F6', lighten(base, 0.8)];
  return [lighten(base, 0.9), lighten(base, 0.78)];
};

const productSvg = (seed, variant) => {
  const [bgA, bgB] = background(seed, variant);
  const draw = shapes[seed.kind];
  if (!draw) throw new Error(`No shape for kind "${seed.kind}"`);
  const art = draw(seed.color, seed.accent);
  const transform =
    variant === 2 ? 'translate(200 250) scale(1.32) translate(-200 -250)' : variant === 3 ? 'translate(200 250) scale(.82) rotate(-6) translate(-200 -250)' : '';
  const deco =
    variant === 3
      ? `<circle cx="340" cy="70" r="46" fill="${lighten(seed.color, 0.6)}" opacity=".6"/><circle cx="56" cy="440" r="30" fill="${lighten(seed.accent, 0.3)}" opacity=".5"/>`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">${defs(seed, bgA, bgB)}
<rect width="400" height="500" fill="url(#bg)"/>${deco}
<ellipse cx="200" cy="462" rx="150" ry="14" fill="#000" opacity=".07"/>
<g transform="${transform}">${art}</g></svg>`;
};

for (const seed of seeds) {
  for (const v of [1, 2, 3]) writeFileSync(out(`products/${seed.id}-${v}.svg`), productSvg(seed, v));
}

/* ---------- categories ---------- */
const categoryArt = {
  'women-ethnic': 'p001',
  'women-western': 'p008',
  men: 'p014',
  kids: 'p020',
  'home-kitchen': 'p025',
  'beauty-health': 'p033',
  jewellery: 'p036',
  bags: 'p041',
  footwear: 'p046',
  electronics: 'p053',
  accessories: 'p056',
};
for (const [cat, pid] of Object.entries(categoryArt)) {
  const seed = seeds.find((s) => s.id === pid);
  const base = luminance(seed.color) > 0.8 ? '#B0BEC5' : seed.color;
  writeFileSync(
    out(`categories/${cat}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">${defs(seed, lighten(base, 0.86), lighten(base, 0.7))}
<rect width="240" height="240" fill="url(#bg)"/><circle cx="196" cy="40" r="34" fill="#fff" opacity=".35"/>
<g transform="translate(120 128) scale(.48) translate(-200 -250)">${shapes[seed.kind](seed.color, seed.accent)}</g></svg>`,
  );
}

/* ---------- banners ---------- */
const bySeed = (id) => seeds.find((s) => s.id === id);
const bannerSpecs = [
  { id: 'hero-festive', from: '#5B1563', to: '#A23A8F', items: ['p003', 'p001', 'p036', 'p037'] },
  { id: 'hero-gadgets', from: '#0D2B5C', to: '#2B6CB0', items: ['p053', 'p046', 'p052', 'p051'] },
  { id: 'hero-home', from: '#B64A1E', to: '#F08A4B', items: ['p026', 'p025', 'p028', 'p029'] },
];
const card = (seed, x, y, s, r = 0) => {
  const bg = luminance(seed.color) > 0.8 ? '#E3E7EE' : lighten(seed.color, 0.86);
  return `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-110 * s}" y="${-138 * s}" width="${220 * s}" height="${276 * s}" rx="${22 * s}" fill="${bg}"/>
  <g transform="scale(${0.5 * s}) translate(-200 -250)">${shapes[seed.kind](seed.color, seed.accent)}</g></g>`;
};
for (const b of bannerSpecs) {
  const [a, bb, c, d] = b.items.map(bySeed);
  const bannerDefs = `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.from}"/><stop offset="1" stop-color="${b.to}"/></linearGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <pattern id="pat" width="24" height="24" patternUnits="userSpaceOnUse"/></defs>`;
  const blobs = (w, h) =>
    `<circle cx="${w * 0.72}" cy="${h * 0.5}" r="${h * 0.62}" fill="#fff" opacity=".08"/><circle cx="${w * 0.95}" cy="${h * 0.1}" r="${h * 0.3}" fill="#fff" opacity=".08"/><circle cx="${w * 0.05}" cy="${h * 1.05}" r="${h * 0.35}" fill="#000" opacity=".08"/>`;
  writeFileSync(
    out(`banners/${b.id}-desktop.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 480" width="1440" height="480" preserveAspectRatio="xMidYMid slice">${bannerDefs}
<rect width="1440" height="480" fill="url(#bg)"/>${blobs(1440, 480)}
${card(a, 880, 250, 1.25, -6)}${card(bb, 1080, 230, 1.35, 4)}${card(c, 1270, 270, 1.1, 8)}${card(d, 1160, 400, 0.6, -4)}</svg>`,
  );
  writeFileSync(
    out(`banners/${b.id}-mobile.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 560" width="720" height="560">${bannerDefs}
<rect width="720" height="560" fill="url(#bg)"/>${blobs(720, 560)}
${card(a, 470, 330, 0.95, -6)}${card(bb, 610, 300, 1.05, 5)}${card(c, 600, 470, 0.6, 8)}</svg>`,
  );
}

/* ---------- promo tiles ---------- */
const promoSpecs = [
  { id: 'promo-beauty', from: '#FCE4EC', to: '#F8BBD0', items: ['p031', 'p032'] },
  { id: 'promo-kids', from: '#E3F2FD', to: '#BBDEFB', items: ['p020', 'p022'] },
  { id: 'promo-bags', from: '#FFF3E0', to: '#FFE0B2', items: ['p041', 'p042'] },
];
for (const p of promoSpecs) {
  const [a, b] = p.items.map(bySeed);
  writeFileSync(
    out(`banners/${p.id}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340" width="600" height="340"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/></linearGradient>
<linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
<radialGradient id="glow"/><pattern id="pat" width="24" height="24" patternUnits="userSpaceOnUse"/></defs>
<rect width="600" height="340" fill="url(#bg)"/><circle cx="470" cy="170" r="150" fill="#fff" opacity=".45"/>
${card(a, 420, 180, 0.95, -6)}${card(b, 530, 190, 0.85, 6)}</svg>`,
  );
}

/* ---------- logo & favicon ---------- */
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B2C8F"/><stop offset="1" stop-color="#5E1A63"/></linearGradient></defs>
<rect width="64" height="64" rx="16" fill="url(#g)"/><path d="M22 24 Q22 13 32 13 Q42 13 42 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
<path d="M14 24 H50 L47 48 Q46.4 53 41.4 53 H22.6 Q17.6 53 17 48 Z" fill="#fff"/><path d="M26 35 Q32 42 38 35" fill="none" stroke="#9B2C8F" stroke-width="4" stroke-linecap="round"/></svg>`;
writeFileSync(out('logo/logo-mark.svg'), mark);
writeFileSync(join(root, 'public', 'favicon.svg'), mark);

/* ---------- payment icons ---------- */
const icon = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="#5E1A63" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="46" height="46" rx="12" fill="#F7EAF5" stroke="none"/>${body}</svg>`;
const icons = {
  cod: '<rect x="10" y="15" width="28" height="18" rx="3"/><circle cx="24" cy="24" r="4"/><path d="M14 19v.01M34 29v.01"/>',
  upi: '<rect x="13" y="9" width="22" height="30" rx="4"/><path d="M19 17h4v4h-4zM25 25h4v4h-4zM25 17h4M19 29h2"/>',
  card: '<rect x="8" y="14" width="32" height="21" rx="3"/><path d="M8 20h32M13 29h7"/>',
  netbanking: '<path d="M9 20 24 11l15 9M12 20v13M20 20v13M28 20v13M36 20v13M9 36h30"/>',
  wallet: '<path d="M10 17h26a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3h20"/><circle cx="32" cy="27" r="2"/>',
};
for (const [name, body] of Object.entries(icons)) writeFileSync(out(`icons/${name}.svg`), icon(body));

console.log(`Generated ${seeds.length * 3} product images, ${Object.keys(categoryArt).length} category tiles, ${bannerSpecs.length * 2 + promoSpecs.length} banners.`);
