const CORES = [{ n: 'Amarelo', c: '#FFE65E' }, { n: 'Rosa', c: '#FFA6C6' }, { n: 'Laranja', c: '#FFBE7A' }, { n: 'Verde', c: '#AEE8A4' }, { n: 'Azul', c: '#A0D8F7' }, { n: 'Lilás', c: '#D3BBF3' }];
const LETRAS = [['Caveat', 27], ['Patrick Hand', 21], ['Kalam', 19]];
const TINTAS = [['Grafite', '#38352F'], ['Azul', '#24479B'], ['Vinho', '#8A2440'], ['Verde', '#1F5C48']];
const GUARDA = 'planner-mari';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const hoje = () => new Date();
const vazio = () => ({ versao: 1, cfg: { ano: hoje().getMonth() === 11 ? hoje().getFullYear() + 1 : hoje().getFullYear(), letra: 0, tinta: 1, capa: 0, nome: '' }, v: {}, m: {} });
const objeto = o => o && typeof o === 'object' && !Array.isArray(o);

// Só aceita dados no formato esperado (vale para o que está salvo e para backup importado)
function limpar(d) {
  if (!objeto(d) || !objeto(d.v) || !objeto(d.m)) throw new Error('formato');
  const b = vazio(), c = objeto(d.cfg) ? d.cfg : {}, int = (x, max, p) => Number.isInteger(x) && x >= 0 && x < max ? x : p;
  b.cfg = { ano: Number.isInteger(c.ano) && c.ano > 1999 && c.ano < 2101 ? c.ano : b.cfg.ano, letra: int(c.letra, LETRAS.length, 0), tinta: int(c.tinta, TINTAS.length, 1), capa: int(c.capa, CAPAS.length, 0), nome: String(c.nome ?? '') };
  for (const k in d.v) if (typeof d.v[k] === 'string') b.v[k] = d.v[k];
  for (const k in d.m) if (Array.isArray(d.m[k])) {
    const t = d.m[k].filter(x => objeto(x) && CORES[x.c] && Array.isArray(x.p) && x.p.length > 1 && x.p.every(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1])));
    if (t.length) b.m[k] = t;
  }
  return b;
}
let S = vazio(), falhou = false;
try { const g = localStorage.getItem(GUARDA); if (g) S = limpar(JSON.parse(g)); }
catch { falhou = true; try { localStorage.setItem(GUARDA + '-recuperar', localStorage.getItem(GUARDA)); } catch {} }

let relogio, pendente = false;
function gravar() {
  clearTimeout(relogio); if (!pendente) return;
  try { localStorage.setItem(GUARDA, JSON.stringify(S)); pendente = false; dispatchEvent(new Event('guardou')); }
  catch { avisar('Não consegui salvar neste aparelho. Faça um backup em Ajustes.'); }
}
const salvar = () => { pendente = true; clearTimeout(relogio); relogio = setTimeout(gravar, 300); };
const ano = () => S.cfg.ano + '/';
const guardar = (k, v) => { if (v === '') delete S.v[k]; else S.v[k] = v; salvar(); };
// O aviso entra na janela de Ajustes quando ela está aberta; senão ficaria atrás dela
const caixaAviso = $('#aviso'); let tAviso;
function avisar(t) { ($('dialog[open]') || document.body).append(caixaAviso); caixaAviso.textContent = t; caixaAviso.classList.add('ve'); clearTimeout(tAviso); tAviso = setTimeout(() => caixaAviso.classList.remove('ve'), 4500); }

