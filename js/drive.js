// Salva no Drive por um Apps Script (apps-script/Codigo.gs). Vai só o que mudou desde a última conversa.
const G_LIGA = GUARDA + '-drive', G_BASE = GUARDA + '-base';
const lerJson = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const copia = o => JSON.parse(JSON.stringify(o)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const partes = c => /^\s*([\w-]{20,})\.(\w{32,})\s*$/.exec(c || '');
let situacao = '', enviando = false, agendado = null, mostrarDepois = false;
// Sem o planner salvo aqui (ou ilegível), a base antiga faria tudo parecer apagado
if (falhou || !localStorage.getItem(GUARDA)) localStorage.removeItem(G_BASE);

function diferenca(a, b) {
  const d = { v: {}, m: {} };
  for (const t of ['v', 'm']) {
    for (const k in a[t]) if (!igual(a[t][k], b[t][k])) d[t][k] = a[t][k];
    for (const k in b[t]) if (!(k in a[t])) d[t][k] = null;
  }
  if (!igual(a.cfg, b.cfg)) d.cfg = a.cfg;
  return d;
}
const temAlgo = d => !!d.cfg || Object.keys(d.v).length + Object.keys(d.m).length > 0;
function aplica(o, d) {
  for (const t of ['v', 'm']) for (const k in d[t]) if (d[t][k] === null) delete o[t][k]; else o[t][k] = d[t][k];
  if (d.cfg) o.cfg = d.cfg;
  return o;
}
function estado(t) {
  situacao = t; const b = $('#salva'); if (b) b.textContent = { indo: 'Salvando…', ok: 'Salvo', rede: 'Sem conexão', chave: 'Religar', falha: 'Não salvou' }[t] || 'Salvar';
  const e = $('#dr-estado'); if (e) e.textContent = textoDrive();
}
function textoDrive() {
  const b = lerJson(G_BASE), quando = b?.hora ? `Último salvamento no Drive: ${new Date(b.hora).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.` : 'Ainda não salvou no Drive.';
  return ({ rede: 'Sem conexão. O que você escreveu está neste aparelho e vai para o Drive quando a internet voltar. ', chave: 'O Drive recusou o código. Desligue e cole o código de novo. ', falha: 'O Drive não respondeu como esperado. Vou tentar de novo. ' }[situacao] || '') + quando;
}
const agenda = (ms = 5000) => { if (!agendado && localStorage.getItem(G_LIGA)) agendado = setTimeout(() => sincroniza(), ms); };
const escrevendo = () => risco || pintando || apagando || document.activeElement?.matches?.('#mesa textarea,#mesa input');
function mostra() {
  if (escrevendo()) { mostrarDepois = true; return; }
  mostrarDepois = false; desfaz = []; tema(); estojo(); const y = scrollY; render(); scrollTo(0, y);
}
async function sincroniza(pediu) {
  clearTimeout(agendado); agendado = null; gravar();
  const cod = localStorage.getItem(G_LIGA), p = partes(cod); if (!p) return;
  if (enviando) { agenda(1000); return; }
  enviando = true; estado('indo');
  const base = lerJson(G_BASE), foi = copia(S);
  try {
    const corpo = base ? { rev: base.rev, ...diferenca(foi, base) } : { ligar: true, cfg: foi.cfg, v: foi.v, m: foi.m };
    const r = await (await fetch(`https://script.google.com/macros/s/${p[1]}/exec`, { method: 'POST', credentials: 'omit', body: JSON.stringify({ chave: p[2], ...corpo }), signal: AbortSignal.timeout(45000) })).json();
    if (localStorage.getItem(G_LIGA) !== cod) return;
    if (r.erro || !Number.isInteger(r.rev)) { estado(r.erro === 'chave' ? 'chave' : 'falha'); if (r.erro !== 'chave') agenda(60000); }
    else {
      const novo = r.v ? limpar(r) : foi;
      if (r.v) {
        const antes = copia(S); S = aplica(copia(novo), diferenca(S, foi));
        if (!igual(antes, S)) { pendente = true; gravar(); mostra(); }
      }
      try { localStorage.setItem(G_BASE, JSON.stringify({ rev: r.rev, hora: Date.now(), cfg: novo.cfg, v: novo.v, m: novo.m })); } catch { avisar('Este aparelho está sem espaço para o planner.'); }
      estado('ok'); if (temAlgo(diferenca(S, novo))) { estado(''); agenda(); }
    }
  } catch { estado(navigator.onLine ? 'falha' : 'rede'); agenda(60000); }
  finally { enviando = false; if (!localStorage.getItem(G_LIGA)) estado(''); }
  if (pediu) avisar(situacao === 'ok' || situacao === '' ? `Salvo no Drive às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` : textoDrive());
}

function painelDrive() {
  return localStorage.getItem(G_LIGA)
    ? `<p id="dr-estado">${textoDrive()}</p><div class="ops"><button type="button" id="dr-copia">Copiar código para outro aparelho</button><button type="button" id="dr-sai">Desligar do Drive</button></div>`
    : `<p>Cole o código de conexão para salvar no seu Drive e abrir o mesmo planner em outros aparelhos.</p><input id="dr-cod" type="password" autocomplete="off" aria-label="Código de conexão" placeholder="Código de conexão"><div class="ops"><button type="button" id="dr-liga">Ligar ao Drive</button></div>`;
}
dlg.addEventListener('click', async e => {
  const id = e.target.id;
  if (id === 'dr-liga') {
    const c = $('#dr-cod').value.trim(); if (!partes(c)) return avisar('Esse código não está completo. Copie o texto inteiro do arquivo.');
    localStorage.removeItem(G_BASE); localStorage.setItem(G_LIGA, c); await sincroniza();
    if (situacao === 'chave') { localStorage.removeItem(G_LIGA); estado(''); return avisar('O Drive recusou esse código. Confira e cole de novo.'); }
    ajustes(); if (situacao === 'ok') { dlg.close(); mostra(); avisar('Pronto. O planner agora salva no seu Drive.'); }
  }
  if (id === 'dr-sai' && confirm('Desligar este aparelho do Drive? O que já foi salvo continua lá e aqui.')) { localStorage.removeItem(G_LIGA); localStorage.removeItem(G_BASE); estado(''); ajustes(); }
  if (id === 'dr-copia') { try { await navigator.clipboard.writeText(localStorage.getItem(G_LIGA)); avisar('Código copiado. Quem tiver ele consegue ler o seu planner.'); } catch { avisar('Não consegui copiar. O código também está na pasta do Drive.'); } }
});
document.addEventListener('click', e => { if (e.target.id !== 'salva') return; if (localStorage.getItem(G_LIGA) && situacao !== 'chave') sincroniza(true); else { ajustes(); dlg.showModal(); $('#dr-cod')?.focus(); } });
addEventListener('guardou', () => { if (localStorage.getItem(G_LIGA) && situacao !== 'chave') { if (!enviando) estado(''); agenda(); } });
mesa.addEventListener('focusout', () => setTimeout(() => { if (mostrarDepois) mostra(); }));
addEventListener('pointerup', () => setTimeout(() => { if (mostrarDepois) mostra(); }));
addEventListener('online', () => sincroniza());
document.addEventListener('visibilitychange', () => { if (!document.hidden || agendado) sincroniza(); });
sincroniza();
