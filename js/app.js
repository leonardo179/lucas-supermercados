import { ic, esc, rs, hora, fecharModal } from './ui.js';
import { D, ligarSimulacao, ouvir, alertasArea, resumoEstoque, usuario, ehAdmin, sairConta } from './dados.js';
import { telaEntrar } from './telas/entrar.js';

const ROTAS = {
  '': { mod: 'painel', titulo: 'Painel', sub: 'Visão geral da loja agora' },
  estoque: { mod: 'estoque', titulo: 'Estoque', sub: 'Contagem com a loja aberta' },
  contar: { mod: 'contar', titulo: 'Contagem', sub: '' },
  compras: { adm: 1, mod: 'compras', titulo: 'Compras', sub: 'Sugestão, cotação e pedidos' },
  cotacao: { adm: 1, mod: 'cotacao', titulo: 'Cotação', sub: '' },
  precos: { adm: 1, mod: 'precos', titulo: 'Preços', sub: 'Precificação em massa' },
  whatsapp: { mod: 'whatsapp', titulo: 'WhatsApp', sub: 'Autoatendimento' },
  area: { mod: 'area', titulo: 'Área de venda', sub: 'Falta na gôndola pelo ritmo do caixa' },
  vagas: { adm: 1, mod: 'vagas', titulo: 'Vagas', sub: 'Divulgar e contratar' },
  integracoes: { adm: 1, mod: 'integracoes', titulo: 'Integrações', sub: 'Gestora, caixa, WhatsApp e redes' },
  ajustes: { adm: 1, mod: 'ajustes', titulo: 'Ajustes', sub: 'Loja e contas' },
  cotar: { mod: 'pub_cotar', publico: true },
  vaga: { mod: 'pub_vaga', publico: true },
};

const NAV = [
  ['Dia a dia', [['', 'painel', 'Painel'], ['estoque', 'scan', 'Estoque'], ['compras', 'carrinho', 'Compras'], ['precos', 'etiqueta', 'Preços']]],
  ['Loja', [['area', 'olho', 'Área de venda'], ['whatsapp', 'zap', 'WhatsApp'], ['vagas', 'pessoas', 'Vagas']]],
  ['Sistema', [['integracoes', 'plug', 'Integrações'], ['ajustes', 'ajustes', 'Ajustes']]],
];
const BARRA_ADM = [['', 'painel', 'Painel'], ['estoque', 'scan', 'Estoque'], ['compras', 'carrinho', 'Compras'], ['area', 'olho', 'Loja']];
const BARRA_FUNC = [['', 'painel', 'Painel'], ['contar', 'scan', 'Contar'], ['area', 'olho', 'Gôndolas'], ['whatsapp', 'zap', 'WhatsApp']];
const pode = (r) => ehAdmin() || !ROTAS[r]?.adm;

function contadores() {
  const r = resumoEstoque();
  return {
    estoque: r.recontar || 0,
    compras: D.cotacoes.filter(c => c.status === 'respondida').length,
    area: alertasArea().filter(a => a.grav >= 2).length,
    whatsapp: D.zap.pedidos.filter(p => p.status === 'novo').length,
    vagas: D.candidatos.filter(c => c.fase === 'novo').length,
  };
}

function montarCasca(rota) {
  const c = contadores(); const u = usuario();
  document.getElementById('lateral').innerHTML = `
    <a class="marca" href="#/" style="text-decoration:none"><img src="img/icone-192.png" alt=""><span>Lucas<small>Central de Gestão</small></span></a>
    ${NAV.map(([g, itens]) => [g, itens.filter(([r]) => pode(r))]).filter(([, itens]) => itens.length).map(([g, itens]) => `<div class="navgrupo">${g}</div><nav class="nav">${itens.map(([r, i, t]) =>
      `<a href="#/${r}" class="${rota === r ? 'ativo' : ''}" data-r="${r}">${ic(i)}${t}${c[r] ? `<span class="cont">${c[r]}</span>` : ''}</a>`).join('')}</nav>`).join('')}
    <div class="lojaCx"><span class="avatar">${esc(u.nome[0])}</span><div><b>${esc(u.nome)}</b><span>${u.papel === 'admin' ? 'Administrador' : 'Funcionário'} · ${esc(D.loja.nome.replace(' Supermercados', ''))}</span></div><button class="btn p liso" data-a="sair" title="Sair" aria-label="Sair">${ic('sair')}</button></div>`;
  const barra = ehAdmin() ? BARRA_ADM : BARRA_FUNC;
  document.getElementById('barra').innerHTML = barra.map(([r, i, t]) =>
    `<a href="#/${r}" class="${rota === r || (ehAdmin() && r === 'area' && ['whatsapp', 'vagas'].includes(rota)) || (r === 'contar' && rota === 'estoque') ? 'ativo' : ''}">${ic(i)}${t}</a>`).join('') +
    `<button data-a="abrirMenu">${ic('menu')}Mais</button>`;
}

