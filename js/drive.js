// Salva no Drive da própria pessoa. O que mudou aqui é juntado ao que está lá, para vários aparelhos conviverem.
const G_CONTA = GUARDA + '-conta', G_BASE = GUARDA + '-google', G_APARELHO = GUARDA + '-aparelho', API = 'https://www.googleapis.com/';
const copia = o => JSON.parse(JSON.stringify(o)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const conta = () => lerJson(G_CONTA), ligado = () => !!token() || !!(conta() && !conta().fora);
const guardarConta = c => localStorage.setItem(G_CONTA, JSON.stringify(c));
let situacao = '', enviando = false, agendado = null, mostrarDepois = false;
if (!localStorage.getItem(G_APARELHO)) localStorage.setItem(G_APARELHO, crypto.randomUUID().slice(0, 8));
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

// Conversa com o Drive
async function api(caminho, op = {}) {
  const k = token(); if (!k) throw Object.assign(new Error('entrar'), { cod: 401 });
  const r = await fetch(API + caminho, { ...op, headers: { ...op.headers, Authorization: 'Bearer ' + k }, credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(45000) });
  if (r.status === 401) localStorage.removeItem(G_TOK);
  if (!r.ok) throw Object.assign(new Error('drive'), { cod: r.status });
  return r.json();
}
const CAMPOS = 'id,trashed,md5Checksum';
const acha = async tipo => (await api('drive/v3/files?' + new URLSearchParams({ q: `appProperties has { key='planner' and value='${tipo}' } and trashed=false`, orderBy: 'createdTime', pageSize: '1', fields: `files(${CAMPOS})` }))).files[0];
function cria(nome, tipo, pai, texto) {
  const meta = { name: nome, appProperties: { planner: tipo }, ...(pai && { parents: [pai] }) };
  if (texto == null) return api('drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...meta, mimeType: 'application/vnd.google-apps.folder' }) });
  const L = 'planner' + crypto.randomUUID();
  return api(`upload/drive/v3/files?uploadType=multipart&fields=${CAMPOS}`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${L}` }, body: `--${L}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${L}\r\nContent-Type: application/json\r\n\r\n${texto}\r\n--${L}--` });
}
const pasta = async () => ((await acha('pasta')) || (await cria('Planner Mari', 'pasta'))).id;
async function guardaCopia(nome, texto) {
  const p = (await acha('copias')) || (await cria('Cópias', 'copias', await pasta()));
  await cria(nome, 'copia', p.id, texto);
}

// Confere de quem é a conta: o planner de uma pessoa nunca vai para o Drive de outra
async function confereConta() {
  const k = lerJson(G_TOK), c = conta(); if (k?.visto && c && !c.fora) return;
  const { user } = await api('drive/v3/about?fields=user(emailAddress,permissionId)');
  if (c && c.id !== user.permissionId) { localStorage.removeItem(G_TOK); throw Object.assign(new Error('outra'), { cod: 'outra', email: c.email }); }
  guardarConta({ ...c, id: user.permissionId, email: user.emailAddress, fora: false });
  localStorage.setItem(G_TOK, JSON.stringify({ ...k, visto: true }));
}

async function juntar(foi) {
  await confereConta();
  const eu = localStorage.getItem(G_APARELHO), dia = iso(hoje()), c = conta();
  let arq = c.arquivo ? await api(`drive/v3/files/${c.arquivo}?fields=${CAMPOS}`).catch(e => { if (e.cod === 404) return null; throw e; }) : null;
  if (!arq || arq.trashed) arq = await acha('dados');
  let base = lerJson(G_BASE); if (base && base.arquivo !== arq?.id) base = null;
  let la = { dev: {}, dia: '' }, novo, d = { v: {}, m: {} }, mudou = true, antes = null;
  if (!arq) { novo = foi; la.dia = dia; }
  else {
    // Arquivo estragado: limpar() para aqui e nada é sobrescrito
    const bruto = base && base.md5 === arq.md5Checksum ? base : await api(`drive/v3/files/${arq.id}?alt=media`);
    const estado0 = limpar(bruto); la = { dev: objeto(bruto.dev) ? { ...bruto.dev } : {}, dia: bruto.dia || '' };
    antes = JSON.stringify({ versao: 1, ...la, ...estado0 }); novo = copia(estado0);
    if (base) {
      d = diferenca(foi, base);
      // Outro aparelho salvou no mesmo instante e passou por cima do último envio daqui: refaz
      if ((la.dev[eu] || 0) < base.meu && base.ult) d = somaDif(base.ult, d);
      aplica(novo, d);
    } else {
      // Primeira vez neste aparelho: vale o que está no Drive; entra o que só existe aqui
      let difere = false;
      for (const t of ['v', 'm']) for (const k in foi[t]) if (!(k in novo[t])) d[t][k] = foi[t][k]; else if (!igual(novo[t][k], foi[t][k])) difere = true;
      if (difere) await guardaCopia(`Aparelho antes de entrar ${new Date().toLocaleString('sv').replace(/:/g, 'h')}.json`, JSON.stringify(foi));
      aplica(novo, d);
    }
    mudou = temAlgo(d);
  }
  let meu = la.dev[eu] || 0;
  if (mudou) {
    const apagados = ['v', 'm'].reduce((n, t) => n + Object.values(d[t]).filter(x => x === null).length, 0);
    if (antes && (la.dia !== dia || apagados > 20)) await guardaCopia(`planner ${la.dia !== dia ? dia : new Date().toLocaleString('sv').replace(/:/g, 'h')}.json`, antes);
    meu = la.dev[eu] = Math.max(Date.now(), meu + 1); la.dia = dia;
    const t = JSON.stringify({ versao: 1, ...la, cfg: novo.cfg, v: novo.v, m: novo.m });
    arq = arq ? await api(`upload/drive/v3/files/${arq.id}?uploadType=media&fields=${CAMPOS}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: t }) : await cria('planner.json', 'dados', await pasta(), t);
  }
  guardarConta({ ...conta(), arquivo: arq.id });
  return { novo, base: { arquivo: arq.id, md5: arq.md5Checksum, meu, ult: mudou ? d : base?.ult, ...la, hora: Date.now(), cfg: novo.cfg, v: novo.v, m: novo.m } };
}
const somaDif = (a, b) => ({ v: { ...a.v, ...b.v }, m: { ...a.m, ...b.m }, ...((b.cfg || a.cfg) && { cfg: b.cfg || a.cfg }) });

