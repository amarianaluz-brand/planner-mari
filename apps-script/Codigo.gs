// Guarda o planner numa pasta do Drive de quem publica este script.
// Publicar como app da Web: executar como "eu", acesso "qualquer pessoa". Sem a chave, nada é lido nem gravado.
const PASTA = 'ID_DA_PASTA';
const IMPLANTACAO = 'ID_DA_IMPLANTACAO';

// Rodar uma vez no editor, depois de publicar: cria a chave e deixa o código de conexão na pasta.
function preparar() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('chave')) p.setProperty('chave', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  const nome = 'Código de conexão (não compartilhar).txt', pasta = DriveApp.getFolderById(PASTA), l = pasta.getFilesByName(nome);
  const t = IMPLANTACAO + '.' + p.getProperty('chave');
  if (l.hasNext()) l.next().setContent(t); else pasta.createFile(nome, t, 'text/plain');
}

function doGet() { return resposta({ ok: true }); }
function doPost(e) {
  let r;
  try {
    const d = JSON.parse(e.postData.contents), chave = PropertiesService.getScriptProperties().getProperty('chave');
    r = chave && d.chave === chave ? sincronizar(d) : { erro: 'chave' };
  } catch (x) { console.error(x); r = { erro: 'falha' }; }
  return resposta(r);
}
const resposta = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function sincronizar(d) {
  const trava = LockService.getScriptLock(); trava.waitLock(20000);
  try {
    const p = PropertiesService.getScriptProperties(), id = p.getProperty('arquivo'), arq = id && DriveApp.getFileById(id);
    if (arq && arq.isTrashed()) throw new Error('planner.json está na lixeira');
    // Se o arquivo estiver estragado, o parse falha aqui e nada é sobrescrito
    const antes = arq ? arq.getBlob().getDataAsString('UTF-8') : '', s = antes ? JSON.parse(antes) : { versao: 1, rev: 0, cfg: {}, v: {}, m: {} };
    const rev = s.rev; let apagados = 0, mudou = false;
    if (d.ligar) {
      // Aparelho novo: o que já está no Drive vale; o que só existe no aparelho entra
      const difere = ['v', 'm'].some(t => Object.keys(d[t]).some(k => k in s[t] && JSON.stringify(s[t][k]) !== JSON.stringify(d[t][k])));
      if (difere) copiar('Aparelho antes de ligar ' + agora("yyyy-MM-dd HH'h'mm'm'ss") + '.json', JSON.stringify({ versao: 1, cfg: d.cfg, v: d.v, m: d.m }));
      ['v', 'm'].forEach(t => Object.keys(d[t]).forEach(k => { if (!(k in s[t])) { s[t][k] = d[t][k]; mudou = true; } }));
      if (!rev) { s.cfg = d.cfg; mudou = true; }
    } else {
      ['v', 'm'].forEach(t => Object.keys(d[t] || {}).forEach(k => {
        mudou = true; if (d[t][k] === null) { delete s[t][k]; apagados++; } else s[t][k] = d[t][k];
      }));
      if (d.cfg) { s.cfg = d.cfg; mudou = true; }
    }
    if (mudou) {
      const dia = agora('yyyy-MM-dd');
      if (antes && p.getProperty('copia') !== dia) { copiar('planner ' + dia + '.json', antes); p.setProperty('copia', dia); }
      else if (antes && apagados > 20) copiar('planner ' + agora("yyyy-MM-dd HH'h'mm'm'ss") + '.json', antes);
      s.rev = rev + 1; const t = JSON.stringify(s);
      if (arq) arq.setContent(t); else p.setProperty('arquivo', DriveApp.getFolderById(PASTA).createFile('planner.json', t, 'application/json').getId());
    }
    return !d.ligar && d.rev === rev ? { rev: s.rev } : s;
  } finally { trava.releaseLock(); }
}
const agora = f => Utilities.formatDate(new Date(), 'America/Sao_Paulo', f);
function copiar(nome, texto) {
  const pasta = DriveApp.getFolderById(PASTA), l = pasta.getFoldersByName('Cópias');
  (l.hasNext() ? l.next() : pasta.createFolder('Cópias')).createFile(nome, texto, 'application/json');
}
