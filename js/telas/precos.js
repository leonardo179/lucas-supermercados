import { ic, esc, rs, pct, quando, toast, confirmar, baixarArquivo, normal, vazio } from '../ui.js';
import { D, CORREDORES, salvar, avisar, arred, fmtQ } from '../dados.js';

export function render(el) {
  let cor = 0, busca = '', soMudou = true;
  const marcados = new Set();
  let primeira = true;

  const novoPreco = (p) => {
    const m = D.precos.margens[p.cor];
    let v = arred(p.custo * (1 + m / 100), D.precos.regra);
    const lim = D.precos.limite / 100;
    const max = p.preco * (1 + lim), min = p.preco * (1 - lim);
    if (v > max) { v = arred(max, D.precos.regra); if (v > max + .005) v = D.precos.regra === 'nada' ? Math.floor(max * 100) / 100 : Math.round((v - 1) * 100) / 100; }
    if (v < min) v = arred(min, D.precos.regra);
    return v;
  };
  const marg = (preco, custo) => (preco - custo) / custo * 100;

  const desenhar = () => {
    const linhas = D.produtos.filter(p => (!cor || p.cor === cor) && (!busca || normal(p.nome).includes(normal(busca))))
      .map(p => ({ p, nv: novoPreco(p) })).filter(x => !soMudou || Math.abs(x.nv - x.p.preco) >= .01)
      .sort((a, b) => Math.abs(b.nv - b.p.preco) / b.p.preco - Math.abs(a.nv - a.p.preco) / a.p.preco);
    if (primeira) { linhas.forEach(x => marcados.add(x.p.id)); primeira = false; }
    const sel = linhas.filter(x => marcados.has(x.p.id));
    const impacto = sel.reduce((a, x) => a + (x.nv - x.p.preco) * x.p.vd * 30, 0);
    const g = D.integ.gestora.ligado;

    el.innerHTML = `
      <div class="grade g21">
        <div class="card">
          <div class="cab"><h2>Margem alvo por setor</h2><span class="esp"></span><span class="dica">sobre o custo</span></div>
          <div class="corpo grade g4" style="gap:12px">${CORREDORES.map(co => `<label class="campo">${co.nome}<div class="fila" style="flex-wrap:nowrap;gap:6px"><input type="number" min="0" max="300" data-m="${co.id}" value="${D.precos.margens[co.id]}"><span class="dica">%</span></div></label>`).join('')}</div>
        </div>
        <div class="card">
          <div class="cab"><h2>Regras</h2></div>
          <div class="corpo col">
            <label class="campo">Final do preço<div class="chips">${[['90', ',90'], ['99', ',99'], ['49', ',49'], ['nada', 'exato']].map(([k, t]) => `<button class="chip ${D.precos.regra === k ? 'ativo' : ''}" data-r="${k}">${t}</button>`).join('')}</div></label>
            <label class="campo">Mudança máxima de uma vez<div class="fila" style="flex-wrap:nowrap;gap:6px"><input type="number" id="lim" min="1" max="100" value="${D.precos.limite}" style="width:90px"><span class="dica">% para cima ou para baixo</span></div></label>
          </div>
        </div>
      </div>
      <div class="fila mt">
        <label class="busca">${ic('lupa')}<input type="search" id="fB" placeholder="Buscar produto" value="${esc(busca)}"></label>
        <select id="fC" style="width:auto"><option value="0">Todos os setores</option>${CORREDORES.map(co => `<option value="${co.id}" ${cor === co.id ? 'selected' : ''}>${co.nome}</option>`).join('')}</select>
        <label class="liga"><input type="checkbox" id="soM" ${soMudou ? 'checked' : ''}>Só o que muda</label>
      </div>
      <div class="card mt">
        <div class="cab"><h2>${linhas.length} preços ${soMudou ? 'para ajustar' : ''}</h2><span class="esp"></span>
          <button class="btn p" id="etq" ${sel.length ? '' : 'disabled'}>${ic('etiqueta')}<span class="some-cel">Etiquetas</span></button>
          <button class="btn p" id="csv">${ic('baixar')}<span class="some-cel">Planilha</span></button></div>
        ${linhas.length ? `<div class="tabela"><table class="tb"><thead><tr><th style="width:30px"><input type="checkbox" id="todos" ${sel.length === linhas.length ? 'checked' : ''} aria-label="Todos"></th><th>Produto</th><th class="d some-cel">Custo</th><th class="d">Atual</th><th class="d some-cel">Margem</th><th class="d">Novo</th><th class="d some-cel">Margem</th><th class="d">Var.</th></tr></thead>
          <tbody>${linhas.slice(0, 120).map(({ p, nv }) => { const v = (nv - p.preco) / p.preco * 100; return `<tr>
            <td><input type="checkbox" data-s="${p.id}" ${marcados.has(p.id) ? 'checked' : ''}></td>
            <td><b>${esc(p.nome)}</b><span class="sub"><span class="some-cel">${CORREDORES[p.cor - 1].nome} · </span>custo ${rs(p.custo)} · vende ${fmtQ(p.vd * 7, p.un)}/sem</span></td>
            <td class="d num some-cel">${rs(p.custo)}</td><td class="d num">${rs(p.preco)}</td><td class="d num some-cel dica">${pct(marg(p.preco, p.custo))}</td>
            <td class="d num"><b>${rs(nv)}</b></td><td class="d num some-cel">${pct(marg(nv, p.custo))}</td>
            <td class="d"><span class="tag ${Math.abs(v) < .01 ? '' : v > 0 ? 'l' : 'z'}">${v > 0 ? '+' : ''}${pct(v)}</span></td></tr>`; }).join('')}</tbody></table></div>`
        : vazio('ok', 'Preços em dia', 'Nenhum preço precisa mudar com as regras atuais.')}
      </div>
      ${D.precos.historico.length ? `<div class="card mt"><div class="cab"><h2>Alterações anteriores</h2></div><div class="lista">${D.precos.historico.slice(0, 5).map(h => `<div class="it"><span class="bola ${h.gestora ? '' : 'z'}">${ic(h.gestora ? 'plug' : 'doc')}</span><div class="tx"><b>${h.qtd} preços alterados</b><span>${quando(h.t)} · ${h.gestora ? 'enviado para a Gestora' : 'exportado em planilha'}</span></div></div>`).join('')}</div></div>` : ''}
      ${sel.length ? `<div class="card pad mt fila rodape">
        <div><div class="dica">${sel.length} preços selecionados · impacto em 30 dias</div><div style="font-size:22px;font-weight:800;letter-spacing:-.5px" class="num ${impacto >= 0 ? 'pos' : 'neg'}">${impacto >= 0 ? '+' : ''}${rs(impacto)}</div></div>
        <span class="esp"></span><button class="btn pri g" id="aplicar">${ic(g ? 'plug' : 'ok')}${g ? 'Enviar para a Gestora' : 'Aplicar preços'}</button></div>` : ''}`;

    el.querySelectorAll('[data-m]').forEach(i => i.onchange = () => { D.precos.margens[i.dataset.m] = Math.max(0, +i.value || 0); salvar(); primeira = true; marcados.clear(); desenhar(); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { D.precos.regra = b.dataset.r; salvar(); primeira = true; marcados.clear(); desenhar(); });
    el.querySelector('#lim').onchange = (e) => { D.precos.limite = Math.max(1, +e.target.value || 12); salvar(); desenhar(); };
    const fb = el.querySelector('#fB'); fb.oninput = () => { busca = fb.value; const pos = fb.selectionStart; desenhar(); const n = el.querySelector('#fB'); n.focus(); n.setSelectionRange(pos, pos); };
    el.querySelector('#fC').onchange = (e) => { cor = +e.target.value; desenhar(); };
    el.querySelector('#soM').onchange = (e) => { soMudou = e.target.checked; desenhar(); };
    el.querySelectorAll('[data-s]').forEach(cb => cb.onchange = () => { cb.checked ? marcados.add(cb.dataset.s) : marcados.delete(cb.dataset.s); desenhar(); });
    const t = el.querySelector('#todos'); t && (t.onchange = () => { linhas.forEach(x => t.checked ? marcados.add(x.p.id) : marcados.delete(x.p.id)); desenhar(); });
    el.querySelector('#csv').onclick = () => baixarArquivo('precos.csv', 'codigo;produto;custo;preco_atual;preco_novo\n' + linhas.map(({ p, nv }) => [p.ean, p.nome, p.custo.toFixed(2), p.preco.toFixed(2), nv.toFixed(2)].join(';').replace(/\./g, ',')).join('\n'));
    el.querySelector('#etq').onclick = () => etiquetas(sel);
    const ap = el.querySelector('#aplicar'); ap && (ap.onclick = async () => {
      if (!await confirmar(g ? 'Enviar preços para a Gestora' : 'Aplicar novos preços', `${sel.length} preços vão mudar${g ? ' no sistema de gestão (e no caixa) agora' : ''}. Lembre de trocar as etiquetas na gôndola, senão o cliente vê um preço e paga outro.`, g ? 'Enviar' : 'Aplicar')) return;
      sel.forEach(({ p, nv }) => { p.preco = nv; });
      D.precos.historico.unshift({ t: Date.now(), qtd: sel.length, gestora: g });
      salvar(); avisar('precos');
      toast(g ? `${sel.length} preços enviados à Gestora` : `${sel.length} preços aplicados`);
      if (!g) baixarArquivo('precos-para-importar.csv', 'codigo;produto;preco\n' + sel.map(({ p }) => [p.ean, p.nome, p.preco.toFixed(2).replace('.', ',')].join(';')).join('\n'));
      marcados.clear(); primeira = true; desenhar();
    });
  };

  function etiquetas(sel) {
    const w = window.open('', '_blank');
    if (!w) { toast('Permita pop-ups para imprimir', 'alerta'); return; }
    w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Etiquetas</title><style>
      body{font-family:Inter,Segoe UI,Arial,sans-serif;margin:12px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      .e{border:1.5px solid #04245E;border-radius:8px;padding:10px 12px;break-inside:avoid}.n{font-size:12.5px;font-weight:700;min-height:32px}
      .p{font-size:30px;font-weight:900;color:#04245E;letter-spacing:-1px}.p small{font-size:14px}.r{display:flex;justify-content:space-between;font-size:10px;color:#666;margin-top:4px}
      .l{background:#E2681C;color:#fff;font-size:10px;font-weight:800;padding:2px 6px;border-radius:4px;display:inline-block;margin-bottom:4px}
      @media print{button{display:none}}</style></head><body><button onclick="print()" style="margin-bottom:10px;padding:8px 14px">Imprimir</button><div class="g">
      ${sel.map(({ p, nv }) => `<div class="e"><span class="l">LUCAS</span><div class="n">${esc(p.nome)}</div><div class="p"><small>R$ </small>${nv.toFixed(2).replace('.', ',')}</div><div class="r"><span>${p.ean}</span><span>${new Date().toLocaleDateString('pt-BR')}</span></div></div>`).join('')}
      </div></body></html>`);
    w.document.close();
  }

  desenhar();
}