function estado(t) {
  situacao = t; const b = $('#salva'); if (b) b.textContent = { indo: 'Salvando…', ok: 'Salvo', rede: 'Sem conexão', entrar: 'Entrar', falha: 'Não salvou' }[t] || 'Salvar';
  const e = $('#dr-estado'); if (e) e.textContent = textoDrive();
}
function textoDrive() {
  const b = lerJson(G_BASE), quando = b?.hora ? `Último salvamento no Drive: ${new Date(b.hora).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.` : 'Ainda não salvou no Drive.';
  return ({ rede: 'Sem conexão. O que você escreveu está neste aparelho e vai para o Drive quando a internet voltar. ', entrar: 'O Google pediu para você entrar de novo. O que você escreveu está neste aparelho. ', falha: 'O Drive não respondeu como esperado. Vou tentar de novo. ' }[situacao] || '') + quando;
}
const agenda = (ms = 5000) => { if (!agendado && ligado()) agendado = setTimeout(() => sincroniza(), ms); };
const escrevendo = () => risco || pintando || apagando || document.activeElement?.matches?.('#mesa textarea,#mesa input');
function mostra() {
  if (escrevendo()) { mostrarDepois = true; return; }
  mostrarDepois = false; desfaz = []; tema(); estojo(); const y = scrollY; render(); scrollTo(0, y);
}
const umPorVez = f => navigator.locks ? navigator.locks.request('planner-drive', f) : f();
async function sincroniza(pediu) {
  clearTimeout(agendado); agendado = null; gravar();
  if (!ligado()) return;
  if (!token()) { estado('entrar'); return; }
  if (enviando) { agenda(1000); return; }
  enviando = true; estado('indo');
  try {
    await umPorVez(async () => {
      const foi = copia(S), r = await juntar(foi); if (!ligado()) return;
      if (!igual(r.novo, foi)) {
        const antes = copia(S); S = aplica(limpar(r.novo), diferenca(S, foi));
        if (!igual(antes, S)) { pendente = true; gravar(); mostra(); }
      }
      try { localStorage.setItem(G_BASE, JSON.stringify(r.base)); } catch { localStorage.removeItem(G_BASE); avisar('Este aparelho está sem espaço para o planner.'); }
      estado('ok'); if (temAlgo(diferenca(S, r.novo))) { estado(''); agenda(); }
    });
  } catch (e) {
    if (e.cod === 'outra') { estado(conta().fora ? '' : 'entrar'); avisar(`Este aparelho está com o planner de ${e.email}. Entre com essa conta ou, em Ajustes, tire o planner daqui antes.`); return; }
    if (e.cod === 401) { estado('entrar'); renova(); }
    else { estado(navigator.onLine ? 'falha' : 'rede'); agenda(60000); }
  } finally { enviando = false; if (!ligado()) estado(''); }
  if (pediu) avisar(situacao === 'ok' || situacao === '' ? `Salvo no Drive às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` : textoDrive());
}

