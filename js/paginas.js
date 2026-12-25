// Conteúdo das páginas. Cada campo tem uma chave; o texto fica salvo com essa chave.
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEM = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const AREAS = ['Saúde', 'Amizades', 'Relacionamentos', 'Lazer', 'Espiritualidade', 'Carreira', 'Finanças', 'Crescimento pessoal'];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = k => S.v[k] ?? '';
const vezes = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const diaSem = d => (d.getDay() + 6) % 7;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Peças
const campo = (k, rotulo, linhas = 1, cls = '') =>
  `<div class="campo ${cls}" data-b="${k}"><textarea data-k="${k}" rows="${linhas}" style="--r:${linhas}" aria-label="${esc(rotulo)}" spellcheck="false">${esc(val(k))}</textarea></div>`;
const num = (k, rotulo) => `<input data-k="${k}" data-soma inputmode="decimal" aria-label="${esc(rotulo)}" value="${esc(val(k))}">`;
const cor = k => { const i = parseInt(val(k), 10); return CORES[i] ? `style="--m:${CORES[i].c}"` : ''; };
const ponto = (k, rotulo, dentro = '', cls = '') =>
  `<button type="button" class="ponto ${cls}" data-d="${k}" aria-pressed="${val(k) !== ''}" aria-label="${esc(rotulo)}" ${cor(k)}>${dentro}</button>`;
const nota = (k, rotulo) => `<div class="nota" role="group" aria-label="${esc(rotulo)}">${vezes(5, i =>
  `<button type="button" data-n="${k}" data-i="${i + 1}" aria-pressed="${+val(k) > i}" aria-label="${i + 1} de 5"><svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.500L12 17.4 6.2 20.600l1.3-6.500L2.7 9.600l6.5-.8z"/></svg></button>`)}</div>`;
const bloco = (tit, corpo, cls = '') => `<section class="bloco ${cls}"><h3>${tit}</h3>${corpo}</section>`;
const titulo = (t, script = '', sub = '') => `<header class="tit"><h1>${t}</h1>${script ? `<span class="script" aria-hidden="true">${script}</span>` : ''}${sub ? `<p>${sub}</p>` : ''}</header>`;
const tarja = (a, b, sub) => `<header class="tit tarja"><h1><span>${a}</span> ${b}</h1><p>${sub}</p></header>`;
const lista = (k, n, rot) => `<ul class="lista">${vezes(n, i => `<li>${ponto(`${k}/${i}/ok`, `Marcar ${rot} ${i + 1}`, '', 'quad')}${campo(`${k}/${i}`, `${rot} ${i + 1}`)}</li>`)}</ul>`;

const ic = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const rosto = b => ic(`<circle cx="12" cy="12" r="9"/><path d="M9 9.500v.8M15 9.500v.8"/><path d="${b}"/>`);
const HUMOR = [['Ótimo', rosto('M7.5 13.500c1.5 4 7.5 4 9 0z')], ['Bem', rosto('M8 14c2 2.5 6 2.5 8 0')], ['Neutro', rosto('M8.5 15h7')], ['Triste', rosto('M8 16.500c2-2.5 6-2.5 8 0')], ['Com raiva', rosto('M8 16.500c2-2.5 6-2.5 8 0M7.5 7.200l3 1.300M16.5 7.200l-3 1.3')]];
const NUV = 'M7 15.500a3.5 3.5 0 010-7 5 5 0 019.5 1 3 3 0 01.5 6z';
const TEMPO = [['Sol', ic('<circle cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.5 12H21M5.6 5.600l1.8 1.800M16.6 16.600l1.8 1.800M5.6 18.400l1.8-1.800M16.6 7.400l1.8-1.8"/>')], ['Nublado', ic(`<path d="${NUV}"/>`)], ['Vento', ic('<path d="M3 9h11a2.5 2.5 0 10-2.5-2.500M3 13h15a2.5 2.5 0 11-2.5 2.500M3 17h7"/>')], ['Chuva', ic(`<path d="${NUV}M8.5 18l-1 2.500M12.5 18l-1 2.500M16.5 18l-1 2.5"/>`)], ['Tempestade', ic(`<path d="${NUV}M12.5 13l-2.5 4h3.500l-2 4"/>`)]];
const GOTA = ic('<path d="M12 3c4 5.5 6 8 6 11a6 6 0 01-12 0c0-3 2-5.5 6-11z"/>');
const LUA = ic('<path d="M19.5 14.500A8.5 8.5 0 119.5 4.500a7 7 0 0010 10z"/>');
const escolha = (k, op) => op.map(([n, i], j) => `<button type="button" class="ponto icone" data-u="${k}" data-i="${j}" title="${n}" aria-label="${n}" aria-pressed="${val(k).split(':')[0] === String(j)}" ${val(k).split(':')[0] === String(j) ? `style="--m:${(CORES[val(k).split(':')[1]] || CORES[0]).c}"` : ''}>${i}</button>`).join('');

