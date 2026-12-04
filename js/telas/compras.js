import { ic, esc, rs, rsK, n, pct, quando, data, barra, vazio, modal, fecharModal, toast, confirmar, zap } from '../ui.js';
import { D, CORREDORES, ouvir, sugestao, confiavel, prod, forn, criarCotacao, receberPedido, registrarContagem, resumoEstoque, fmtQ, linkCotacao } from '../dados.js';

export function render(el, params) {
  const aba = params[0] || 'sugestao';
  let dias = 7, cor = 0;
  const sel = {};   // pid -> caixas
  let iniciou = false;

  const desenhar = () => {
    const abertas = D.cotacoes.filter(c => c.status !== 'fechada').length;
    const pend = D.pedidos.filter(p => p.status === 'enviado').length;
    el.innerHTML = `
      <div class="abas">
        <a href="#/compras/sugestao" class="${aba === 'sugestao' ? 'ativo' : ''}">Sugestão de compra</a>
        <a href="#/compras/cotacoes" class="${aba === 'cotacoes' ? 'ativo' : ''}">Cotações${abertas ? `<span class="cont">${abertas}</span>` : ''}</a>
        <a href="#/compras/pedidos" class="${aba === 'pedidos' ? 'ativo' : ''}">Pedidos${pend ? `<span class="cont" style="background:#8A94A3">${pend}</span>` : ''}</a>
        <a href="#/compras/fornecedores" class="${aba === 'fornecedores' ? 'ativo' : ''}">Fornecedores</a>
      </div><div id="corpoAba"></div>`;
    const c = el.querySelector('#corpoAba');
    ({ sugestao: sugestaoAba, cotacoes, pedidos, fornecedores }[aba] || sugestaoAba)(c);
  };

  function sugestaoAba(c) {
    const r = resumoEstoque();
    const todos = D.produtos.filter(p => !cor || p.cor === cor).map(p => ({ p, s: sugestao(p, dias) }));
    const conf = todos.filter(x => x.s.confiavel && x.s.qtd > 0).sort((a, b) => a.s.dura - b.s.dura);
    const nao = todos.filter(x => !x.s.confiavel);
    if (!iniciou) { conf.forEach(x => { sel[x.p.id] = x.s.caixas; }); iniciou = true; }
    conf.forEach(x => { if (sel[x.p.id] === undefined) sel[x.p.id] = x.s.caixas; });
    const total = conf.reduce((a, x) => a + (sel[x.p.id] || 0) * x.p.cx * x.p.custo, 0);
    const nItens = conf.filter(x => sel[x.p.id] > 0).length;

    c.innerHTML = `
      ${r.pctConfiavel < 80 ? `<div class="aviso a">${ic('escudo')}<div style="flex:1"><b>Só ${Math.round(r.pctConfiavel)}% do estoque está confiável.</b> A sugestão só calcula itens contados nos últimos 30 dias, porque comprar em cima de estoque errado gera excesso ou falta. ${nao.length} itens esperam contagem.</div>
        <div class="fila"><a class="btn p" href="#/estoque">Contar</a><button class="btn p" id="simCont" title="Só na demonstração">${ic('raio')}Demo: contar a loja toda</button></div></div>` : `<div class="aviso v">${ic('escudo')}<div><b>Estoque ${Math.round(r.pctConfiavel)}% confiável.</b> A sugestão cruza o estoque contado com a média de venda das últimas 8 semanas (as recentes pesam mais), a tendência, o prazo do fornecedor e uma margem de segurança.</div></div>`}
      <div class="fila mt">
        <span class="dica">Comprar para</span>
        <div class="chips">${[7, 14, 21].map(d => `<button class="chip ${dias === d ? 'ativo' : ''}" data-d="${d}">${d} dias</button>`).join('')}</div>
        <span class="esp"></span>
        <select id="fCor" style="width:auto"><option value="0">Todos os setores</option>${CORREDORES.map(co => `<option value="${co.id}" ${cor === co.id ? 'selected' : ''}>${co.nome}</option>`).join('')}</select>
      </div>
      <div class="card mt">
        <div class="cab"><h2>${ic('ia')} ${conf.length} itens para comprar</h2><span class="esp"></span><span class="dica some-cel">ordenado pelo que acaba primeiro</span></div>
        ${conf.length ? `<div class="tabela"><table class="tb">
          <thead><tr><th style="width:30px"><input type="checkbox" id="todos" ${nItens === conf.length ? 'checked' : ''} aria-label="Selecionar todos"></th><th style="min-width:130px">Produto</th><th class="d some-cel">Estoque</th><th class="d some-cel">Venda/semana</th><th class="d some-cel">Tendência</th><th class="d">Dura</th><th class="d">Pedir</th><th class="d some-cel">Valor</th></tr></thead>
          <tbody>${conf.map(({ p, s }) => `<tr>
            <td><input type="checkbox" data-sel="${p.id}" ${sel[p.id] > 0 ? 'checked' : ''} aria-label="Selecionar"></td>
            <td><b>${esc(p.nome)}</b><span class="sub">${p.cx > 1 ? `cx c/ ${p.cx} · ` : ''}${p.forn.map(f => forn(f).nome.split(' ')[0]).join(', ')} · prazo ${s.prazo}d<span class="so-cel"> · tem ${fmtQ(p.estSis, p.un)}</span></span></td>
            <td class="d num some-cel">${fmtQ(p.estSis, p.un)}${p.emPedido ? `<span class="sub">+${fmtQ(p.emPedido, p.un)} a caminho</span>` : ''}</td>
            <td class="d num some-cel">${fmtQ(s.media * 7, p.un)}</td>
            <td class="d some-cel"><span class="tag ${s.tend > 8 ? 'v' : s.tend < -8 ? 'r' : ''}">${s.tend > 0 ? '▲' : '▼'} ${pct(Math.abs(s.tend))}</span></td>
            <td class="d"><span class="tag ${s.dura < s.prazo ? 'r' : s.dura < s.prazo + 3 ? 'a' : ''}">${s.dura < 1 ? '< 1 dia' : Math.floor(s.dura) + ' dias'}</span></td>
            <td class="d"><input type="number" min="0" data-cx="${p.id}" value="${sel[p.id] || 0}" aria-label="Quantidade"><span class="sub">${p.cx > 1 ? 'cx' : p.un === 'KG' ? 'kg' : p.un === 'DZ' ? 'dz' : 'un'} · sug. ${s.caixas}</span></td>
            <td class="d num some-cel">${rs((sel[p.id] || 0) * p.cx * p.custo)}</td></tr>`).join('')}</tbody></table></div>`
        : vazio('carrinho', 'Nada para comprar agora', r.pctConfiavel < 80 ? 'Conte mais itens para a sugestão aparecer.' : 'O estoque contado cobre o período escolhido.')}
      </div>
      ${conf.length ? `<div class="card pad mt fila rodape">
        <div><div class="dica">${nItens} itens selecionados</div><div style="font-size:22px;font-weight:800;letter-spacing:-.5px" class="num">${rs(total)}</div></div>
        <span class="esp"></span><button class="btn pri g" id="aprovar" ${nItens ? '' : 'disabled'}>${ic('enviar')}Aprovar e pedir cotação</button></div>` : ''}`;

    c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dias = +b.dataset.d; iniciou = false; Object.keys(sel).forEach(k => delete sel[k]); sugestaoAba(c); });
    c.querySelector('#fCor').onchange = (e) => { cor = +e.target.value; sugestaoAba(c); };
    c.querySelectorAll('[data-cx]').forEach(inp => inp.onchange = () => { sel[inp.dataset.cx] = Math.max(0, parseInt(inp.value) || 0); sugestaoAba(c); });
    c.querySelectorAll('[data-sel]').forEach(cb => cb.onchange = () => { const x = conf.find(y => y.p.id === cb.dataset.sel); sel[cb.dataset.sel] = cb.checked ? (x.s.caixas || 1) : 0; sugestaoAba(c); });
    const t = c.querySelector('#todos'); t && (t.onchange = () => { conf.forEach(x => sel[x.p.id] = t.checked ? x.s.caixas : 0); sugestaoAba(c); });
    const sc = c.querySelector('#simCont'); sc && (sc.onclick = async () => {
      if (!await confirmar('Simular contagem completa', 'Só para a demonstração: registra a contagem de todos os itens com a quantidade "real" da loja simulada. Os ajustes aparecem no histórico.', 'Simular')) return;
      D.produtos.filter(p => !confiavel(p)).forEach(p => { p.contando = null; registrarContagem(p.id, p.estReal, 'Demonstração', { descontado: 0, partes: [{ local: 'Loja toda', cx: null, un: p.estReal }] }); });
      toast('Loja inteira contada'); iniciou = false; desenhar();
    });
    const ap = c.querySelector('#aprovar'); ap && (ap.onclick = () => {
      const itens = conf.filter(x => sel[x.p.id] > 0).map(x => ({ pid: x.p.id, qtd: sel[x.p.id] * x.p.cx }));
      const fids = [...new Set(itens.flatMap(i => prod(i.pid).forn))];
      modal({ titulo: 'Enviar cotação', corpo: `
        <p class="dica" style="font-size:15px">${itens.length} itens · ${rs(total)} estimado (pelo último custo). A cotação vai para ${fids.length} fornecedores. Cada um recebe só os itens que vende, com um link para preencher preço, validade e prazo.</p>
        <div class="lista card" style="box-shadow:none">${fids.map(fid => { const f = forn(fid); const q = itens.filter(i => prod(i.pid).forn.includes(fid)).length;
          return `<div class="it"><span class="bola z">${ic('caminhao')}</span><div class="tx"><b>${esc(f.nome)}</b><span>${q} itens · ${esc(f.contato)} · WhatsApp</span></div><input type="checkbox" checked disabled style="width:18px;height:18px;accent-color:var(--laranja)"></div>`; }).join('')}</div>
        <label class="campo">Recado para os fornecedores <small>(opcional)</small><textarea id="obs" placeholder="Ex.: entrega até sexta, de manhã"></textarea></label>`,
        pe: `<button class="btn" data-fecha>Voltar</button><button class="btn pri" id="env">${ic('enviar')}Enviar cotação</button>`,
        montar: j => j.querySelector('#env').onclick = () => { const co = criarCotacao(itens, j.querySelector('#obs').value); fecharModal(); toast(`Cotação ${co.id} enviada`); location.hash = '#/cotacao/' + co.id; } });
    });
  }

  function cotacoes(c) {
    c.innerHTML = D.cotacoes.length ? `<div class="card lista">${D.cotacoes.map(co => {
      const resp = Object.keys(co.respostas).length;
      const st = { aguardando: ['a', 'Aguardando respostas'], parcial: ['z', 'Respostas chegando'], respondida: ['v', 'Pronta para comparar'], fechada: ['', 'Pedidos gerados'] }[co.status];
      return `<a class="it" href="#/cotacao/${co.id}"><span class="bola ${st[0] || ''}">${ic('doc')}</span><div class="tx"><b>Cotação ${co.id} · ${co.itens.length} itens</b><span>${quando(co.t)} · ${resp} de ${co.fornecedores.length} fornecedores responderam</span></div><span class="tag ${st[0]}">${st[1]}</span>${ic('dir', 'seta')}</a>`;
    }).join('')}</div>` : `<div class="card">${vazio('doc', 'Nenhuma cotação ainda', 'Aprove a sugestão de compra e a cotação vai para os fornecedores na hora.', '<a class="btn pri" href="#/compras">Ver sugestão</a>')}</div>`;
  }

  function pedidos(c) {
    c.innerHTML = D.pedidos.length ? `<div class="card"><div class="tabela"><table class="tb">
      <thead><tr><th>Pedido</th><th>Fornecedor</th><th class="d">Itens</th><th class="d">Total</th><th class="some-cel">Entrega</th><th>Situação</th><th></th></tr></thead>
      <tbody>${D.pedidos.map(pe => { const f = forn(pe.fid);
        const txt = `Olá ${f.contato}! Pedido ${pe.id} do ${D.loja.nome}, conforme cotação ${pe.cot}:\n\n${pe.itens.map(i => `• ${i.qtd}x ${i.nome} — ${rs(i.preco)}`).join('\n')}\n\nTotal: ${rs(pe.total)} · Pagamento: ${pe.pagamento}\nEntrega em até ${pe.prazo} dia(s). Obrigado!`;
        return `<tr><td><b>${pe.id}</b><span class="sub">${data(pe.t)}</span></td><td>${esc(f.nome)}<span class="sub">${esc(pe.pagamento)}</span></td><td class="d num">${pe.itens.length}</td><td class="d num"><b>${rs(pe.total)}</b></td>
          <td class="some-cel dica">${pe.status === 'recebido' ? 'recebido ' + quando(pe.recebidoEm) : `até ${data(pe.t + pe.prazo * 864e5)}`}</td>
          <td><span class="tag ${pe.status === 'recebido' ? 'v' : 'z'}">${pe.status === 'recebido' ? 'Recebido' : 'A caminho'}</span></td>
          <td class="d"><div class="fila" style="justify-content:flex-end;flex-wrap:nowrap"><a class="btn p zap" target="_blank" rel="noopener" href="${zap(f.fone, txt)}" title="Mandar pedido no WhatsApp">${ic('zap')}</a>${pe.status !== 'recebido' ? `<button class="btn p" data-rec="${pe.id}">Receber</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div></div>
      <div class="aviso mt">${ic('caixa')}<div>Ao <b>receber</b>, a quantidade entra no estoque e o custo do produto é atualizado com o preço negociado (vai direto para a precificação).</div></div>`
      : `<div class="card">${vazio('caminhao', 'Nenhum pedido ainda', 'Os pedidos aparecem aqui quando você fecha uma cotação.')}</div>`;
    c.querySelectorAll('[data-rec]').forEach(b => b.onclick = async () => {
      if (await confirmar('Receber mercadoria', 'Confirmar que a mercadoria chegou conferida? A quantidade entra no estoque e o custo é atualizado.', 'Receber')) { receberPedido(b.dataset.rec); toast('Entrada no estoque feita'); }
    });
  }

  function fornecedores(c) {
    c.innerHTML = `<div class="grade g3">${D.fornecedores.map(f => `<div class="card integ">
      <div class="t"><span class="bola z">${ic('caminhao')}</span><div><b>${esc(f.nome)}</b><span class="dica">${esc(f.contato)} · +${f.fone.slice(0, 2)} ${f.fone.slice(2, 4)} ${f.fone.slice(4)}</span></div></div>
      <div class="fila" style="gap:6px">${f.cors.map(x => `<span class="tag">${CORREDORES.find(y => y.id === x).nome}</span>`).join('')}</div>
      <div class="fila dica"><span>${ic('relogio')} entrega em ${f.prazo} dia(s)</span><span>· pedido mínimo ${rs(f.minimo)}</span></div>
      <div class="fila"><span class="dica">${D.produtos.filter(p => p.forn.includes(f.id)).length} produtos</span><span class="esp"></span><a class="btn p zap" href="${zap(f.fone, 'Olá ' + f.contato + '!')}" target="_blank" rel="noopener">${ic('zap')}Conversar</a></div></div>`).join('')}</div>`;
  }

  desenhar();
  return ouvir(t => { if (t !== 'venda') desenhar(); });
}
