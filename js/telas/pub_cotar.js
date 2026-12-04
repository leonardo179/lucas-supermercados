import { ic, esc, rs, toast } from '../ui.js';
import { D, prod, forn, responderCotacao, fmtQ } from '../dados.js';

export function render(el, [cid, fid]) {
  const c = D.cotacoes.find(x => x.id === cid), f = forn(fid);
  const topo = (t, s) => `<div class="pubTopo"><div class="in"><div class="mk"><img src="img/icone-192.png" alt="">${esc(D.loja.nome)}</div><h1>${t}</h1><p>${s}</p></div></div>`;
  if (!c || !f) { el.innerHTML = topo('Cotação não encontrada', 'O link pode ter expirado. Fale com o comprador.'); return; }
  const itens = c.itens.filter(i => prod(i.pid).forn.includes(fid));
  const ja = c.respostas[fid];

  const obrigado = () => {
    el.innerHTML = topo('Cotação enviada. Obrigado!', `${esc(f.nome)} · cotação ${c.id}`) + `<div class="pubCorpo"><div class="card pad" style="text-align:center">
      <div class="bola" style="margin:0 auto 10px;width:56px;height:56px;border-radius:18px">${ic('ok')}</div>
      <h2 style="font-size:19px">Recebemos seus preços</h2><p class="dica" style="margin-top:6px">O comprador compara as ofertas e, se aprovar, o pedido chega pelo WhatsApp de ${esc(f.contato)}.</p>
      <button class="btn mt" id="editar">${ic('lapis')}Corrigir resposta</button>
      <p class="dica mt" style="font-size:12.5px">Demonstração: <a href="#/cotacao/${c.id}">voltar para a Central e ver a comparação</a></p></div></div>`;
    el.querySelector('#editar').onclick = form;
  };

  const form = () => {
    const r = c.respostas[fid] || { itens: {} };
    el.innerHTML = topo(`Cotação ${c.id}`, `Para ${esc(f.nome)} · ${itens.length} itens · responda em 2 minutos`) + `<div class="pubCorpo">
      <div class="card pad">
        ${c.obs ? `<div class="aviso" style="margin-bottom:6px">${ic('doc')}<div><b>Recado do comprador:</b> ${esc(c.obs)}</div></div>` : ''}
        ${itens.map(i => { const p = prod(i.pid); const o = r.itens[i.pid] || {};
          return `<div class="itemF" data-p="${p.id}"><div class="nm"><b>${esc(p.nome)}</b><span>Quantidade: ${fmtQ(i.qtd, p.un)}${p.cx > 1 ? ` (${i.qtd / p.cx} cx de ${p.cx})` : ''} · EAN ${p.ean}</span></div>
            <label>Preço unitário (R$)<input type="number" step="0.01" min="0" inputmode="decimal" data-k="preco" value="${o.preco ?? ''}" placeholder="0,00"></label>
            <label>Validade (dias)<input type="number" min="0" inputmode="numeric" data-k="validade" value="${o.validade ?? ''}" placeholder="ex.: 180"></label>
            <label style="grid-column:1/-1;flex-direction:row;align-items:center;gap:8px;font-weight:600"><input type="checkbox" data-k="falta" ${r.itens && Object.keys(r.itens).length && !o.preco ? 'checked' : ''} style="width:17px;height:17px">Não tenho este item</label></div>`; }).join('')}
      </div>
      <div class="card pad col">
        <div class="grade g2">
          <label class="campo">Prazo de entrega (dias)<input type="number" id="prazo" min="0" value="${r.prazo ?? f.prazo}"></label>
          <label class="campo">Frete (R$)<input type="number" id="frete" min="0" step="0.01" value="${r.frete ?? 0}"></label>
        </div>
        <label class="campo">Condição de pagamento<select id="pag">${['28 dias', '21/28 dias', '14/28/42 dias', 'À vista 3% desc.', 'Boleto 7 dias'].map(x => `<option ${r.pagamento === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="campo">Observação <small>(opcional)</small><textarea id="obs" placeholder="Ex.: preço válido até sexta">${esc(r.obs || '')}</textarea></label>
        <button class="btn pri g bloco" id="enviar">${ic('enviar')}Enviar cotação</button>
        <p class="dica" style="text-align:center;font-size:12.5px">Seus preços só são vistos pelo ${esc(D.loja.nome)}.</p>
      </div></div>`;
    el.querySelector('#enviar').onclick = () => {
      const out = {}; let falta = 0;
      el.querySelectorAll('.itemF').forEach(row => {
        const pid = row.dataset.p;
        if (row.querySelector('[data-k=falta]').checked) return;
        const preco = parseFloat(row.querySelector('[data-k=preco]').value);
        const val = parseInt(row.querySelector('[data-k=validade]').value);
        if (!(preco > 0)) { falta++; row.querySelector('[data-k=preco]').style.borderColor = '#C93A40'; return; }
        out[pid] = { preco, validade: val || 365, disp: c.itens.find(i => i.pid === pid).qtd };
      });
      if (falta) { toast(`Preencha o preço de ${falta} item(ns) ou marque "Não tenho"`, 'alerta'); return; }
      responderCotacao(c.id, fid, { itens: out, prazo: +el.querySelector('#prazo').value || f.prazo, frete: +el.querySelector('#frete').value || 0, pagamento: el.querySelector('#pag').value, minimo: f.minimo, obs: el.querySelector('#obs').value });
      window.scrollTo(0, 0); obrigado();
    };
  };
  ja ? obrigado() : form();
}