// O acesso do Google vence em cerca de uma hora. Renova sozinho ao abrir, ao voltar e ao trocar de página, nunca no meio da escrita.
async function renova() {
  if (!ligado() || token() || !navigator.onLine || escrevendo() || dlg.open || Date.now() - (+sessionStorage.getItem('renovou') || 0) < 600000) return;
  try { await fetch(API + 'generate_204', { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(4000) }); } catch { return; }
  if (token() || escrevendo() || dlg.open) return;
  sessionStorage.setItem('renovou', Date.now()); gravar(); irAoGoogle(true, conta().email);
}
// O Google recusa a entrada dentro do navegador do Instagram e do Facebook
const dentroDeApp = /Instagram|FBAN|FBAV/.test(navigator.userAgent);
function entra() {
  if (dentroDeApp) return avisar('Toque nos três pontinhos e escolha abrir no navegador. O Google não deixa entrar por dentro deste app.');
  gravar(); irAoGoogle(false, conta()?.email);
}
const G = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 32 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600A14.500 14.500 0 019.800 24c0-1.600.3-3.100.8-4.600l-8-6.200A24 24 0 000 24c0 3.900.9 7.500 2.600 10.800z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
const botaoGoogle = () => `<button type="button" class="google" data-entra>${G}Entrar com o Google</button>`;
const convite = () => ligado() ? '' : `<div class="convite"><p>Se você quiser salvar os dados do planner, entre com o Google. Sem entrar, tudo fica só neste aparelho.</p>${botaoGoogle()}</div>`;
function painelDrive() {
  const c = conta();
  if (ligado()) return `<p>${c ? `Conta: ${esc(c.email)}. ` : ''}<span id="dr-estado">${textoDrive()}</span></p><div class="ops">${token() ? '' : botaoGoogle()}<button type="button" id="dr-sai">Sair da conta</button></div>`;
  return `<p>Se você quiser salvar os dados do planner, entre com o Google. Ele passa a salvar sozinho no seu próprio Drive, e você abre o mesmo planner em outros aparelhos.</p><div class="ops">${botaoGoogle()}${c ? '<button type="button" id="dr-tira">Tirar o planner deste aparelho</button>' : ''}</div><p style="margin-top:12px"><a style="text-decoration:underline" href="privacidade.html">Como seus dados são tratados</a></p>`;
}
function tiraDaqui() {
  clearTimeout(agendado); agendado = null; clearTimeout(relogio); pendente = false;
  for (const k of [GUARDA, GUARDA + '-recuperar', G_BASE, G_CONTA, G_TOK]) localStorage.removeItem(k);
  S = vazio(); desfaz = []; estado(''); dlg.close(); location.hash = '#capa'; tema(); estojo(); render(); avisar('O planner saiu deste aparelho.');
}
dlg.addEventListener('click', async e => {
  if (e.target.id === 'dr-sai') {
    await sincroniza(); const salvo = situacao === 'ok';
    if (!confirm(salvo ? 'Sair da conta neste aparelho? O planner continua no seu Drive.' : 'As últimas mudanças ainda não foram para o Drive e vão ficar só neste aparelho. Sair mesmo assim?')) return;
    clearTimeout(agendado); agendado = null; localStorage.removeItem(G_TOK); const c = conta(); if (c) guardarConta({ ...c, fora: true }); estado('');
    if (salvo && confirm('Quer também tirar o planner deste aparelho? Escolha OK se outras pessoas usam este aparelho. Ele continua no seu Drive.')) return tiraDaqui();
    ajustes(); render();
  }
  if (e.target.id === 'dr-tira' && confirm('Tirar o planner deste aparelho? O que não foi salvo no Drive nem em backup se perde.')) tiraDaqui();
});
document.addEventListener('click', e => {
  if (e.target.closest('[data-entra]')) return entra();
  if (e.target.id !== 'salva') return;
  if (!ligado()) { ajustes(); dlg.showModal(); $('#ajustes [data-entra]').focus(); } else if (token()) sincroniza(true); else entra();
});
addEventListener('guardou', () => { if (token()) { if (!enviando) estado(''); agenda(); } else if (ligado()) estado('entrar'); });
mesa.addEventListener('focusout', () => setTimeout(() => { if (mostrarDepois) mostra(); }));
addEventListener('pointerup', () => setTimeout(() => { if (mostrarDepois) mostra(); }));
const retoma = () => { if (token()) sincroniza(); else renova(); };
addEventListener('online', retoma);
addEventListener('hashchange', renova);
document.addEventListener('visibilitychange', () => { if (!document.hidden) retoma(); else if (agendado) sincroniza(); });
if (volta?.ok) { sessionStorage.removeItem('renovou'); sincroniza(!volta.silencio); }
else if (volta && !volta.silencio) { estado(ligado() ? 'entrar' : ''); avisar(volta.erro === 'access_denied' ? 'Você não autorizou. O planner continua funcionando só neste aparelho.' : 'Não consegui entrar com o Google. Tente de novo.'); }
else if (volta) { sessionStorage.setItem('renovou', Date.now()); estado('entrar'); avisar('Toque em Entrar, no alto da tela, para voltar a salvar no Drive.'); }
else { if (ligado() && !token()) estado('entrar'); retoma(); }
if (!ligado()) render();
