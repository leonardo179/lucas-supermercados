import { ic, esc, rs, n, quando, barra, vazio, baixarArquivo, normal } from '../ui.js';
import { D, CORREDORES, ouvir, prioridade, suspeitas, confiavel, resumoEstoque, horariosCalmos, FLUXO, fmtQ, fmtSis, prod } from '../dados.js';

export function render(el, params) {
  let aba = params[0] || 'prioridades';
  let filtro = '';
  let limite = 20;
  const desenhar = () => {
    const r = resumoEstoque();
    const pend = D.produtos.filter(p => p.pend);
    el.innerHTML = `
      <div class="fila" style="margin-bottom:4px"><span class="dica">Conte qualquer produto, em qualquer ordem. As sugestões abaixo são só ajuda.</span><span class="esp"></span><a class="btn pri" href="#/contar">${ic('scan')}Contar agora</a></div>
      <div class="abas">
        ${[['prioridades', 'Sugestões'], ['corredores', 'Corredores'], ['ajustes', 'Ajustes feitos', D.ajustes.length], ['como', 'Como funciona']].map(([k, t, c]) =>
          `<a href="#/estoque/${k}" class="${aba === k ? 'ativo' : ''}">${t}${c ? `<span class="cont" style="background:#8A94A3">${c}</span>` : ''}</a>`).join('')}
      </div>
      ${pend.length && aba !== 'como' ? `<div class="aviso a" style="margin-bottom:16px">${ic('girar')}<div style="flex:1"><b>${pend.length} ${pend.length > 1 ? 'itens precisam' : 'item precisa'} de 2ª contagem.</b> A diferença foi grande demais para ajustar de primeira. O ideal é outra pessoa contar, em outro momento.</div><a class="btn p" href="#/contar/recontar">Recontar agora</a></div>` : ''}
      <div id="corpoAba"></div>`;
    const c = el.querySelector('#corpoAba');
    if (aba === 'prioridades') prioridades(c, r);
    else if (aba === 'corredores') corredores(c);
    else if (aba === 'ajustes') ajustes(c, r);
    else como(c);
  };

  function prioridades(c, r) {
    const calmos = horariosCalmos();
    const porCor = CORREDORES.map(co => ({ co, pts: D.produtos.filter(p => p.cor === co.id).reduce((a, p) => a + prioridade(p), 0) })).sort((a, b) => b.pts - a.pts);
    const lista = D.produtos.filter(p => !confiavel(p)).filter(p => !filtro || normal(p.nome).includes(normal(filtro)) || p.ean.includes(filtro))
      .sort((a, b) => prioridade(b) - prioridade(a));
    const resto = lista.length - limite;
    lista.length = Math.min(lista.length, limite);
    c.innerHTML = `
      <div class="grade g3">
        <div class="card kpi"><span class="rot">${ic('escudo')}Estoque confiável</span><span class="val num">${Math.round(r.pctConfiavel)}%</span>${barra(r.pctConfiavel, r.pctConfiavel < 50 ? 'a' : '')}<span class="obs">${r.itensConfiaveis} de ${r.total} itens, pesado pelo giro</span></div>
        <div class="card kpi"><span class="rot">${ic('alerta')}Estoque negativo</span><span class="val num l">${r.negativos}</span><span class="obs">venda sem entrada lançada ou cadastro trocado</span></div>
        <div class="card kpi"><span class="rot">${ic('relogio')}Parados sem motivo</span><span class="val num l">${r.rupturas}</span><span class="obs">sistema diz que tem, mas não vende</span></div>
      </div>
      <div class="card mt">
        <div class="cab"><h2>${ic('ia')} Dicas da IA</h2><span class="esp"></span><span class="dica some-cel">pelo fluxo do caixa</span></div>
        <div class="corpo grade g2">
          <div>
            <div class="dica" style="margin-bottom:8px">Horários mais calmos para contar</div>
            <div class="fila">${calmos.map(h => `<span class="tag z">${ic('relogio')}${h}h às ${h + 1}h</span>`).join('')}</div>
            <div style="display:flex;gap:3px;align-items:flex-end;height:46px;margin-top:14px" title="Movimento por hora">${FLUXO.slice(7, 21).map((f, i) =>
              `<span style="flex:1;border-radius:3px 3px 0 0;height:${Math.max(4, f / 92 * 46)}px;background:${calmos.includes(i + 7) ? '#0B8F6A' : '#CBD3DD'}" title="${i + 7}h"></span>`).join('')}</div>
            <div class="fila dica" style="justify-content:space-between;font-size:11px;margin-top:3px"><span>7h</span><span>14h</span><span>20h</span></div>
          </div>
          <div>
            <div class="dica" style="margin-bottom:8px">Corredores com mais sinais de erro</div>
            <div class="col" style="gap:8px">${porCor.slice(0, 2).map(({ co }) => {
              const itens = D.produtos.filter(p => p.cor === co.id);
              return `<a class="card corr" href="#/contar/${co.id}" style="box-shadow:none"><div class="t"><span class="cod" style="background:${co.cor}">C${co.id}</span><b>${co.nome}</b><span class="esp" style="flex:1"></span>${ic('dir', 'seta')}</div>
                <span class="dica">${itens.length} itens · ${itens.filter(p => suspeitas(p).some(s => s.peso >= 35)).length} com sinal forte de erro · ~${Math.ceil(itens.length * 0.6)} min</span></a>`;
            }).join('')}</div>
          </div>
        </div>
      </div>
      <div class="card mt">
        <div class="cab"><h2>Produtos com sinal de erro</h2><span class="esp"></span>
          <label class="busca">${ic('lupa')}<input type="search" id="fBusca" placeholder="Buscar produto ou código" value="${esc(filtro)}"></label></div>
        <div class="tabela"><table class="tb">
          <thead><tr><th>Produto</th><th class="some-cel">Por que contar</th><th class="d">No sistema</th><th class="some-cel">Contado</th><th></th></tr></thead>
          <tbody>${lista.map(p => {
            const s = suspeitas(p);
            return `<tr><td><b>${esc(p.nome)}</b><span class="sub">C${p.cor} · ${p.ean}</span></td>
              <td class="some-cel"><div class="fila" style="gap:5px">${s.slice(0, 2).map(x => `<span class="tag ${x.cls}">${esc(x.t)}</span>`).join('') || '<span class="dica">vencido (30+ dias)</span>'}</div></td>
              <td class="d num ${p.estSis < 0 ? 'neg' : ''}">${fmtSis(p, p.estSis)}</td>
              <td class="some-cel dica">${quando(p.contadoEm)}</td>
              <td class="d"><a class="btn p" href="#/contar/item/${p.id}">${ic('scan')}Contar</a></td></tr>`;
          }).join('') || `<tr><td colspan="5">${vazio('ok', 'Nada para contar', 'Todos os itens foram contados nos últimos 30 dias.')}</td></tr>`}</tbody>
        </table></div>
        ${resto > 0 ? `<div class="corpo" style="border-top:1px solid var(--linha);text-align:center"><button class="btn p" id="mais">Ver mais ${resto} itens</button></div>` : ''}
      </div>`;
    const mais = c.querySelector('#mais'); mais && (mais.onclick = () => { limite += 40; prioridades(c, r); });
    const b = c.querySelector('#fBusca');
    b.oninput = () => { filtro = b.value; const pos = b.selectionStart; prioridades(c, r); const nb = c.querySelector('#fBusca'); nb.focus(); nb.setSelectionRange(pos, pos); };
  }

  function corredores(c) {
    c.innerHTML = `<div class="grade g4">${CORREDORES.map(co => {
      const itens = D.produtos.filter(p => p.cor === co.id);
      const ok = itens.filter(confiavel).length;
      const pc = ok / itens.length * 100;
      const pend = itens.filter(p => p.pend).length;
      const ult = Math.max(0, ...itens.map(p => p.contadoEm || 0));
      return `<a class="card corr" href="#/contar/${co.id}">
        <div class="t"><span class="cod" style="background:${co.cor}">C${co.id}</span><b>${co.nome}</b></div>
        ${barra(pc, pc < 40 ? 'r' : pc < 80 ? 'a' : '')}
        <div class="fila" style="font-size:13px"><span><b>${ok}</b>/${itens.length} contados</span><span class="esp"></span>${pend ? `<span class="tag a">${pend} recontar</span>` : ''}</div>
        <span class="dica">${ult ? 'Última contagem ' + quando(ult) : 'Ainda não contado'}</span>
        <span class="btn ${pc >= 100 ? '' : 'pri'} p" style="align-self:flex-start">${ic('scan')}${pc >= 100 ? 'Contar de novo' : 'Contar corredor'}</span></a>`;
    }).join('')}</div>
    <div class="aviso mt">${ic('ia')}<div>Dica: não precisa contar a loja inteira de uma vez. Contando <b>2 corredores por dia</b>, em 4 dias a loja toda fica confiável. Depois disso, o sistema manda recontar só o que der sinal de erro (contagem cíclica).</div></div>`;
  }

  function ajustes(c, r) {
    const pos = D.ajustes.filter(a => a.valor > 0).reduce((s, a) => s + a.valor, 0);
    const neg = D.ajustes.filter(a => a.valor < 0).reduce((s, a) => s + a.valor, 0);
    c.innerHTML = `
      <div class="grade g3">
        <div class="card kpi"><span class="rot">${ic('doc')}Ajustes</span><span class="val num">${D.ajustes.length}</span><span class="obs">${D.contagens.length} contagens registradas</span></div>
        <div class="card kpi"><span class="rot">${ic('sobe')}Encontrado a mais</span><span class="val num pos">${rs(pos)}</span><span class="obs">a preço de custo</span></div>
        <div class="card kpi"><span class="rot">${ic('desce')}Faltando</span><span class="val num neg">${rs(neg)}</span><span class="obs">perda ou erro de lançamento</span></div>
      </div>
      <div class="card mt">
        <div class="cab"><h2>Histórico</h2><span class="esp"></span>
          ${D.ajustes.length ? `<button class="btn p" id="csv">${ic('baixar')}Exportar planilha</button>` : ''}</div>
        ${D.ajustes.length ? `<div class="tabela"><table class="tb"><thead><tr><th>Produto</th><th class="d">Sistema</th><th class="d">Contado</th><th class="d">Diferença</th><th class="d some-cel">Valor</th><th class="some-cel">Motivo</th><th class="some-cel">Quando</th></tr></thead><tbody>
          ${D.ajustes.slice(0, 80).map(a => { const p = prod(a.pid); return `<tr><td><b>${esc(a.nome)}</b><span class="sub">${esc(a.quem)}${a.enviado ? ' · enviado à Gestora' : ''}</span></td>
            <td class="d num">${fmtSis(p, a.antes)}</td><td class="d num">${fmtSis(p, a.depois)}</td>
            <td class="d num ${a.diff > 0 ? 'pos' : 'neg'}">${a.diff > 0 ? '+' : ''}${fmtSis(p, a.diff)}</td>
            <td class="d num some-cel ${a.valor > 0 ? 'pos' : 'neg'}">${rs(a.valor)}</td><td class="some-cel dica">${esc(a.motivo)}</td><td class="some-cel dica">${quando(a.t)}</td></tr>`; }).join('')}
          </tbody></table></div>` : vazio('scan', 'Nenhum ajuste ainda', 'Quando a contagem encontrar diferença, ela aparece aqui com valor, motivo e quem contou.', `<a class="btn pri" href="#/estoque/prioridades">Começar a contar</a>`)}
      </div>`;
    const b = c.querySelector('#csv');
    b && (b.onclick = () => baixarArquivo('ajustes-estoque.csv', 'codigo;produto;unidade_sistema;sistema;contado;diferenca;valor_custo;motivo;quem;data\n' +
      D.ajustes.map(a => { const p = prod(a.pid); const k = p.unSis === 'CX' ? p.cx : 1; const f = (q) => String(Math.round(q / k * 1000) / 1000).replace('.', ',');
        return [p.ean, a.nome, p.unSis === 'CX' ? 'CX' : p.un, f(a.antes), f(a.depois), f(a.diff), a.valor.toFixed(2).replace('.', ','), a.motivo, a.quem, new Date(a.t).toLocaleString('pt-BR')].join(';'); }).join('\n')));
  }

  function como(c) {
    c.innerHTML = `
      <div class="card pad">
        <h2 style="font-size:20px;letter-spacing:-.3px">Como acertar o estoque sem fechar o mercado</h2>
        <p class="dica" style="font-size:15px;margin-top:6px;max-width:760px">O problema de contar com a loja aberta é que o produto continua saindo pelo caixa enquanto alguém conta. A Central liga um relógio quando a contagem começa e desconta tudo o que passou no caixa até você finalizar.</p>
        <div class="comoFunc mt2">
          <div>${ic('lupa')}<b>1. Qualquer produto, qualquer ordem</b>Busque pelo nome ou leia o código de barras. Não tem roteiro: conte o que estiver na sua frente.</div>
          <div>${ic('caixa')}<b>2. Área de venda + depósito</b>Cada local tem seu campo, em caixas e unidades soltas. A Central soma tudo e converte para a unidade que está no sistema.</div>
          <div>${ic('relogio')}<b>3. Relógio da contagem</b>Liga quando você começa. Se 5 leites passarem no caixa enquanto você conta o depósito, os 5 são descontados da soma.</div>
          <div>${ic('raio')}<b>4. Sistema e loja passam a bater</b>Ao finalizar, o estoque do sistema vira o que foi contado menos o que vendeu no meio. Dali em diante, cada venda baixa normalmente.</div>
          <div>${ic('doc')}<b>5. Histórico para não se perder</b>Tudo o que foi contado no dia fica listado: onde, quanto, quem e a que horas. Contagem pela metade fica salva em "Em andamento".</div>
          <div>${ic('scan')}<b>6. Contagem cega</b>Quem conta não vê o número do sistema, então não tem como "puxar" para o valor esperado. Diferença grande ganha a marca "conferir".</div>
        </div>
        <div class="fila mt2"><a class="btn pri g" href="#/contar">${ic('scan')}Contar agora</a></div>
      </div>`;
  }

  desenhar();
  return ouvir(t => { if (t !== 'venda') desenhar(); });
}
