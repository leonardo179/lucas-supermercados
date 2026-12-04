import { ic, esc, rs, rsK, n, hora, anel, grafBarras, quando } from '../ui.js';
import { D, ouvir, resumoEstoque, sugestao, alertasArea, horariosCalmos, confiavel, contagensHoje, ehAdmin, fmtQ, prod } from '../dados.js';

export function render(el) {
  const desenhar = () => {
    const r = resumoEstoque();
    const sugs = D.produtos.map(p => ({ p, s: sugestao(p) })).filter(x => x.s.confiavel && x.s.qtd > 0);
    const valorSug = sugs.reduce((a, x) => a + x.s.valor, 0);
    const alertas = alertasArea();
    const zapNovos = D.zap.pedidos.filter(p => p.status === 'novo').length;
    const calmos = horariosCalmos();
    const pc = r.pctConfiavel;
    const hoje = contagensHoje();
    const andamento = D.produtos.filter(p => p.contando?.inicio);
    const h = new Date().getHours();
    const adm = ehAdmin();

    el.innerHTML = `
    <div class="heroi">
      ${anel(pc, { rot: 'estoque confiável' })}
      <div style="flex:1;min-width:0">
        <h2>${pc < 80 ? 'Vamos acertar o estoque sem fechar a loja' : 'Estoque em dia. Hora de comprar certo.'}</h2>
        <p>${pc < 80
          ? `Conte qualquer produto, a qualquer hora e na ordem que quiser: área de venda e depósito somados. O relógio da contagem desconta o que passar no caixa enquanto você conta.`
          : `${r.itensConfiaveis} de ${r.total} produtos foram contados nos últimos 30 dias. A sugestão de compra já usa esses números.`}</p>
        <div class="fila" style="margin-top:16px">
          ${pc < 80 || !adm ? `<a class="btn pri g" href="#/contar">${ic('scan')}Começar a contar</a>` : `<a class="btn pri g" href="#/compras">${ic('carrinho')}Ver sugestão de compra</a>`}
          <a class="btn g" style="background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25);color:#fff" href="#/estoque/como">Como funciona</a>
        </div>
      </div>
    </div>

    <div class="grade g4">
      ${adm ? `<a class="card kpi" href="#/"><span class="rot">${ic('sobe')}Vendas hoje</span><span class="val num">${rsK(D.vendasDia)}</span><span class="obs">${n(D.cupons)} cupons · ticket ${rs(D.vendasDia / Math.max(1, D.cupons))}</span></a>`
        : `<a class="card kpi" href="#/contar"><span class="rot">${ic('scan')}Contados hoje</span><span class="val num">${hoje.length}</span><span class="obs">${andamento.length ? andamento.length + ' em andamento' : 'qualquer produto, qualquer hora'}</span></a>`}
      <a class="card kpi" href="#/estoque"><span class="rot">${ic('alerta')}Itens suspeitos</span><span class="val num l">${r.negativos + r.rupturas}</span><span class="obs">${r.negativos} negativos · ${r.rupturas} sem vender</span></a>
      ${adm ? `<a class="card kpi" href="#/compras"><span class="rot">${ic('carrinho')}Compra sugerida</span><span class="val num">${rsK(valorSug)}</span><span class="obs">${sugs.length} itens com estoque confiável</span></a>`
        : `<a class="card kpi" href="#/area"><span class="rot">${ic('caixa')}Prováveis faltas</span><span class="val num l">${alertas.filter(a => a.tipo === 'falta').length}</span><span class="obs">gôndolas para conferir</span></a>`}
      <a class="card kpi" href="#/whatsapp"><span class="rot">${ic('zap')}Pedidos no WhatsApp</span><span class="val num">${D.zap.pedidos.length}</span><span class="obs">${zapNovos ? `<b style="color:var(--laranja2)">${zapNovos} novo${zapNovos > 1 ? 's' : ''}</b> · ` : ''}${D.zap.conversasHoje} conversas hoje</span></a>
    </div>

    <div class="grade g21 mt">
      <div class="col">
        <div class="card">
          <div class="cab"><h2>Contagem de hoje</h2><span class="esp"></span><a class="btn p pri" href="#/contar">${ic('scan')}Contar agora</a></div>
          ${hoje.length || andamento.length ? `<div class="lista">
            ${andamento.map(p => `<a class="it" href="#/contar/item/${p.id}"><span class="bola l">${ic('relogio')}</span><div class="tx"><b>${esc(p.nome)}</b><span>em andamento desde ${hora(p.contando.inicio)}</span></div>${ic('dir', 'seta')}</a>`).join('')}
            ${hoje.slice(0, 4).map(c => `<a class="it" href="#/contar"><span class="bola ${c.grande ? 'a' : ''}">${ic('ok')}</span><div class="tx"><b>${esc(c.nome)}</b><span>${hora(c.t)} · ${esc(c.quem)}${c.vendidos ? ' · descontou o que vendeu durante' : ''}</span></div></a>`).join('')}
          </div>` : `<p class="dica" style="padding:16px 20px">Nada contado hoje. Dá para contar qualquer produto, a qualquer hora, sem fechar a loja.</p>`}
        </div>
        ${adm ? `<div class="card">
          <div class="cab"><h2>Vendas por hora</h2><span class="esp"></span><span class="dica">hoje · laranja = agora</span></div>
          <div class="corpo">${grafBarras(D.vendasHora.slice(7, 21), { rotulos: Array.from({ length: 14 }, (_, i) => (i + 7) + 'h'), destaque: h - 7, fmt: rs })}</div>
        </div>` : ''}
      </div>
      <div class="col">
        <div class="card">
          <div class="cab"><h2>Precisa de atenção</h2><span class="esp"></span><a href="#/area" class="dica">ver tudo</a></div>
          <div class="lista">${alertas.slice(0, 4).map(a => `
            <a class="it" href="#/area"><span class="bola ${a.grav >= 3 ? 'r' : 'a'}">${ic(a.tipo === 'validade' ? 'calend' : a.tipo === 'fila' ? 'pessoas' : a.tipo === 'camera' ? 'camera' : 'alerta')}</span>
            <div class="tx"><b>${esc(a.titulo)}</b><span>${esc(a.texto.slice(0, 70))}${a.texto.length > 70 ? '…' : ''}</span></div></a>`).join('')}</div>
        </div>
        <div class="card">
          <div class="cab"><h2>Caixa ao vivo</h2><span class="esp"></span><span class="tag v"><span class="pulso" style="width:7px;height:7px;border-radius:50%;background:currentColor"></span>agora</span></div>
          <div id="feed">${feed()}</div>
        </div>
      </div>
    </div>`;
  };
  const feed = () => D.feed.length ? D.feed.slice(0, 7).map(v => `<div class="vendaIt"><span class="h">${hora(v.t)}</span><span>${esc(v.nome)}</span><span class="q num">${ehAdmin() ? rs(v.valor) : fmtQ(v.qtd, v.un)}</span></div>`).join('')
    : `<p class="dica" style="padding:16px 20px">As vendas dos caixas aparecem aqui assim que passam.</p>`;

  desenhar();
  let conta = 0;
  const sai = ouvir((tipo) => {
    if (tipo === 'venda') {
      const f = el.querySelector('#feed'); if (f) f.innerHTML = feed();
      if (++conta % 6 === 0) desenhar();
    } else desenhar();
  });
  return sai;
}