// Início de ano
const INICIO = [
  ['Retrospectiva', a => titulo(`Retrospectiva ${a - 1}`, 'journal', 'Antes de planejar, olhe para trás com carinho. Pode responder aos poucos.') +
    `<div class="g2">${bloco('Vitórias do ano', campo('r/vit', 'Vitórias do ano', 4), 'est')}${bloco('Como me sinto com isso?', campo('r/vits', 'Como me sinto com as vitórias', 4), 'est')}
    ${bloco('Desafios', campo('r/des', 'Desafios', 4), 'est')}${bloco('O que aprendi com eles?', campo('r/desa', 'O que aprendi com os desafios', 4), 'est')}</div>
    ${bloco('Três coisas pelas quais sou mais grata neste ano', `<div class="g3">${vezes(3, i => campo(`r/gr${i}`, `Gratidão ${i + 1}`, 1, 'pilula'))}</div>`)}
    ${bloco('Duas lições de vida que levo comigo', campo('r/lic', 'Duas lições de vida', 2))}
    <div class="g2">${bloco(`Uma palavra que descreve ${a - 1}`, campo('r/pal', 'Palavra que descreve o ano'))}${bloco('Como eu avalio este ano?', nota('r/nota', 'Avaliação do ano'))}</div>`],
  ['Mês a mês', a => titulo(`${a - 1} mês a mês`, 'memórias', 'Um momento de cada mês que merece ser lembrado. Vale abrir a galeria do celular para ajudar.') +
    `<div class="meses">${MESES.map((m, i) => `<section style="--aba:${PALETAS[i].cab}"><h3>${m}</h3>${campo(`r/m${i}`, `Memória de ${m}`, 3)}</section>`).join('')}</div>`],
  ['Soltar e levar', a => tarja('Soltar', 'e levar', 'Nem tudo precisa atravessar o ano. Escolha o que fica e o que vem com você.') +
    `<div class="g2">${bloco(`Fica em ${a - 1}`, campo('r/fica', 'O que fica no ano que passou', 8), 'painel')}${bloco(`Vem comigo para ${a}`, campo('r/vem', 'O que vem comigo', 8), 'painel')}</div>
    ${bloco('Do que eu me perdoo?', campo('r/perd', 'Do que eu me perdoo', 3))}${bloco('A quem eu quero agradecer?', campo('r/agr', 'A quem quero agradecer', 2))}${bloco('O que eu quero fazer pela primeira vez?', campo('r/prim', 'O que quero fazer pela primeira vez', 2))}`],
  ['Roda da vida', () => tarja('Roda da', 'vida', 'Dê uma nota de 1 a 10 para cada área. Toque na roda para pintar com o marca-texto escolhido.') +
    `<div id="roda"></div><div class="reguas">${AREAS.map((n, i) => `<label><span>${n}</span><input type="range" min="0" max="10" data-r="${i}" value="${parseInt(val(ano() + 'roda/' + i), 10) || 0}"><output>${parseInt(val(ano() + 'roda/' + i), 10) || 0}</output></label>`).join('')}</div>
    ${bloco('Qual área, se melhorasse, puxaria as outras?', campo('r/area', 'Área que puxaria as outras', 2))}`],
  ['Palavra do ano', a => tarja('Palavra', 'do ano', `Uma palavra para voltar sempre que ${a} ficar confuso.`) +
    campo('p/palavra', 'Minha palavra do ano', 1, 'gigante') +
    bloco('Por que essa palavra?', campo('p/porque', 'Por que essa palavra', 4)) +
    `<div class="g2">${bloco('Como ela aparece no meu dia?', campo('p/dia', 'Como ela aparece no dia', 5), 'painel')}${bloco('O que me afasta dela?', campo('p/longe', 'O que me afasta dela', 5), 'painel')}</div>` +
    bloco('Como quero me sentir no fim do ano?', campo('p/fim', 'Como quero me sentir no fim do ano', 3))],
  ['Metas', a => titulo(`Metas ${a}`, 'overview') +
    `<div class="circulos">${['Pessoal', 'Saúde', 'Mental', 'Finanças', 'Carreira', 'Outros'].map((n, i) => `<section><h3>${n}</h3>${campo(`g/c${i}`, `Metas: ${n}`, 4, 'solto')}</section>`).join('')}</div>
    <div class="g2">${bloco('Metas principais', vezes(3, i => campo(`g/p${i}`, `Meta principal ${i + 1}`, 1, 'caixa')))}${bloco('Motivação', campo('g/mot', 'Motivação', 5, 'caixa'))}</div>`],
  ['Brainstorming', () => tarja('Ação', 'brainstorming', 'O brainstorming de ação ajuda a identificar o que está ajudando ou impedindo você de alcançar seus objetivos.') +
    `<div class="brain"><section class="meta"><h3>Meta</h3>${campo('b/meta', 'Meta', 2, 'solto')}</section>${['Parar de fazer', 'Fazer menos', 'Continuar fazendo', 'Fazer mais', 'Começar a fazer'].map((n, i) => `<section><h3>${n}</h3>${campo(`b/${i}`, n, 3, 'solto')}</section>`).join('')}</div>`],
  ['Plano de ação', () => titulo('Plano de ação', 'metas') +
    `<div class="g2 larga">${bloco('Metas mensais', `<ol class="numeros">${vezes(3, i => `<li>${campo(`a/m${i}`, `Meta mensal ${i + 1}`)}</li>`)}</ol>`, 'caixota')}${bloco('To do list', lista('a/t', 5, 'tarefa'), 'caixota')}</div>
    <div class="escada">${vezes(5, i => `<section style="--i:${i}"><h3>${i + 1}º passo</h3>${campo(`a/s${i}`, `Passo ${i + 1}`, 4)}</section>`)}</div>
    ${bloco('Prêmios', `<div class="g4">${vezes(4, i => campo(`a/x${i}`, `Prêmio ${i + 1}`, 1, 'caixa'))}</div>`)}`],
  ['Carta para mim', a => titulo('Carta para mim', 'com carinho', `Para abrir em 31 de dezembro de ${a}.`) + campo('c/carta', 'Carta para mim', 22, 'carta')],
];

