import { ic, esc, rs, quando, vazio, toast, copiar, zap, confirmar } from '../ui.js';
import { D, ouvir, prod, forn, simularResposta, planoCotacao, totalEscolha, gerarPedidos, fmtQ, linkCotacao } from '../dados.js';

export function render(el, params, ctx) {
  const co = D.cotacoes.find(c => c.id === params[0]);
  if (!co) { el.innerHTML = `<div class="card">${vazio('doc', 'Cotação não encontrada', '', '<a class="btn" href="#/compras/cotacoes">Voltar</a>')}</div>`; return; }
  ctx.topo(`Cotação ${co.id}`, `${co.itens.length} itens · enviada ${quando(co.t)}`, `<a class="btn p liso" href="#/compras/cotacoes">${ic('esq')}Cotações</a>`);
  let plano = 'preco';
  let esc_ = Object.keys(co.escolha || {}).length ? { ...co.escolha } : null;

  const desenhar = () => {
    const c = D.cotacoes.find(x => x.id === co.id);
    const resp = Object.keys(c.respostas);
    if (resp.length && (!esc_ || plano !== 'manual')) esc_ = c.status === 'fechada' ? { ...c.escolha } : planoCotacao(c, plano);
    const planos = resp.length ? ['preco', 'unico', 'rapido'].map(k => ({ k, ...totalEscolha(c, planoCotacao(c, k)) })) : [];
    const atual = resp.length ? totalEscolha(c, esc_ || {}) : { tot: 0, por: {} };
    const pior = c.itens.reduce((a, i) => { const ps = resp.map(f => c.respostas[f].itens[i.pid]?.preco).filter(Boolean); return a + (ps.length ? Math.max(...ps) * i.qtd : 0); }, 0);
    const fechada = c.status === 'fechada';

    el.innerHTML = `
      <div class="card">
        <div class="cab"><h2>Fornecedores</h2><span class="esp"></span><span class="dica">${resp.length} de ${c.fornecedores.length} responderam</span></div>
        <div class="lista">${c.fornecedores.map(fid => { const f = forn(fid); const r = c.respostas[fid]; const link = linkCotacao(c.id, fid);
          const nIt = c.itens.filter(i => prod(i.pid).forn.includes(fid)).length;
          const msg = `Olá ${f.contato}! Aqui é do ${D.loja.nome}. Segue a cotação ${c.id} com ${nIt} itens. É só abrir o link e preencher preço, validade e prazo:\n${link}${c.obs ? '\n\nObs.: ' + c.obs : ''}`;
          return `<div class="it"><span class="bola ${r ? '' : 'a'}">${ic(r ? 'ok' : 'relogio')}</span>
            <div class="tx"><b>${esc(f.nome)}</b><span>${r ? `respondeu ${quando(r.t)} · ${Object.keys(r.itens).length}/${nIt} itens · entrega ${r.prazo}d · ${esc(r.pagamento)}${r.frete ? ' · frete ' + rs(r.frete) : ' · frete grátis'}` : `${nIt} itens · aguardando`}</span></div>
            ${!r && !fechada ? `<div class="fila" style="flex-wrap:nowrap;gap:6px">
              <a class="btn p zap some-cel" target="_blank" rel="noopener" href="${zap(f.fone, msg)}" title="Reenviar no WhatsApp">${ic('zap')}</a>
              <button class="btn p some-cel" data-cp="${esc(link)}" title="Copiar link">${ic('link')}</button>
              <a class="btn p" href="${esc(link)}" target="_blank" rel="noopener" title="Abrir a página que o fornecedor vê">${ic('olho')}<span class="some-cel">Ver como fornecedor</span></a>
              <button class="btn p ouro" data-sim="${fid}" title="Só na demonstração">${ic('raio')}Demo: responder</button></div>` : ''}</div>`; }).join('')}</div>
        ${resp.length < c.fornecedores.length && !fechada ? `<div class="corpo" style="border-top:1px solid var(--linha)"><button class="btn p" id="simTodos">${ic('raio')}Demo: todos respondem</button></div>` : ''}
      </div>

      ${resp.length ? `
      <h2 class="sec">${ic('ia')} Melhor combinação</h2>
      <div class="grade g3">${planos.map(p => `<button class="card plano ${plano === p.k ? 'ativo' : ''}" data-plano="${p.k}" ${fechada ? 'disabled' : ''}>
        <b>${{ preco: 'Menor preço', unico: 'Um fornecedor só', rapido: 'Entrega mais rápida' }[p.k]}</b>
        <div class="v num">${rs(p.tot)}</div>
        <div class="dica">${{ preco: 'cada item com quem cobra menos', unico: 'menos frete e menos notas', rapido: 'quem entrega antes' }[p.k]} · ${Object.keys(p.por).length} fornecedor${Object.keys(p.por).length > 1 ? 'es' : ''}</div></button>`).join('')}</div>

      <div class="card mt">
        <div class="cab"><h2>Comparar item a item</h2><span class="esp"></span>
          <label class="dica fila" style="gap:6px">Validade mínima <select id="valMin" style="width:auto;padding:6px 8px" ${fechada ? 'disabled' : ''}>${[15, 30, 60, 90].map(d => `<option ${c.validadeMin === d ? 'selected' : ''} value="${d}">${d} dias</option>`).join('')}</select></label></div>
        <div class="tabela"><table class="tb cot">
          <thead><tr><th>Item</th>${resp.map(fid => `<th class="f">${esc(forn(fid).nome.split(' ').slice(0, 2).join(' '))}<small>${c.respostas[fid].prazo}d · ${esc(c.respostas[fid].pagamento)}</small></th>`).join('')}</tr></thead>
          <tbody>${c.itens.map(i => { const p = prod(i.pid);
            const ofs = resp.map(fid => ({ fid, o: c.respostas[fid].itens[i.pid] })).filter(x => x.o);
            const menor = Math.min(...ofs.map(x => x.o.preco));
            return `<tr><td><b>${esc(p.nome)}</b><span class="sub">${fmtQ(i.qtd, p.un)} · último custo ${rs(p.custo)}</span></td>${resp.map(fid => { const o = c.respostas[fid].itens[i.pid];
              if (!o) return `<td class="d dica">—</td>`;
              const curta = o.validade < (p.lotes.length ? 3 : c.validadeMin);
              return `<td class="of ${esc_?.[i.pid] === fid ? 'esc' : ''}" data-it="${i.pid}" data-f="${fid}" title="Escolher este">
                ${o.preco === menor && ofs.length > 1 ? `<span class="melhor">${ic('estrela')}</span>` : ''}<b class="num">${rs(o.preco)}</b>
                <span class="sub">val. ${o.validade} dias${o.disp < i.qtd ? ` · só ${fmtQ(o.disp, p.un)}` : ''}</span>${curta ? '<span class="al">validade curta</span>' : ''}</td>`; }).join('')}</tr>`; }).join('')}</tbody>
        </table></div>
      </div>

      <div class="card pad mt fila rodape">
        <div><div class="dica">${Object.keys(atual.por).length} pedido(s) · ${Object.keys(esc_ || {}).length}/${c.itens.length} itens</div>
          <div style="font-size:22px;font-weight:800;letter-spacing:-.5px" class="num">${rs(atual.tot)}</div>
          ${pior > atual.tot ? `<div class="pos" style="font-size:13px">economia de ${rs(pior - atual.tot)} contra a pior oferta</div>` : ''}</div>
        <span class="esp"></span>
        ${fechada ? `<a class="btn g" href="#/compras/pedidos">${ic('caminhao')}Ver pedidos</a>` : `<button class="btn pri g" id="gerar">${ic('ok')}Aprovar e gerar pedidos</button>`}
      </div>` : `<div class="card mt">${vazio('relogio', 'Esperando os fornecedores', 'Assim que a primeira resposta chegar, a comparação aparece aqui com a melhor combinação de preço, validade e prazo.')}</div>`}`;

    el.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copiar(b.dataset.cp));
    el.querySelectorAll('[data-sim]').forEach(b => b.onclick = () => { simularResposta(c.id, b.dataset.sim); toast('Resposta recebida'); });
    const st = el.querySelector('#simTodos'); st && (st.onclick = () => { c.fornecedores.filter(f => !c.respostas[f]).forEach(f => simularResposta(c.id, f)); toast('Todos responderam'); });
    el.querySelectorAll('[data-plano]').forEach(b => b.onclick = () => { plano = b.dataset.plano; esc_ = null; desenhar(); });
    el.querySelectorAll('td.of').forEach(td => td.onclick = () => { if (fechada) return; plano = 'manual'; esc_ = { ...esc_, [td.dataset.it]: td.dataset.f }; desenhar(); });
    const vm = el.querySelector('#valMin'); vm && (vm.onchange = () => { c.validadeMin = +vm.value; esc_ = null; if (plano === 'manual') plano = 'preco'; desenhar(); });
    const g = el.querySelector('#gerar'); g && (g.onclick = async () => {
      const { por } = totalEscolha(c, esc_);
      const abaixo = Object.entries(por).filter(([fid, v]) => v < forn(fid).minimo).map(([fid]) => forn(fid).nome);
      const txt = `Serão gerados ${Object.keys(por).length} pedido(s) no total de ${rs(atual.tot)}.` + (abaixo.length ? `<br><br><b style="color:var(--ambar)">Atenção:</b> abaixo do pedido mínimo em ${abaixo.map(esc).join(', ')}.` : '');
      if (!await confirmar('Gerar pedidos', txt, 'Gerar pedidos')) return;
      const novos = gerarPedidos(c, esc_);
      toast(`${novos.length} pedido(s) gerado(s)`);
      location.hash = '#/compras/pedidos';
    });
  };
  desenhar();
  return ouvir(t => { if (t === 'cotacao' || t === 'externo') desenhar(); });
}
