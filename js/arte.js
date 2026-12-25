// Arte botânica original, desenhada por código. Mesma semente = mesmo desenho.
const PALETAS = [
  { fundo: '#F8E3CF', c: ['#F5AC6E', '#BC651F', '#27302A', '#8F9660', '#D9832F'], aba: '#BC651F', cab: '#F5AC6E' },
  { fundo: '#F9D3D0', c: ['#EFACAB', '#1E2547', '#75677F', '#D9606A', '#FBE9E4'], aba: '#EFACAB', cab: '#EFACAB' },
  { fundo: '#E6EBD9', c: ['#A9BF8A', '#3F5B3C', '#E9C46A', '#6E8F5E', '#F5F1DC'], aba: '#A9BF8A', cab: '#C3D3AB' },
  { fundo: '#FBE8B8', c: ['#F2B632', '#D9712B', '#3E5A48', '#F7D67C', '#B9532B'], aba: '#F2B632', cab: '#F7D67C' },
  { fundo: '#F6D9E2', c: ['#D9779B', '#8C2F55', '#4C7A6B', '#F2A9BE', '#FBEFE6'], aba: '#D9779B', cab: '#F2B8CA' },
  { fundo: '#F6D6C3', c: ['#E0603A', '#8E2B1F', '#22433F', '#F19A6B', '#F3C9A0'], aba: '#E0603A', cab: '#F5AD8C' },
  { fundo: '#D8E6EC', c: ['#6E9FBF', '#26476B', '#E9B872', '#A9CBDB', '#F6EFE0'], aba: '#6E9FBF', cab: '#AFCFDF' },
  { fundo: '#EFE3C8', c: ['#C9A227', '#5B5A1E', '#A5472A', '#DDBF6A', '#2F3B2A'], aba: '#C9A227', cab: '#E2C878' },
  { fundo: '#E4E8D2', c: ['#5F8F6B', '#E98BA0', '#1F4537', '#B7CFA0', '#F6D7D3'], aba: '#5F8F6B', cab: '#B1CDB0' },
  { fundo: '#F8D9DF', c: ['#E8506B', '#2B6B62', '#F28F5B', '#9B2743', '#FBEBE0'], aba: '#E8788C', cab: '#F3AAB6' },
  { fundo: '#DDD8E8', c: ['#8C7BB0', '#3C2F5E', '#D99A6C', '#B8ABD3', '#F4ECE4'], aba: '#8C7BB0', cab: '#C5BADC' },
  { fundo: '#F1DDCB', c: ['#A8322D', '#1F4A3D', '#C99B4A', '#6B1F24', '#E9BFA6'], aba: '#A8322D', cab: '#DE9A8E' },
];
const CAPAS = [
  { nome: 'Jaguatirica', img: 'img/capa-jaguatirica.jpg', tinta: '#8E2F62' },
  { nome: 'Flor do Cerrado', img: 'img/capa-cerrado.jpg', tinta: '#C4401F' },
  { nome: 'Noite de lua', img: 'img/capa-noite.jpg', tinta: '#C9552B' },
  { nome: 'Lobo-guará', img: 'img/capa-lobo-guara.jpg', tinta: '#C4501F' },
  { nome: 'Araras', img: 'img/capa-araras.jpg', tinta: '#B3261E' },
];
function arte(sem, pal, w = 794, h = 1123) {
  let s = sem * 7919;
  const r = (a = 0, b = 1) => { s = (s * 16807 + 11) % 2147483647; return a + (s / 2147483647) * (b - a); };
  const n = v => v.toFixed(1), c = i => pal.c[i % pal.c.length];
  const folha = (x, y, ang, L, W, cor, op = 1) =>
    `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})" fill="${cor}" opacity="${op}" d="M0 0C${n(W)} ${n(-L * .25)} ${n(W * .9)} ${n(-L * .75)} 0 ${n(-L)}C${n(-W * .75)} ${n(-L * .7)} ${n(-W)} ${n(-L * .3)} 0 0Z"/>`;
  const leque = (x, y, ang, L, q, abre, cor, op) => {
    let o = '';
    for (let i = 0; i < q; i++) { const t = i / (q - 1) - .5; o += folha(x, y, ang + t * abre, L * (1 - Math.abs(t) * .5) * r(.9, 1.1), L * .12, cor, op); }
    return o;
  };
  const ramo = (x, y, ang, L, cor, larg = 1) => {
    let o = '', a = ang, px = x, py = y, d = `M${n(x)} ${n(y)}`; const q = 8, curva = r(-7, 7);
    for (let i = 0; i < q; i++) {
      a += curva; const k = a * Math.PI / 180, t = 1 - i / (q + 3);
      px += Math.sin(k) * L / q; py -= Math.cos(k) * L / q; d += `L${n(px)} ${n(py)}`;
      if (i) o += folha(px, py, a - 48, L * .24 * t, L * .055 * larg, cor) + folha(px, py, a + 48, L * .24 * t, L * .055 * larg, cor);
    }
    return `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${n(L * .012 + 2)}" stroke-linejoin="round"/>` + o + folha(px, py, a, L * .2, L * .05 * larg, cor);
  };
  const flor = (x, y, R, cor, miolo) => {
    let o = ''; const g = r(0, 60);
    for (let i = 0; i < 6; i++) o += folha(x, y, g + i * 60, R, R * .42, cor);
    return o + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(R * .17)}" fill="${miolo}"/>`;
  };
  const u = w;
  const g = [
    `<rect width="${w}" height="${h}" fill="${pal.fundo}"/>`,
    `<circle cx="${n(w * r(.5, .66))}" cy="${n(h * .33)}" r="${n(u * .27)}" fill="${c(3)}" opacity=".9"/>`,
    leque(w * -.04, h * .3, 70, u * .5, 5, 110, c(2), .9),
    leque(w * 1.05, h * .12, -105, u * .55, 5, 100, c(0), .95),
    ramo(w * .3, h * .92, r(-12, -2), h * .7, c(1), 1.3),
    ramo(w * .84, h * .95, r(-6, 6), h * .62, c(4), 1.2),
    flor(w * .5, h * .4, u * .2, c(0), c(3)),
    flor(w * .16, h * .13, u * .14, c(3), c(1)),
    leque(w * 1.03, h * .62, -70, u * .46, 5, 95, c(1), .95),
    leque(w * -.02, h * 1.02, 32, u * .72, 6, 100, c(4), 1),
    leque(w * 1.02, h * 1.03, -34, u * .74, 6, 105, c(2), 1),
    ramo(w * .02, h * .86, 18, h * .42, c(0), 1.4),
    flor(w * .87, h * .73, u * .15, c(3), c(4)),
    leque(w * .5, h * 1.06, 0, u * .42, 7, 130, c(1), 1),
  ];
  return `<svg class="arte" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g.join('')}</svg>`;
}