// Ano
const calMini = (a, m) => {
  const q = new Date(a, m + 1, 0).getDate(), ini = diaSem(new Date(a, m, 1));
  return `<section><h3><a href="#m/${m + 1}/0">${MESES[m]}</a></h3><div class="mini">${SEM.map(s => `<b>${s}</b>`).join('')}${'<i></i>'.repeat(ini)}${vezes(q, d => `<a href="#d/${iso(new Date(a, m, d + 1))}/0" class="${(ini + d) % 7 > 4 ? 'fds' : ''}">${d + 1}</a>`)}</div>${campo(`y/cal${m}`, `Datas de ${MESES[m]}`, 2)}</section>`;
};
const ANO = [
  ['Calendário', a => titulo(String(a)) + `<div class="anual">${vezes(12, m => calMini(a, m))}</div>`],
  ['Finanças do ano', a => titulo('Controle financeiro', 'resumo', `Os valores de ${a} vêm sozinhos das páginas de cada mês.`) +
    `<div class="rola"><table class="fin"><thead><tr><th>Mês<th class="e">Entradas<th class="s">Saídas<th>Investi<th>Saldo</thead><tbody>${MESES.map((n, m) => { const t = somas(m); return `<tr><th><a href="#m/${m + 1}/2">${n}</a><td class="e">${rs(t.e)}<td class="s">${rs(t.s)}<td>${rs(t.i)}<td>${rs(t.e - t.s - t.i)}`; }).join('')}</tbody><tfoot>${(() => { const t = MESES.map((_, m) => somas(m)).reduce((x, y) => ({ e: x.e + y.e, s: x.s + y.s, i: x.i + y.i })); return `<tr><th>Resumo do ano<td class="e">${rs(t.e)}<td class="s">${rs(t.s)}<td>${rs(t.i)}<td>${rs(t.e - t.s - t.i)}`; })()}</tfoot></table></div>
    <div class="g2">${bloco('Metas', campo('y/fm0', 'Metas financeiras', 4))}${bloco('Metas', campo('y/fm1', 'Mais metas financeiras', 4))}</div>`],
];

