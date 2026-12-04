import { ic, esc, rs, toast, vazio } from '../ui.js';
import { D, ouvir, salvar, prod, faltasGondola, ritmoLoja, ritmoProduto, resolverAlerta, fmtSis, ehAdmin } from '../dados.js';

// Área de venda: produto que vinha vendendo e parou = provável falta na gôndola.
// A comparação é com o ritmo do caixa inteiro, para fila/caixa parado não virar alerta.
export function render(el, params, ctx) {
  let ultimo = 0;
  const desenhar = () => {
    ultimo = Date.now();
    const al = faltasGondola();
    const rl = ritmoLoja();
    const lento = rl.normal >= 3 && rl.queda >= .5;
    const perda = al.reduce((a, x) => a + (x.perda || 0), 0);
    el.innerHTML = `
      <div class="caixaRitmo card pad ${lento ? 'lento' : ''}">
        <span class="bola ${lento ? 'a' : 'v'}">${ic(lento ? 'pessoas' : 'carrinho')}</span>
        <div style="flex:1;min-width:0"><b>${lento ? 'Caixa vendendo bem abaixo do normal' : 'Caixa no ritmo normal'}</b>
          <div class="dica" style="font-size:13px">Agora <b class="num">${fmt(rl.agora)}</b> itens/min · normal da última hora <b class="num">${fmt(rl.normal)}</b>/min.
          ${lento ? 'Pode ser fila ou caixa parado. Isso <b>não</b> vira alerta de falta: a conta abaixo já desconta.' : ''}</div></div>
        <button class="demoFis" id="fila" style="margin:0;flex:none">${ic('olho')}${D.simFila ? 'Demonstração: tirar a fila' : 'Demonstração: simular fila'}</button>
      </div>

      <div class="grade g3 mt">
        <div class="card kpi"><span class="rot">${ic('alerta')}Prováveis faltas</span><span class="val num ${al.length ? 'l' : ''}">${al.length}</span><span class="obs">${al.filter(a => a.grav >= 3).length} com quase certeza</span></div>
        <div class="card kpi"><span class="rot">${ic('etiqueta')}Ofertas paradas</span><span class="val num">${al.filter(a => a.oferta).length}</span><span class="obs">de ${D.produtos.filter(p => p.oferta).length} em oferta</span></div>
        ${ehAdmin() ? `<div class="card kpi"><span class="rot">${ic('desce')}Venda que deixou de entrar</span><span class="val num">${rs(perda)}</span><span class="obs">estimada desde que pararam</span></div>`
          : `<div class="card kpi"><span class="rot">${ic('relogio')}Paradas há mais de 1 h</span><span class="val num">${al.filter(a => a.parado > 36e5).length}</span><span class="obs">conferir primeiro</span></div>`}
      </div>

      <div class="grade g21 mt" style="align-items:start">
        <div class="card">
          <div class="cab"><h2>Produtos que pararam de vender</h2><span class="esp"></span><span class="dica some-cel">atualiza sozinho</span></div>
          <div class="lista">${al.length ? al.map(a => { const p = prod(a.pid); const b = ritmoProduto(a.pid); const mx = Math.max(1, ...b);
            return `<div class="falta">
              <div class="fila" style="flex-wrap:nowrap;align-items:flex-start;gap:12px">
                <span class="bola ${a.grav >= 3 ? 'r' : 'a'}">${ic(a.temSis ? 'caixa' : 'alerta')}</span>
                <div style="flex:1;min-width:0">
                  <div class="fila" style="gap:6px"><b>${esc(p.nome)}</b>${a.oferta ? '<span class="tag l">oferta</span>' : ''}<span class="tag ${a.grav >= 3 ? 'r' : 'a'}">${a.grav >= 3 ? 'quase certeza' : 'provável'}</span></div>
                  <div class="dica" style="font-size:13.5px;margin-top:3px">${esc(a.titulo)}. Vendia <b>${esc(a.ritmo)}</b> e não vende há <b>${tempo(a.parado)}</b>. Com o movimento que o caixa teve nesse tempo, o normal seriam <b>~${Math.round(a.esperado)}</b> vendas.</div>
                  <div class="dica" style="font-size:13px;margin-top:3px">${a.temSis ? `Sistema mostra ${fmtSis(p, p.estSis)}: confira o depósito e reponha.` : 'O sistema também está zerado: precisa comprar.'} Chance de ser só acaso: <b>${pctAcaso(a.chance)}</b>.</div>
                  ${b.some(x => x) ? `<div class="spark" title="Vendas a cada 5 min, últimos 90 min">${b.map(x => `<i style="height:${x ? Math.max(8, x / mx * 100) : 3}%" class="${x ? '' : 'zero'}"></i>`).join('')}</div><div class="dica sparkL"><span>90 min atrás</span><span>agora</span></div>` : ''}
                </div>
              </div>
              <div class="fila acoes">
                <button class="btn p pri" data-ok="${a.id}">${ic('ok')}Já repus</button>
                <a class="btn p" href="#/contar/item/${a.pid}">${ic('scan')}Contar</a>
                <button class="btn p liso" data-nao="${a.id}">Não é falta</button>
              </div>
            </div>`; }).join('') : vazio('ok', 'Nenhuma falta percebida', 'Todo produto que vinha vendendo continua vendendo no ritmo esperado.')}</div>
        </div>
        <div class="col">
          <div class="card pad">
            <h2 style="font-size:16px">Como a Central percebe a falta</h2>
            <div class="col dica" style="gap:10px;margin-top:10px;font-size:13.5px">
              <p><b>1. Ritmo de cada produto.</b> Ex.: refrigerante em oferta vendendo 1 por minuto.</p>
              <p><b>2. Parou de repente.</b> Se ele some do caixa enquanto o resto da loja continua vendendo, quase sempre é gôndola vazia.</p>
              <p><b>3. Fila não engana.</b> A conta não é "minutos sem vender", é "quantos itens a loja passou no caixa desde a última venda dele". Se tem fila, a loja toda vende menos e o esperado cai junto.</p>
              <p><b>4. Só avisa com certeza.</b> O alerta aparece quando a chance de ser acaso fica abaixo de 1%. Produto que vende pouco precisa de mais tempo parado para avisar.</p>
              <p><b>5. "Já repus" ou "Não é falta"</b> zera o relógio daquele produto.</p>
            </div>
          </div>
        </div>
      </div>`;
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { resolverAlerta(b.dataset.ok); toast('Reposto. O relógio do produto recomeçou', 'ok'); desenhar(); });
    el.querySelectorAll('[data-nao]').forEach(b => b.onclick = () => { resolverAlerta(b.dataset.nao); toast('Marcado como não sendo falta', 'ok'); desenhar(); });
    el.querySelector('#fila').onclick = () => { D.simFila = !D.simFila; salvar(); toast(D.simFila ? 'Fila simulada: o caixa quase para. Veja que não aparece falta nova.' : 'Fila desfeita', 'pessoas'); desenhar(); };
  };
  ctx.topo('Área de venda', 'Falta na gôndola pelo ritmo do caixa');
  desenhar();
  const relogio = setInterval(desenhar, 15000);
  const sai = ouvir(t => { if (t !== 'venda' || Date.now() - ultimo > 5000) desenhar(); });
  return () => { clearInterval(relogio); sai(); };
}

const fmt = (x) => (Math.round(x * 10) / 10).toLocaleString('pt-BR');
const tempo = (ms) => { const m = Math.round(ms / 6e4); return m < 60 ? m + ' min' : m < 2880 ? (Math.round(m / 6) / 10).toLocaleString('pt-BR') + ' h' : Math.round(m / 1440) + ' dias'; };
const pctAcaso = (c) => c < .001 ? 'menos de 0,1%' : (Math.round(c * 1000) / 10).toLocaleString('pt-BR') + '%';