function topo(def, extra = '') {
  const ult = D.feed[0];
  document.getElementById('topo').innerHTML = `
    <button class="botMenu" data-a="abrirMenu" aria-label="Menu">${ic('menu')}</button>
    <div style="min-width:0"><h1>${def.titulo}</h1>${def.sub ? `<div class="sub">${def.sub}</div>` : ''}</div>
    <div class="esp"></div>${extra}
    <span class="seloDemo" title="Dados fictícios para demonstração">Demonstração</span>
    <div class="aoVivo ${D.sim ? 'ligado' : ''}" title="Vendas do caixa chegando em tempo real (simulado)"><span class="pulso"></span>Caixa ao vivo<span class="ult" id="ultVenda">${ult ? '· ' + ultTxt(ult) : ''}</span></div>`;
}

const ultTxt = (v) => `${esc(v.nome.split(' ').slice(0, 3).join(' '))} ${ehAdmin() ? rs(v.valor) : '×' + v.qtd}`;
let limpar = null, rotaAtual = null;
async function navegar() {
  const partes = location.hash.replace(/^#\/?/, '').split('/');
  const nome = partes[0] || '';
  const def = ROTAS[nome] || ROTAS[''];
  const params = partes.slice(1).map(decodeURIComponent);
  fecharModal();
  document.body.classList.remove('menu');
  if (limpar) { try { limpar(); } catch {} limpar = null; }

  const app = document.getElementById('app'), pub = document.getElementById('publico');
  if (def.publico) {
    app.hidden = true; pub.hidden = false;
    const m = await import(`./telas/${def.mod}.js`);
    limpar = m.render(pub, params) || null;
    window.scrollTo(0, 0);
    return;
  }
  // sem conta: tela de entrada
  const u = usuario();
  document.body.dataset.papel = u ? u.papel : '';
  if (!u) { app.hidden = true; pub.hidden = false; rotaAtual = null; telaEntrar(pub, navegar); window.scrollTo(0, 0); return; }
  app.hidden = false; pub.hidden = true; pub.innerHTML = '';
  rotaAtual = nome;
  if (!pode(nome)) {
    montarCasca(nome); topo({ titulo: def.titulo, sub: '' });
    document.getElementById('conteudo').innerHTML = `<div class="card">${'<div class="vazio">' + ic('escudo') + '<b>Só para administradores</b><p>Esta parte tem valores da loja. Peça para um administrador.</p><a class="btn pri" href="#/">Voltar ao painel</a></div>'}</div>`;
    return;
  }
  montarCasca(nome);
  topo(def);
  const el = document.getElementById('conteudo');
  el.innerHTML = '';
  const m = await import(`./telas/${def.mod}.js`);
  const r = m.render(el, params, { topo: (t, s, extra) => topo({ titulo: t, sub: s }, extra) });
  limpar = r || null;
  if (!window.__semRolar) window.scrollTo(0, 0);
  window.__semRolar = false;
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]'); if (!a) return;
  if (a.dataset.a === 'abrirMenu') document.body.classList.add('menu');
  if (a.dataset.a === 'fecharMenu') document.body.classList.remove('menu');
  if (a.dataset.a === 'sair') { sairConta(); location.hash = '#/'; navegar(); }
});
window.addEventListener('scroll', () => document.getElementById('topo').classList.toggle('rolou', scrollY > 4), { passive: true });
window.addEventListener('hashchange', navegar);

// Atualiza "caixa ao vivo" e contadores do menu sem redesenhar a tela.
ouvir((tipo, v) => {
  if (tipo === 'venda') {
    const u = document.getElementById('ultVenda');
    if (u) u.innerHTML = `· ${hora(v.t)} ${ultTxt(v)}`;
  }
  if (tipo !== 'venda' && rotaAtual !== null && !document.getElementById('app').hidden) montarCasca(rotaAtual);
});

ligarSimulacao();
navegar();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