// Mês (m de 0 a 11)
const linhasFin = (p, t, n) => vezes(Math.max(n, +val(ano() + `${p}/${t}/q`) || 0), i => `<tr><td>${num(`${p}/${t}/${i}/d`, `Dia ${i + 1}`)}<td>${num(`${p}/${t}/${i}/v`, `Valor ${i + 1}`)}<td>${num(`${p}/${t}/${i}/n`, `Descrição ${i + 1}`).replace(' inputmode="decimal"', '')}`);
const MES = [
  ['Calendário', (a, m) => {
    const q = new Date(a, m + 1, 0).getDate(), ini = diaSem(new Date(a, m, 1)), p = `m${m}`;
    return `<h1 class="nome-mes">${MESES[m]}</h1><div class="cal"><div class="cal-cab">${SEM.map(s => `<b>${s}</b>`).join('')}</div>${'<div class="vazio"></div>'.repeat(ini)}${vezes(q, d => `<div class="${(ini + d) % 7 > 4 ? 'fds' : ''}"><a href="#d/${iso(new Date(a, m, d + 1))}/0" aria-label="Abrir dia ${d + 1}">${d + 1}</a>${campo(`${p}/c${d + 1}`, `Dia ${d + 1}`, 2, 'solto')}</div>`)}${'<div class="vazio"></div>'.repeat((7 - (ini + q) % 7) % 7)}</div>
    <div class="g2 estreita">${bloco('Aniversários', campo(`${p}/niver`, 'Aniversários', 4))}${bloco('Tarefas', campo(`${p}/tar`, 'Tarefas', 4))}</div>${bloco('Notas', campo(`${p}/not`, 'Notas', 2))}`;
  }],
  ['Foco e hábitos', (a, m) => { const p = `m${m}`; return titulo('Foco do mês') +
    `<div class="g2">${vezes(6, i => bloco(`${i + 1}ª semana`, campo(`${p}/s${i}`, `Foco da ${i + 1}ª semana`, 3)))}</div>
    <div class="g2">${bloco('Autocuidado', campo(`${p}/auto`, 'Autocuidado', 3, 'solto'), 'caixota')}${bloco('Não esquecer!', campo(`${p}/nao`, 'Não esquecer', 3, 'solto'), 'painel')}</div>
    ${bloco('Hábitos', `<div class="habitos">${vezes(6, h => `<div>${campo(`${p}/h${h}`, `Hábito ${h + 1}`)}<div class="dias">${vezes(new Date(a, m + 1, 0).getDate(), d => ponto(`${p}/h${h}/${d + 1}`, `Hábito ${h + 1}, dia ${d + 1}`, d + 1, 'bola'))}</div></div>`)}</div>`)}
    ${bloco('Afirmação', campo(`${p}/afi`, 'Afirmação', 2, 'caixa'))}`; }],
  ['Financeiro', (a, m) => { const p = `m${m}/f`; const tab = (t, c, nome, n) => `<div><table class="fin lanc ${c}"><thead><tr><th>Dia<th>R$<th>${nome}</thead><tbody>${linhasFin(p, t, n)}</tbody><tfoot><tr><th colspan="3">Total: <span data-total="${t}"></span></tfoot></table><button type="button" class="mais" data-mais="${p}/${t}/q" data-min="${n}">Mais linhas</button></div>`;
    return titulo(MESES[m], 'financeiro') + `<table class="fin resumo"><tbody><tr><th class="e">Entrada<td class="e" data-total="e"><tr><th class="s">Saída<td class="s" data-total="s"><tr><th>Investir<td>${num(`${p}/inv`, 'Investir')}<tr><th>Saldo<td data-total="saldo"></tbody></table>${bloco('Datas importantes', campo(`${p}/datas`, 'Datas importantes', 2))}<div class="g2 topo">${tab('e', 'ent', 'Entrada', 8)}${tab('s', 'sai', 'Saída', 14)}</div>`; }],
  ['Leituras', (a, m) => titulo('Leituras', 'reading') + vezes(2, i => { const p = `m${m}/l${i}`; return `<div class="livro"><div class="g2">${bloco('Título do livro', campo(`${p}/t`, 'Título') + `<h3>Escrito por</h3>` + campo(`${p}/a`, 'Autor'))}<section class="bloco"><div class="entre"><h3>Minha avaliação</h3>${nota(`${p}/n`, 'Avaliação do livro')}</div>${campo(`${p}/r`, 'O que achei', 3, 'painel')}</section></div><div class="g4">${['Início', 'Fim', 'Gênero', 'Páginas por dia'].map((n, j) => bloco(n, campo(`${p}/x${j}`, n, 1, 'caixa'))).join('')}</div>${bloco('Trecho favorito', campo(`${p}/f`, 'Trecho favorito', 2))}</div>`; })],
  ['Reflexão', (a, m) => { const p = `m${m}/r`, c = (k, t, n = 2) => bloco(t, campo(`${p}/${k}`, t, n)); return titulo(`Reflexão ${MESES[m]}`, 'journal') +
    `<div class="g2">${bloco('Vitórias mensais', campo(`${p}/1`, 'Vitórias mensais', 2), 'est')}${bloco('Como me sinto com isso?', campo(`${p}/2`, 'Como me sinto', 2), 'est')}${bloco('Desafios', campo(`${p}/3`, 'Desafios', 2), 'est')}${bloco('Como posso melhorar isso?', campo(`${p}/4`, 'Como melhorar', 2), 'est')}</div>
    <div class="g3">${c(5, 'Metas alcançadas')}${c(6, 'Metas não alcançadas')}${c(7, 'Metas do próximo mês')}${c(8, 'Hábitos mantidos')}${c(9, 'Hábitos eliminados')}${c(10, 'Novos hábitos')}</div>
    ${bloco('Três coisas pelas quais sou mais grata neste mês', `<div class="g3">${vezes(3, i => campo(`${p}/g${i}`, `Gratidão ${i + 1}`, 1, 'pilula'))}</div>`)}${c(11, 'Duas lições de vida que aprendi neste mês')}
    <div class="g2">${c(12, 'Uma palavra que melhor descreve este mês', 1)}${bloco('Como eu avalio este mês?', nota(`${p}/n`, 'Avaliação do mês'))}</div>`; }],
];