// Dinheiro: aceita 1.234,56, 1234,56 e 1234.56
const valor = t => { t = String(t).replace(/[^\d.,-]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return parseFloat(t) || 0; };
const rs = n => n ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '';
function somas(m) {
  const p = `${ano()}m${m}/f/`, t = { e: 0, s: 0, i: valor(val(p + 'inv')) };
  for (const k in S.v) if (k.startsWith(p) && k.endsWith('/v')) t[k.slice(p.length)[0]] += valor(S.v[k]);
  return t;
}

// Rotas: #capa, #i/0, #y/0, #m/1/0, #d/2027-01-01/0
function rota() {
  const [t, a, b] = location.hash.slice(1).split('/');
  const lim = (x, l) => Math.min(Math.max(parseInt(x, 10) || 0, 0), l.length - 1);
  if (t === 'i') return { t, s: lim(a, INICIO), l: INICIO, base: '#i/' };
  if (t === 'y') return { t, s: lim(a, ANO), l: ANO, base: '#y/' };
  if (t === 'm') { const m = lim(a - 1, MESES); return { t, m, s: lim(b, MES), l: MES, base: `#m/${m + 1}/` }; }
  if (t === 'd') { const p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(a); const d = p ? new Date(+p[1], p[2] - 1, +p[3]) : hoje(); return { t, d, m: d.getMonth(), s: lim(b, DIA), l: DIA, base: `#d/${iso(d)}/` }; }
  if (t === 's') { const p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(a); const d = segunda(p ? new Date(+p[1], p[2] - 1, +p[3]) : hoje()); return { t, d, s: 0, l: SEMANA, base: `#s/${iso(d)}/` }; }
  return { t: 'capa' };
}
let R, ultima = '';
function render() {
  R = rota(); const a = S.cfg.ano, pal = R.m != null ? PALETAS[R.m] : null;
  document.body.dataset.tipo = R.t;
  document.documentElement.style.setProperty('--aba', pal ? pal.aba : '#2F2D29');
  document.documentElement.style.setProperty('--cab', pal ? pal.cab : '#EDE7DF');
  let h, id = location.hash;
  if (R.t === 'capa') h = capa();
  else {
    // As chaves dos campos ganham o ano (ou o dia) na frente
    const livre = R.t === 'd' || R.t === 's', pre = livre ? '' : ano();
    const corpo = R.t === 's' ? SEMANA[0][1](R.d) : R.t === 'd' ? R.l[R.s][1](R.d, `d/${iso(R.d)}/`) : comPrefixo(pre, () => R.t === 'm' ? R.l[R.s][1](a, R.m) : R.l[R.s][1](a));
    const moldura = R.t === 'm' && R.s === 0;
    h = `<article class="folha ${moldura ? 'moldura' : ''}" data-b="${pre}pg/${R.base}${R.s}">${moldura ? arte(R.m * 13 + 5, pal) : ''}<div class="papel">${R.t === 's' ? `<div class="data"><a href="#s/${vizinho(-7)}/0" aria-label="Semana anterior">‹</a><strong>${dm(R.d)} a ${dm(semana(R.d)[6])} de ${semana(R.d)[6].getFullYear()}</strong><a href="#s/${vizinho(7)}/0" aria-label="Próxima semana">›</a></div>` : ''}${R.t === 'd' ? `<div class="data"><a href="#d/${vizinho(-1)}/${R.s}" aria-label="Dia anterior">‹</a><strong>${DIAS[diaSem(R.d)]}, ${R.d.getDate()} de ${MESES[R.m].toLowerCase()} de ${R.d.getFullYear()}</strong><a href="#d/${vizinho(1)}/${R.s}" aria-label="Próximo dia">›</a></div>` : ''}${corpo}</div></article>${vira()}`;
  }
  $('#mesa').innerHTML = h; topo(); abas();
  $$('textarea').forEach(ajusta); roda(); totais(); tracos();
  if (R.t === 's' && id !== ultima) { const c = $('.ts-d.hj'), b = $('.ts-rola'); if (c) b.scrollLeft = c.offsetLeft - 48; }
  if (id !== ultima) { scrollTo(0, 0); ultima = id; }
}
const vizinho = n => iso(new Date(R.d.getFullYear(), R.d.getMonth(), R.d.getDate() + n));
// As páginas usam chaves curtas; aqui elas viram "2027/chave"
function comPrefixo(pre, f) {
  const orig = S.v, naoPrefixa = k => k.startsWith(pre);
  S.v = new Proxy(orig, { get: (o, k) => typeof k === 'string' ? o[naoPrefixa(k) ? k : pre + k] : o[k] });
  try { return f().replace(/data-(k|b|d|n|mais)="(?!\d{4}\/)/g, `data-$1="${pre}`); } finally { S.v = orig; }
}
const desenho = c => `<img class="arte" src="${c.img}" alt="">`;
function capa() {
  const c = CAPAS[S.cfg.capa];
  return `<article class="folha capa" data-b="capa" style="--tc:${c.tinta}">${desenho(c)}<div class="etiqueta"><span>Planner</span><strong>${S.cfg.ano}</strong><input id="nome" aria-label="Seu nome" placeholder="escreva seu nome" maxlength="40" value="${esc(S.cfg.nome)}"></div></article>
  <div class="comeca"><a class="botao" href="#i/0">Começar pelas reflexões</a>${typeof convite === 'function' ? convite() : ''}<div class="capas" role="group" aria-label="Escolher a capa">${CAPAS.map((x, i) => `<button type="button" data-capa="${i}" aria-pressed="${i === S.cfg.capa}" aria-label="Capa ${x.nome}">${desenho(x)}</button>`).join('')}</div></div>`;
}
const vira = () => `<div class="vira">${R.s > 0 ? `<a href="${R.base}${R.s - 1}">‹ ${R.l[R.s - 1][0]}</a>` : '<span></span>'}${R.s < R.l.length - 1 ? `<a href="${R.base}${R.s + 1}">${R.l[R.s + 1][0]} ›</a>` : R.t === 'i' ? `<a href="#m/1/0">Janeiro ›</a>` : '<span></span>'}</div>`;
function topo() {
  $('#topo').innerHTML = `<a class="marca" href="#capa">Planner <em>${S.cfg.ano}</em></a><nav aria-label="Páginas desta seção">${R.l ? R.l.map((p, i) => `<a href="${R.base}${i}" ${i === R.s ? 'aria-current="page"' : ''}>${p[0]}</a>`).join('') : ''}</nav><button type="button" id="salva">Salvar</button><button type="button" id="abre">Ajustes</button>`;
  if (typeof estado === 'function') estado(situacao);
  centraliza($('#topo [aria-current]'));
}
function abas() {
  const it = [['#i/0', 'Início', R.t === 'i', '#2F2D29'], ['#y/0', 'Ano', R.t === 'y', '#6B665C'], [`#d/${iso(hoje())}/0`, 'Hoje', R.t === 'd' && iso(R.d) === iso(hoje()), '#C7B596'], [`#s/${iso(segunda(hoje()))}/0`, 'Timesheet', R.t === 's', '#D9CBB0'], ...MESES.map((m, i) => [`#m/${i + 1}/0`, m.slice(0, 3), R.m === i && !(R.t === 'd' && iso(R.d) === iso(hoje())), PALETAS[i].cab])];
  $('#abas').innerHTML = it.map(([h, n, at, c], i) => `<a href="${h}" style="--c:${c}" class="${i < 2 ? 'esc' : ''}" ${at ? 'aria-current="true"' : ''}>${n}</a>`).join('');
  centraliza($('#abas [aria-current]'));
}
const centraliza = e => { if (e) { const p = e.parentElement; p.scrollLeft = e.offsetLeft - p.clientWidth / 2 + e.offsetWidth / 2; } };
function ajusta(t) { if (t.closest('.circulos')) return; t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function totais() {
  if (R.t !== 'm' || R.s !== 2) return; const t = somas(R.m); t.saldo = t.e - t.s - t.i;
  $$('[data-total]').forEach(e => e.textContent = rs(t[e.dataset.total]) || 'R$ 0,00');
}

// Roda da vida
function roda() {
  const el = $('#roda'); if (!el) return;
  const C = 230, pt = (r, g) => { const k = (g - 90) * Math.PI / 180; return [C + r * Math.cos(k), C + r * Math.sin(k)].map(n => n.toFixed(1)).join(' '); };
  const fatia = (i, r0, r1) => { const a = i * 45, b = a + 45; return `M${pt(r0, a)}L${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`; };
  let h = '';
  AREAS.forEach((n, i) => {
    const [q, c] = val(`${ano()}roda/${i}`).split(':').map(Number);
    if (q) h += `<path d="${fatia(i, 0, q * 18)}" fill="${(CORES[c] || CORES[0]).c}"/>`;
  });
  AREAS.forEach((n, i) => {
    for (let k = 1; k <= 10; k++) h += `<path class="fat" data-a="${i}" data-q="${k}" d="${fatia(i, (k - 1) * 18, k * 18)}"/>`;
    const g = i * 45 + 22.5, baixo = g > 90 && g < 270;
    h += `<path id="arco${i}" fill="none" d="M${pt(baixo ? 201 : 189, baixo ? g + 40 : g - 40)}A195 195 0 0 ${baixo ? 0 : 1} ${pt(baixo ? 201 : 189, baixo ? g - 40 : g + 40)}"/><text><textPath href="#arco${i}" startOffset="50%" text-anchor="middle">${n}</textPath></text>`;
  });
  el.innerHTML = `<svg viewBox="0 0 460 460" role="img" aria-label="Roda da vida">${h}</svg>`;
}
function notaRoda(i, q) {
  const k = `${ano()}roda/${i}`; guardar(k, q ? `${q}:${corAtual}` : ''); roda();
  const r = $(`[data-r="${i}"]`); r.value = q; r.nextElementSibling.textContent = q;
}

// Estojo: caneta, marca-texto, borracha
let modo = 'caneta', corAtual = 0, desfaz = [];
function estojo() {
  document.body.dataset.modo = modo;
  document.documentElement.style.setProperty('--marca', CORES[corAtual].c);
  $('#estojo').innerHTML = `<button type="button" data-modo="caneta" aria-pressed="${modo === 'caneta'}">Escrever</button><span class="cores">${CORES.map((c, i) => `<button type="button" data-cor="${i}" style="--c:${c.c}" aria-label="Marca-texto ${c.n.toLowerCase()}" title="${c.n}" aria-pressed="${modo === 'marca' && i === corAtual}"></button>`).join('')}</span><button type="button" data-modo="borracha" aria-pressed="${modo === 'borracha'}">Apagar</button><button type="button" id="desfazer" aria-label="Desfazer" title="Desfazer" ${desfaz.length ? '' : 'disabled'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg></button>`;
}
const caminho = (t, w) => 'M' + t.p.map(([x, y]) => `${(x * w).toFixed(1)} ${y.toFixed(1)}`).join('L');
function tracosDe(b) {
  const k = b.dataset.b, l = S.m[k]; b.querySelector(':scope > .mk')?.remove(); if (!l?.length) return;
  b.insertAdjacentHTML('beforeend', `<svg class="mk" aria-hidden="true">${l.map((t, i) => `<path data-t="${i}" stroke="${CORES[t.c].c}" d="${caminho(t, b.clientWidth)}"/>`).join('')}</svg>`);
}
const tracos = () => $$('[data-b]').forEach(tracosDe);
let risco = null, apagando = false, pintando = null;
// No timesheet e na agenda, o marca-texto pinta a hora inteira
function pinta(c) { if (!c || pintando.feitas.has(c)) return; pintando.feitas.add(c); guardar(c.dataset.c, pintando.cor); if (pintando.cor === '') c.style.removeProperty('--m'); else c.style.setProperty('--m', CORES[+pintando.cor].c); }
function apagaEm(x, y) {
  for (const p of document.elementsFromPoint(x, y)) if (p.matches?.('.mk path')) {
    const b = p.closest('[data-b]'), k = b.dataset.b, ant = S.m[k]; desfaz.push([k, ant]);
    S.m[k] = ant.filter((_, i) => i !== +p.dataset.t); if (!S.m[k].length) delete S.m[k];
    salvar(); tracosDe(b); estojo(); return;
  }
}
const mesa = $('#mesa');
mesa.addEventListener('pointerdown', e => {
  if (modo === 'caneta' || e.button || !e.isPrimary || e.target.closest('button,a,.fat,input[type=range],#nome')) return;
  const b = e.target.closest('[data-b]'); if (!b) return;
  const cel = e.target.closest('[data-c]');
  if (cel) { e.preventDefault(); pintando = { cor: modo === 'borracha' || val(cel.dataset.c) === String(corAtual) ? '' : String(corAtual), feitas: new Set() }; if (modo === 'borracha') apagaEm(e.clientX, e.clientY); return pinta(cel); }
  if (modo === 'borracha') { apagando = true; apagaEm(e.clientX, e.clientY); return; }
  const q = b.getBoundingClientRect(); risco = { b, q, id: e.pointerId, p: [[(e.clientX - q.left) / q.width, e.clientY - q.top]] };
  b.insertAdjacentHTML('beforeend', `<svg class="mk vivo"><path stroke="${CORES[corAtual].c}"/></svg>`); risco.el = b.lastElementChild;
});
addEventListener('pointermove', e => {
  if (pintando) return pinta(document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-c]'));
  if (apagando) return apagaEm(e.clientX, e.clientY);
  if (!risco || e.pointerId !== risco.id) return;
  const q = risco.b.getBoundingClientRect();
  risco.p.push([+((e.clientX - q.left) / q.width).toFixed(4), +(e.clientY - q.top).toFixed(1)]);
  risco.el.firstChild.setAttribute('d', caminho(risco, q.width));
});
function solta(e) {
  apagando = false; pintando = null; if (!risco || e.pointerId !== risco.id) return;
  const { b, el, p, q } = risco; risco = null; el.remove(); if (e.type === 'pointercancel') return;
  const xs = p.map(z => z[0] * q.width), ys = p.map(z => z[1]), dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
  if (dx + dy < 6) return;
  // Risco quase reto vira uma passada reta, como marca-texto com régua
  let f = p; if (dy < 16 && dx > dy * 3) { const y = ys.reduce((a, c) => a + c) / ys.length; f = [[Math.min(...xs) / q.width, y], [Math.max(...xs) / q.width, y]]; }
  const k = b.dataset.b; desfaz.push([k, S.m[k]]); S.m[k] = [...(S.m[k] || []), { c: corAtual, p: f }]; salvar(); tracosDe(b); estojo();
}
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
// Com o marca-texto na mão, tocar no papel não abre o teclado
mesa.addEventListener('mousedown', e => { if (modo !== 'caneta' && e.target.matches('textarea,[data-soma]')) e.preventDefault(); });

mesa.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'nome') { S.cfg.nome = t.value; return salvar(); }
  if (t.dataset.r != null) return notaRoda(+t.dataset.r, +t.value);
  if (t.dataset.k) { guardar(t.dataset.k, t.value); if (t.tagName === 'TEXTAREA') ajusta(t); else totais(); }
});
mesa.addEventListener('click', e => {
  const f = e.target.closest('.fat'); if (f) { const i = +f.dataset.a, q = +f.dataset.q; return notaRoda(i, parseInt(val(`${ano()}roda/${i}`), 10) === q ? 0 : q); }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.d) { const on = val(d.d) === ''; guardar(d.d, on ? String(corAtual) : ''); b.setAttribute('aria-pressed', on); b.style.setProperty('--m', CORES[corAtual].c); }
  else if (d.u) { const on = b.getAttribute('aria-pressed') !== 'true'; guardar(d.u, on ? `${d.i}:${corAtual}` : ''); $$(`[data-u="${d.u}"]`).forEach(x => x.setAttribute('aria-pressed', on && x === b)); b.style.setProperty('--m', CORES[corAtual].c); }
  else if (d.n) { const n = val(d.n) === d.i ? 0 : +d.i; guardar(d.n, n ? String(n) : ''); $$(`[data-n="${d.n}"]`).forEach(x => x.setAttribute('aria-pressed', +x.dataset.i <= n)); }
  else if (d.mais) { guardar(d.mais, String(Math.max(+val(d.mais), +d.min) + 5)); render(); }
  else if (d.capa) { S.cfg.capa = +d.capa; salvar(); render(); }
});
$('#estojo').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.modo) modo = b.dataset.modo;
  else if (b.dataset.cor) { modo = 'marca'; corAtual = +b.dataset.cor; document.activeElement?.blur(); }
  else { const [k, l] = desfaz.pop(); if (l) S.m[k] = l; else delete S.m[k]; salvar(); tracos(); }
  estojo();
});

