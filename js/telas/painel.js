import { ic, esc, rs, rsK, n, hora, anel, grafBarras, quando } from '../ui.js';
import { D, ouvir, resumoEstoque, sugestao, alertasArea, horariosCalmos, confiavel } from '../dados.js';

export function render(el) {
  const desenhar = () => {
    const r = resumoEstoque();
    const sugs = D.produtos.map(p => ({ p, s: sugestao(p) })).filter(x => x.s.confiavel && x.s.qtd > 0);
    const valorSug = sugs.reduce((a, x) => a + x.s.valor, 0);
    const alertas = alertasArea();
    const zapNovos = D.zap.pedidos.filter(p => p.status === 'novo').length;
    const calmos = horariosCalmos();
    const pc = r.pctConfiavel;
    const passo = pc < 80 ? 1 : (D.cotacoes.length ? 3 : 2);
    const h = new Date().getHours();

    el.innerHTML = `
    <div class="heroi">
      ${anel(pc, { rot: 'estoque confiável' })}
      <div style="flex:1;min-width:0">
        <h2>${pc < 80 ? 'Vamos acertar o estoque sem fechar a loja' : 'Estoque em dia. Hora de comprar certo.'}</h2>
        <p>${pc < 80
          ? `Conte <b>um corredor por vez</b> nos horários mais calmos (${calmos.map(x => x + 'h').join(', ')}). Cada contagem é comparada com o caixa no segundo exato em que foi feita. As vendas continuam normalmente.`
          : `${r.itensConfiaveis} de ${r.total} produtos foram contados nos últimos 30 dias. A sugestão de compra já usa esses números.`}</p>
        <div class="fila" style="margin-top:16px">
          ${pc < 80 ? `<a class="btn pri g" href="#/estoque">${ic('scan')}Começar a contar</a>` : `<a class="btn pri g" href="#/compras">${ic('carrinho')}Ver sugestão de compra</a>`}
          <a class="btn g" style="background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.25);color:#fff" href="#/estoque/como">Como funciona</a>
        </div>
      </div>
    </div>

    <div class="grade g4">
      <a class="card kpi" href="#/"><span class="rot">${ic('sobe')}Vendas hoje</span><span class="val num">${rsK(D.vendasDia)}</span><span class="obs">${n(D.cupons)} cupons · ticket ${rs(D.vendasDia / Math.max(1, D.cupons))}</span></a>
      <a class="card kpi" href="#/estoque"><span class="rot">${ic('alerta')}Itens suspeitos</span><span class="val num l">${r.negativos + r.rupturas}</span><span class="obs">${r.negativos} negativos · ${r.rupturas} sem vender</span></a>
      <a class="card kpi" href="#/compras"><span class="rot">${ic('carrinho')}Compra sugerida</span><span class="val num">${rsK(valorSug)}</span><span class="obs">${sugs.length} itens com estoque confiável</span></a>
      <a class="card kpi" href="#/whatsapp"><span class="rot">${ic('zap')}Pedidos no WhatsApp</span><span class="val num">${D.zap.pedidos.length}</span><span class="obs">${zapNovos ? `<b style="color:var(--laranja2)">${zapNovos} novo${zapNovos > 1 ? 's' : ''}</b> · ` : ''}${D.zap.conversasHoje} conversas hoje</span></a>
    </div>

    <div class="grade g21 mt">
      <div class="col">
        <div class="card">
          <div class="cab"><h2>Os 3 passos</h2><span class="esp"></span><span class="tag ${passo === 1 ? 'l' : 'v'}">Passo ${passo} de 3</span></div>
          <div class="lista passos">
            <a class="it ${pc >= 80 ? 'ok' : 'vez'}" href="#/estoque"><span class="n">${pc >= 80 ? '✓' : 1}</span><div class="tx"><b>Acertar o estoque</b><span>Contagem por corredor com a loja aberta. Meta: 80% do giro confiável (hoje ${Math.round(pc)}%).</span></div>${ic('dir', 'seta')}</a>
            <a class="it ${passo > 2 ? 'ok' : passo === 2 ? 'vez' : ''}" href="#/compras"><span class="n">${passo > 2 ? '✓' : 2}</span><div class="tx"><b>Comprar pelo giro</b><span>A sugestão cruza estoque com a média de venda semanal e manda a cotação aos fornecedores.</span></div>${ic('dir', 'seta')}</a>
            <a class="it ${passo === 3 ? 'vez' : ''}" href="#/precos"><span class="n">3</span><div class="tx"><b>Acertar preços em massa</b><span>Margem por setor, arredondamento e envio direto para o sistema de gestão.</span></div>${ic('dir', 'seta')}</a>
          </div>
        </div>
        <div class="card">
          <div class="cab"><h2>Vendas por hora</h2><span class="esp"></span><span class="dica">hoje · laranja = agora</span></div>
          <div class="corpo">${grafBarras(D.vendasHora.slice(7, 21), { rotulos: Array.from({ length: 14 }, (_, i) => (i + 7) + 'h'), destaque: h - 7, fmt: rs })}</div>
        </div>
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
  const feed = () => D.feed.length ? D.feed.slice(0, 7).map(v => `<div class="vendaIt"><span class="h">${hora(v.t)}</span><span>${esc(v.nome)}</span><span class="q num">${rs(v.valor)}</span></div>`).join('')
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