// Dia
const DIA = [
  ['Daily planner', (d, p) => `<div class="daily"><div><header class="tit esq"><h1>Daily</h1><span class="script" aria-hidden="true">planner</span></header>
    <div class="linha"><h3>Humor</h3>${escolha(p + 'hum', HUMOR)}</div><div class="linha"><h3>Tempo</h3>${escolha(p + 'tem', TEMPO)}</div>
    ${bloco('Frase do dia', campo(p + 'fr', 'Frase do dia', 3), 'chip')}
    <div class="refeicoes">${['Café da manhã', 'Almoço', 'Jantar', 'Lanche'].map((n, i) => `<section><h3>${n}</h3>${campo(p + 'ref' + i, n, 2, 'solto')}</section>`).join('')}</div>
    <div class="linha"><h3>Água</h3>${vezes(8, i => ponto(p + 'ag' + i, `Copo ${i + 1} de 500 ml`, GOTA, 'icone'))}</div><div class="linha"><h3>Sono</h3>${vezes(8, i => ponto(p + 'so' + i, `${i + 1} horas de sono`, LUA, 'icone'))}</div>
    ${bloco('To do list', lista(p + 'td', 6, 'tarefa'), 'chip')}${bloco('Hoje sou grata por', campo(p + 'gr', 'Hoje sou grata por', 3), 'chip')}</div>
    <div>${bloco('3 prioridades', `<ol class="numeros">${vezes(3, i => `<li>${campo(p + 'pr' + i, `Prioridade ${i + 1}`)}</li>`)}</ol>`, 'chip')}
    ${bloco('Agenda', `<ol class="agenda">${vezes(19, i => { const h = `${(i + 6) % 24}:00`; return `<li data-c="${p}h${i}/cor" ${cor(`${p}h${i}/cor`)}><b>${h}</b>${campo(p + 'h' + i, h)}</li>`; })}</ol>`, 'chip')}</div></div>`],
  ['Diário', (d, p) => titulo('Diário', 'journal') + bloco('Qual é a coisa mais importante que posso fazer hoje?', campo(p + 'imp', 'Coisa mais importante', 3)) + bloco('O que aconteceu de mais importante hoje?', campo(p + 'aco', 'O que aconteceu', 3)) + bloco('Diário', campo(p + 'dia', 'Diário', 12)) +
    `<div class="g2">${bloco('Leitura', campo(p + 'lei', 'Leitura', 4), 'caixota')}${bloco('Importante', lista(p + 'il', 4, 'item'), 'caixota')}</div>`],
];