// Ajustes
const dlg = $('#ajustes');
function ajustes() {
  const op = (n, l, f) => `<div class="ops">${l.map((x, i) => `<button type="button" data-cfg="${n}" data-i="${i}" aria-pressed="${S.cfg[n] === i}" ${f(x)}>${x[0]}</button>`).join('')}</div>`;
  dlg.innerHTML = `<h2 id="aj-t">Ajustes</h2><h3>Letra</h3>${op('letra', LETRAS, x => `style="font:${x[1]}px '${x[0]}'"`)}<h3>Cor da caneta</h3>${op('tinta', TINTAS, x => `style="color:${x[1]}"`)}
  <h3><label for="aj-ano">Ano do planner</label></h3><input id="aj-ano" type="number" min="2000" max="2100" value="${S.cfg.ano}">
  <h3>Google Drive</h3>${painelDrive()}
  <h3>Backup e PDF</h3><p>Sem entrar com o Google, tudo o que você escreve fica só neste navegador. Baixe um backup de vez em quando.</p><div class="ops"><button type="button" id="baixar">Baixar backup</button><button type="button" id="abrir">Restaurar backup</button><button type="button" id="imprimir">Salvar página em PDF</button></div><input type="file" id="arq" accept="application/json,.json" hidden>
  <form method="dialog"><button class="botao">Pronto</button></form>`;
}
document.addEventListener('click', e => { if (e.target.id === 'abre') { ajustes(); dlg.showModal(); } });
function tema() { const [f, t] = LETRAS[S.cfg.letra], r = document.documentElement.style; r.setProperty('--mao', `'${f}'`); r.setProperty('--tam', t + 'px'); r.setProperty('--tinta', TINTAS[S.cfg.tinta][1]); }
dlg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cfg) { S.cfg[b.dataset.cfg] = +b.dataset.i; salvar(); tema(); ajustes(); document.fonts.ready.then(render); }
  if (b.id === 'baixar') { const u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `planner-backup-${iso(hoje())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  if (b.id === 'abrir') $('#arq').click();
  if (b.id === 'imprimir') { dlg.close(); setTimeout(print, 100); }
});
dlg.addEventListener('change', async e => {
  if (e.target.id === 'aj-ano') { const a = +e.target.value; if (Number.isInteger(a) && a > 1999 && a < 2101) { S.cfg.ano = a; salvar(); render(); } }
  if (e.target.id === 'arq' && e.target.files[0]) {
    try { const n = limpar(JSON.parse(await e.target.files[0].text())); if (!confirm('Restaurar este backup troca tudo o que está no planner agora. Continuar?')) return; S = n; desfaz = []; pendente = true; gravar(); tema(); estojo(); render(); dlg.close(); avisar('Backup restaurado.'); }
    catch { avisar('Esse arquivo não é um backup do planner. Nada foi alterado.'); }
  }
});

addEventListener('hashchange', () => { gravar(); render(); });
addEventListener('pagehide', gravar); document.addEventListener('visibilitychange', () => { if (document.hidden) gravar(); });
// Planner aberto em duas abas: esta acompanha o que a outra salvou
addEventListener('storage', e => { if (e.key === GUARDA && e.newValue) { try { S = limpar(JSON.parse(e.newValue)); desfaz = []; pendente = false; tema(); estojo(); render(); } catch {} } });
let larg = innerWidth; addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; $$('textarea').forEach(ajusta); tracos(); } });
tema(); estojo(); render(); document.fonts.ready.then(() => { $$('textarea').forEach(ajusta); tracos(); });
if (falhou) avisar('Não consegui abrir o que estava salvo. Guardei uma cópia para recuperar.');
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js');
