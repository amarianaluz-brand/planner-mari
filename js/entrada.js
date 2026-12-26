// Entrada com o Google. Carrega antes de tudo: na volta, o endereço traz a autorização, que sai dele aqui.
const CLIENTE = '650269942355-8mftkkd9o3qtf323961bou65hc6ltd8r.apps.googleusercontent.com'; // identificador público do app no Google, não é senha
const ESCOPO = 'https://www.googleapis.com/auth/drive.file'; // só os arquivos que o próprio planner criar
const G_TOK = 'planner-mari-token', G_IDA = 'planner-mari-ida';
const lerJson = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const token = () => { const k = lerJson(G_TOK); return k && k.ate > Date.now() ? k.t : null; };
const volta = (() => {
  const h = new URLSearchParams(location.hash.slice(1)); if (!h.has('access_token') && !h.has('error')) return null;
  const ida = lerJson(G_IDA); localStorage.removeItem(G_IDA);
  history.replaceState(null, '', location.pathname + (ida?.rota || '#capa'));
  if (!ida || ida.state !== h.get('state')) return { erro: 'estado' };
  if (h.has('error')) return { erro: h.get('error'), silencio: ida.silencio };
  if (!(h.get('scope') || '').split(' ').includes(ESCOPO)) return { erro: 'escopo' };
  localStorage.setItem(G_TOK, JSON.stringify({ t: h.get('access_token'), ate: Date.now() + (+h.get('expires_in') - 120) * 1000, visto: false }));
  return { ok: true, silencio: ida.silencio };
})();
function irAoGoogle(silencio, email) {
  const state = [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('');
  localStorage.setItem(G_IDA, JSON.stringify({ state, silencio, rota: location.hash || '#capa' }));
  const q = new URLSearchParams({ client_id: CLIENTE, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ''), response_type: 'token', scope: ESCOPO, state });
  if (silencio) q.set('prompt', 'none'); else if (!email) q.set('prompt', 'select_account');
  if (email) q.set('login_hint', email);
  location[silencio ? 'replace' : 'assign']('https://accounts.google.com/o/oauth2/v2/auth?' + q);
}