// Timesheet: a semana inteira por hora. Usa as mesmas chaves do dia, então as duas telas se completam.
const HORAS = 19, hora = i => `${(i + 6) % 24}h`;
const segunda = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - diaSem(d));
const semana = d => Array.from({ length: 7 }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + i));
const LEGENDA = ['Trabalho', 'Pessoal', 'Reunião ou compromisso', 'Rotina', 'Estudo', 'Indisponível'];
const dm = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
const SEMANA = [['Timesheet', seg => {
  const dias = semana(seg), p = `s/${iso(seg)}/`, k = d => `d/${iso(d)}/`, hj = iso(new Date());
  const col = (d, cls = '') => `${cls} ${iso(d) === hj ? 'hj' : ''}`;
  return `<header class="tit"><h1>Programação diária</h1></header>
  ${bloco('Qual é a única coisa que posso fazer nesta semana que torna todo o resto mais fácil ou desnecessário?', campo(p + 'unica', 'A única coisa da semana', 1), 'unica')}
  <div class="legenda" role="group" aria-label="Legenda de cores">${CORES.map((c, i) => `<label><i style="background:${c.c}"></i><input data-k="ts/leg${i}" aria-label="Significado da cor ${c.n}" value="${esc(S.v['ts/leg' + i] ?? LEGENDA[i])}"></label>`).join('')}</div>
  <p class="dica">Escolha uma cor no estojo e toque nas horas para pintar. Arraste para pintar várias.</p>
  <div class="ts-rola" tabindex="0" role="region" aria-label="Horas da semana"><div class="ts">
    <div class="ts-h"></div>${dias.map((d, i) => `<a class="${col(d, 'ts-d')}" href="#d/${iso(d)}/0"><b>${DIAS[i]}</b>${dm(d)}</a>`).join('')}
    ${vezes(HORAS, h => `<div class="ts-h">${hora(h)}</div>` + dias.map((d, i) => `<div class="${col(d, 'ts-c')}" data-c="${k(d)}h${h}/cor" ${cor(`${k(d)}h${h}/cor`)}>${campo(`${k(d)}h${h}`, `${DIAS[i]}, ${hora(h)}`, 1, 'solto')}</div>`).join(''))}
    <div class="ts-h">Priori-dades</div>${dias.map((d, i) => `<div class="ts-p">${vezes(3, j => campo(`${k(d)}pr${j}`, `${DIAS[i]}, prioridade ${j + 1}`))}</div>`).join('')}
    <div class="ts-h">Água</div>${dias.map((d, i) => `<div class="ts-a">${vezes(8, j => ponto(`${k(d)}ag${j}`, `${DIAS[i]}, copo ${j + 1} de 500 ml`, GOTA, 'icone'))}</div>`).join('')}
  </div></div>
  <div class="g4 ts-pe">${bloco('Tarefas da semana', lista(p + 'tar', 8, 'tarefa'))}${bloco('Pessoais', lista(p + 'pes', 8, 'item pessoal'))}${bloco('Compromissos', campo(p + 'comp', 'Compromissos', 8))}${bloco('Observações', campo(p + 'obs', 'Observações', 8))}</div>`;
}]];
