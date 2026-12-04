import { ic, esc, toast, modal, fecharModal, vazio, normal, hora, confirmar } from '../ui.js';
import { D, CORREDORES, corredor, prod, ouvir, salvar, registrarContagem, iniciarContagem, rascunhoContagem, descartarContagem, totalPartes, contagensHoje, vendasDaContagem, marcarLocal, horariosCalmos, FLUXO, suspeitas, prioridade, fmtQ, fmtSis, fmtCx } from '../dados.js';

// Contagem livre: qualquer produto, em qualquer ordem, dividida por local, com relógio.
const QUEM = 'lucas_quem_conta';
const LOCAIS_EXTRA = [['Ponta de gôndola', 'venda'], ['Ilha / promoção', 'venda'], ['Câmara fria', 'deposito'], ['Outro local', 'deposito']];
const comCaixa = (p) => p.cx > 1 && p.un === 'UN';
/** Escreve como a pessoa digitou: "20 cx + 50 un" (sem reagrupar as soltas em caixas). */
const comoDigitou = (p, partes) => {
  if (!comCaixa(p)) return fmtQ(partes.reduce((a, x) => a + (+x.un || 0), 0), p.un);
  const cx = partes.reduce((a, x) => a + (+x.cx || 0), 0), un = partes.reduce((a, x) => a + (+x.un || 0), 0);
  return [cx ? `${cx.toLocaleString('pt-BR')} cx` : '', un || !cx ? `${un.toLocaleString('pt-BR')} un` : ''].filter(Boolean).join(' + ');
};
const relogio = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };

export function render(el, params, ctx) {
  let quem = localStorage.getItem(QUEM) || '';
  let busca = '';
  let cor = params[0] && params[0] !== 'item' && params[0] !== 'recontar' ? +params[0] || 0 : 0;
  let aberto = params[0] === 'item' ? params[1] : null;
  let suspeitos = false;
  let tique = null;

  ctx.topo('Contagem', 'Conte o que quiser, na ordem que quiser', `<a class="btn p liso" href="#/estoque">${ic('x')}<span class="some-cel">Fechar</span></a>`);

  // ───────── lista: busca + em andamento + contados hoje ─────────
  function lista() {
    clearInterval(tique);
    const hoje = contagensHoje();
    const andamento = D.produtos.filter(p => p.contando && (p.contando.inicio || totalPartes(p, p.contando.partes) > 0));
    const filtrando = busca || cor || suspeitos;
    let res = [];
    if (filtrando) {
      const b = normal(busca);
      res = D.produtos.filter(p => (!cor || p.cor === cor) && (!b || normal(p.nome).includes(b) || p.ean.includes(busca.trim())));
      res = suspeitos ? res.filter(p => suspeitas(p).some(s => s.peso >= 18)).sort((a, b) => prioridade(b) - prioridade(a)) : res.sort((a, b) => a.nome.localeCompare(b.nome));
    }
    const contadoHoje = (pid) => hoje.find(c => c.pid === pid);
    el.innerHTML = `
      <div class="ctLista">
        <div class="card pad col" style="gap:12px">
          <div class="fila" style="flex-wrap:nowrap">
            <label class="busca" style="max-width:none">${ic('lupa')}<input type="search" id="b" placeholder="Buscar produto ou código" value="${esc(busca)}" autocomplete="off"></label>
            <button class="btn" id="ler" aria-label="Ler código de barras">${ic('scan')}<span class="some-cel">Ler código</span></button>
          </div>
          <div class="chips rolaX">
            <button class="chip ${!cor && !suspeitos ? 'ativo' : ''}" data-c="0">Todos</button>
            <button class="chip ${suspeitos ? 'ativo' : ''}" data-s="1">Suspeitos</button>
            ${CORREDORES.map(c => `<button class="chip ${cor === c.id ? 'ativo' : ''}" data-c="${c.id}">${c.nome}</button>`).join('')}
          </div>
          ${filtrando ? `<div class="lista resBusca">${res.slice(0, 60).map(p => { const h = contadoHoje(p.id);
            return `<button class="it" data-abrir="${p.id}"><div class="tx"><b>${esc(p.nome)}</b><span>C${p.cor} · ${p.ean}${p.contando && (p.contando.inicio || totalPartes(p, p.contando.partes)) ? ' · <b style="color:var(--laranja2)">em andamento</b>' : ''}</span></div>
              ${h ? `<span class="tag v">${ic('ok')}${hora(h.t)}</span>` : ''}${ic('dir', 'seta')}</button>`; }).join('') || `<p class="dica" style="padding:10px 4px">Nenhum produto encontrado.</p>`}</div>` : ''}
        </div>

        ${andamento.length ? `<h2 class="sec">Em andamento</h2>
          <div class="card lista">${andamento.map(p => { const c = p.contando;
            return `<button class="it" data-abrir="${p.id}"><span class="bola l">${ic('relogio')}</span><div class="tx"><b>${esc(p.nome)}</b>
              <span>${c.inicio ? `relógio desde ${hora(c.inicio)}` : 'relógio parado'} · ${comoDigitou(p, c.partes)} até agora${c.vendidos ? ` · ${fmtQ(c.vendidos, p.un)} vendidos` : ''}</span></div>${ic('dir', 'seta')}</button>`; }).join('')}</div>` : ''}

        <h2 class="sec fila" style="justify-content:space-between">Contados hoje <span class="dica" style="font-weight:500;font-size:13px">${hoje.length} ${hoje.length === 1 ? 'item' : 'itens'}</span></h2>
        <div class="card">${hoje.length ? `<div class="lista">${hoje.map(c => { const p = prod(c.pid);
          return `<button class="it hist" data-abrir="${c.pid}">
            <div class="tx"><b>${esc(c.nome)}</b>
              <span>${c.partes.map(x => `${esc(x.local)}: ${comoDigitou(p, [x])}`).join(' · ') || fmtCx(p, c.contado)}</span>
              <span>${hora(c.inicio)}–${hora(c.t)} · ${esc(c.quem)}${c.vendidos ? ` · −${fmtQ(c.vendidos, p.un)} vendidos durante` : ''}</span></div>
            <div style="text-align:right;flex:none"><b class="num">${fmtSis(p, c.final)}</b><br>
              <span class="tag ${Math.abs(c.diff) < .001 ? 'v' : c.grande ? 'a' : 'z'}" style="margin-top:4px">${Math.abs(c.diff) < .001 ? 'bateu' : c.grande ? 'conferir' : 'ajustado'}</span></div></button>`; }).join('')}</div>`
          : vazio('scan', 'Nada contado hoje', 'Busque ou leia o código de qualquer produto. Não tem ordem.')}</div>
        <p class="dica" style="text-align:center;margin-top:14px">Contando como <b>${esc(quem || '—')}</b> · <a href="#" id="trocar">trocar</a></p>
      </div>`;

    const b = el.querySelector('#b');
    b.oninput = () => { busca = b.value; const pos = b.selectionStart; lista(); const n = el.querySelector('#b'); n.focus(); n.setSelectionRange(pos, pos); };
    b.onkeydown = (e) => { if (e.key === 'Enter') { const p = D.produtos.find(x => x.ean === b.value.trim()); if (p) abrir(p.id); } };
    el.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { cor = +x.dataset.c; suspeitos = false; lista(); });
    el.querySelector('[data-s]').onclick = () => { suspeitos = !suspeitos; cor = 0; lista(); };
    el.querySelectorAll('[data-abrir]').forEach(x => x.onclick = () => abrir(x.dataset.abrir));
    el.querySelector('#ler').onclick = () => lerCodigo(cod => { const p = D.produtos.find(x => x.ean === cod); p ? abrir(p.id) : toast('Código não cadastrado', 'alerta'); });
    el.querySelector('#trocar').onclick = (e) => { e.preventDefault(); pedirNome(lista); };
  }

  function abrir(pid) {
    if (!quem) return pedirNome(() => abrir(pid));
    aberto = pid; window.scrollTo(0, 0); painel();
  }

  // ───────── painel de um produto ─────────
  function painel() {
    clearInterval(tique);
    const p = prod(aberto);
    if (!p) { aberto = null; return lista(); }
    const c = rascunhoContagem(p.id, quem);
    const co = corredor(p.cor);
    const ult = D.contagens.find(x => x.pid === p.id);
    const temAlgo = () => !!(c.inicio || totalPartes(p, c.partes));
    el.innerHTML = `
      <div class="ctPainel">
        <button class="btn liso p" id="voltar" style="margin-bottom:8px">${ic('esq')}Lista e histórico</button>
        <div class="card pad col" style="gap:14px">
          <div><div class="dica" style="font-size:12.5px;font-weight:700;letter-spacing:.4px;text-transform:uppercase">C${co.id} · ${co.nome}</div>
            <h2 style="font-size:21px;letter-spacing:-.3px;margin-top:4px">${esc(p.nome)}</h2>
            <div class="dica" style="font-size:13px">${p.ean}${comCaixa(p) ? ` · caixa com ${p.cx} un` : ''}${ult ? ` · última contagem ${hora(ult.t)}` : ''}</div></div>

          <div class="relogioCx ${c.inicio ? 'ligado' : ''}" id="rel">${blocoRelogio(p, c)}</div>

          <div class="col" style="gap:10px">${c.partes.map((x, k) => parte(p, x, k)).join('')}</div>
          ${LOCAIS_EXTRA.some(([l]) => !c.partes.some(x => x.local === l)) ? `<div class="chips">${LOCAIS_EXTRA.filter(([l]) => !c.partes.some(x => x.local === l)).map(([l, t]) => `<button class="chip" data-add="${l}" data-tipo="${t}">+ ${l}</button>`).join('')}</div>` : ''}

          <div class="somaCx" id="soma">${blocoSoma(p, c)}</div>

          <button class="demoFis" id="demo" style="align-self:center;margin:0" title="Só na demonstração">${ic('olho')}Demonstração: preencher como está na loja</button>
          <div class="resC" style="margin-top:0">
            <button class="btn g" id="depois">Continuar depois</button>
            <button class="btn pri g" id="fim">${ic('ok')}Finalizar</button>
          </div>
          <button class="btn liso p per" id="descartar" style="align-self:center" ${temAlgo() ? '' : 'hidden'}>Descartar esta contagem</button>
        </div>
      </div>`;

    const relEl = () => el.querySelector('#rel');
    function ligarRelogio() {
      const ini = relEl().querySelector('#iniciar'); ini && (ini.onclick = () => { iniciarContagem(p.id, quem); atualizarRelogio(); el.querySelector('.parte input')?.focus(); });
      const z = relEl().querySelector('#zerar'); z && (z.onclick = () => { c.inicio = Date.now(); c.vendidos = 0; c.vendas = []; salvar(); atualizarRelogio(); atualizarSoma(); toast('Relógio reiniciado agora', 'relogio'); });
    }
    function atualizarRelogio() { const r = relEl(); if (!r) return; r.className = 'relogioCx ' + (c.inicio ? 'ligado' : ''); r.innerHTML = blocoRelogio(p, c); ligarRelogio(); el.querySelector('#descartar').hidden = !temAlgo(); }
    function atualizarSoma() { const s = el.querySelector('#soma'); if (s) { const ab = !!s.querySelector('details[open]'); s.innerHTML = blocoSoma(p, c); ab && s.querySelector('details')?.setAttribute('open', ''); } el.querySelector('#descartar').hidden = !temAlgo(); }
    function garantirRelogio() { if (!c.inicio) { iniciarContagem(p.id, quem); toast('Relógio ligado', 'relogio'); atualizarRelogio(); } }
    function finalizar() {
      if (!c.partes.some(x => x.cx !== null || x.un !== null)) { toast('Digite o que contou em pelo menos um local', 'alerta'); el.querySelector('.parte input')?.focus(); return; }
      const r = registrarContagem(p.id, totalPartes(p, c.partes), quem, { partes: c.partes });
      toast(r.tipo === 'igual' ? 'Bateu com o sistema' : r.tipo === 'grande' ? 'Ajustado. Diferença grande: vale conferir' : 'Ajustado no sistema', r.tipo === 'igual' ? 'ok' : 'raio');
      aberto = null; busca = ''; lista();
    }
    function sair() { if (!temAlgo()) p.contando = null; salvar(); aberto = null; lista(); }

    el.querySelector('#voltar').onclick = sair;
    el.querySelector('#depois').onclick = () => { toast(temAlgo() ? 'Salvo em andamento' : 'Nada contado ainda', 'relogio'); sair(); };
    el.querySelector('#fim').onclick = finalizar;
    el.querySelector('#descartar').onclick = async () => { if (await confirmar('Descartar contagem', 'Apaga o que foi digitado deste produto e desliga o relógio. Nada vai para o sistema.', 'Descartar')) { descartarContagem(p.id); aberto = null; lista(); } };
    el.querySelector('#demo').onclick = () => {
      garantirRelogio();
      const r = p.estReal, area = p.un === 'KG' ? Math.round(r * .35 * 10) / 10 : Math.round(r * .35);
      const dividir = (q) => comCaixa(p) ? { cx: Math.floor(q / p.cx), un: Math.round(q % p.cx) } : { cx: null, un: Math.round(q * 1000) / 1000 };
      Object.assign(c.partes[0], dividir(area)); Object.assign(c.partes[1], dividir(r - area)); marcarLocal(c.partes[0]);
      p.contando = c; salvar(); painel();
    };
    el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { c.partes.push({ local: b.dataset.add, tipo: b.dataset.tipo, cx: null, un: null }); p.contando = c; salvar(); painel(); el.querySelector(`.parte[data-k="${c.partes.length - 1}"] input`)?.focus(); });
    ligarRelogio();
    el.querySelector('#soma').addEventListener('change', (e) => {
      const cb = e.target.closest('[data-v]'); if (!cb) return;
      const v = c.vendas[+cb.dataset.v]; const auto = vendasDaContagem(p, c).lista[+cb.dataset.v].auto;
      v.m = cb.checked === auto ? undefined : cb.checked; salvar(); atualizarSoma();
      el.querySelector('#soma details')?.setAttribute('open', '');
    });
    el.querySelectorAll('.parte').forEach(pt => {
      const k = +pt.dataset.k;
      pt.querySelectorAll('input').forEach(inp => {
        inp.oninput = () => {
          garantirRelogio();
          const v = parseFloat(String(inp.value).replace(',', '.'));
          c.partes[k][inp.dataset.f] = isNaN(v) ? null : Math.max(0, v);
          if (c.partes[k].tipo !== 'deposito') marcarLocal(c.partes[k]);
          p.contando = c; salvar(); atualizarSoma();
        };
        inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const todos = [...el.querySelectorAll('.parte input')]; const i = todos.indexOf(inp); todos[i + 1] ? todos[i + 1].focus() : finalizar(); } };
      });
      pt.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
        const inp = pt.querySelector(`input[data-f="${b.dataset.f}"]`);
        inp.value = Math.max(0, Math.round(((parseFloat(String(inp.value).replace(',', '.')) || 0) + +b.dataset.d) * 1000) / 1000);
        inp.oninput();
      });
      const rm = pt.querySelector('[data-rm]'); rm && (rm.onclick = () => { c.partes.splice(k, 1); salvar(); painel(); });
    });
    tique = setInterval(() => { const t = el.querySelector('#tempo'); if (t && c.inicio) t.textContent = relogio(Date.now() - c.inicio); }, 1000);
  }

  function pedirNome(depois) {
    modal({ titulo: 'Quem está contando?', corpo: `<p class="dica">O nome fica no histórico de cada contagem.</p>
      <input type="text" id="nome" placeholder="Seu nome" value="${esc(quem)}" autofocus>
      <div class="chips">${['Lucas', 'Juliana', 'Fernanda', 'Rodrigo'].map(x => `<button class="chip" data-n="${x}">${x}</button>`).join('')}</div>`,
      pe: `<button class="btn pri" id="okN">Continuar</button>`,
      montar: j => {
        const inp = j.querySelector('#nome');
        const ir = () => { if (!inp.value.trim()) { inp.focus(); return; } quem = inp.value.trim(); localStorage.setItem(QUEM, quem); fecharModal(); depois && depois(); };
        j.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { inp.value = b.dataset.n; ir(); });
        j.querySelector('#okN').onclick = ir; inp.onkeydown = e => { if (e.key === 'Enter') ir(); };
      } });
  }

  aberto ? abrir(aberto) : lista();
  const sai = ouvir((tipo, v) => {
    if (tipo === 'venda' && aberto && v.pid === aberto) {
      const p = prod(aberto); if (!p.contando?.inicio) return;
      const s = el.querySelector('#soma'); if (s) { const aberto = !!s.querySelector('details[open]'); s.innerHTML = blocoSoma(p, p.contando); aberto && s.querySelector('details')?.setAttribute('open', ''); }
      const r = el.querySelector('#vendRel'); if (r) r.textContent = vendidosTxt(p.contando, p);
      const rel = el.querySelector('#rel'); if (rel) { rel.classList.remove('pisca'); void rel.offsetWidth; rel.classList.add('pisca'); }
    }
  });
  return () => { clearInterval(tique); sai(); };
}

const vendidosTxt = (c, p) => { const n = (c?.vendas || []).length; return n ? `${n} venda${n > 1 ? 's' : ''} deste produto desde o início · não reponha a gôndola até finalizar` : 'nenhuma venda deste produto ainda · não reponha a gôndola até finalizar'; };

function blocoRelogio(p, c) {
  if (!c?.inicio) return `<div class="fila" style="flex-wrap:nowrap"><span class="bola z">${ic('relogio')}</span><div style="flex:1;min-width:0"><b>Relógio da contagem</b><div class="dica" style="font-size:12.5px">Liga sozinho quando você digitar. Anota cada venda para descontar só o que saiu da gôndola já contada.${(FLUXO[new Date().getHours()] || 0) >= 60 ? ` <b>Movimento alto agora</b>; mais calmo hoje às ${horariosCalmos().map(h => h + 'h').join(', ')}.` : ''}</div></div><button class="btn p pri" id="iniciar">Começar</button></div>`;
  return `<div class="fila" style="flex-wrap:nowrap"><span class="bola l">${ic('relogio')}</span><div style="flex:1;min-width:0"><b><span id="tempo" class="num">${relogio(Date.now() - c.inicio)}</span> <span class="dica" style="font-weight:500">· desde ${hora(c.inicio)}</span></b>
    <div class="dica" style="font-size:12.5px" id="vendRel">${vendidosTxt(c, p)}</div></div><button class="btn p liso" id="zerar" title="Reiniciar o relógio agora" aria-label="Reiniciar o relógio">${ic('girar')}</button></div>`;
}

function parte(p, x, k) {
  const cx = comCaixa(p);
  const passo = p.un === 'KG' ? 0.1 : 1;
  const campo = (f, rot, pas) => `<div class="mini"><span>${rot}</span><div class="stp"><button type="button" data-d="-${pas}" data-f="${f}" aria-label="Menos">−</button>
    <input data-f="${f}" type="number" inputmode="decimal" min="0" step="${pas}" placeholder="0" value="${x[f] ?? ''}" aria-label="${rot}, ${esc(x.local)}">
    <button type="button" data-d="${pas}" data-f="${f}" aria-label="Mais">+</button></div></div>`;
  return `<div class="parte" data-k="${k}">
    <div class="fila" style="justify-content:space-between;flex-wrap:nowrap"><b>${esc(x.local)}</b>${k > 1 ? `<span class="fila" style="gap:6px;flex-wrap:nowrap"><span class="dica" style="font-size:12.5px">${x.tipo === 'deposito' ? 'conta como depósito' : 'conta como área de venda'}</span><button class="btn liso p" data-rm="${k}" aria-label="Remover local">${ic('x')}</button></span>` : `<span class="dica" style="font-size:12.5px">${k === 0 ? 'gôndola, ilha, balcão' : 'estoque, câmara'}</span>`}</div>
    <div class="campos">${cx ? campo('cx', 'Caixas', 1) : ''}${campo('un', p.un === 'KG' ? 'Quilos' : p.un === 'DZ' ? 'Dúzias' : cx ? 'Unidades soltas' : 'Unidades', passo)}</div>
  </div>`;
}

function blocoSoma(p, c) {
  const tot = totalPartes(p, c.partes);
  const vd = vendasDaContagem(p, c);
  const fin = Math.round((tot - vd.desc) * 1000) / 1000;
  const linhas = c.partes.filter(x => +x.cx || +x.un).map(x => `<div class="convL"><span>${esc(x.local)}${x.tipo !== 'deposito' && x.t ? ` <span class="dica">· contada ${hora(x.t)}</span>` : ''}</span><span>${comoDigitou(p, [x])}</span></div>`).join('');
  const min = Math.round(vd.lim / 6e4);
  return `${linhas}
    <div class="convL tot"><span>Total contado</span><span><b>${comoDigitou(p, c.partes)}</b>${comCaixa(p) && tot >= p.cx ? ` <span class="dica">= ${fmtQ(tot, p.un)}</span>` : ''}</span></div>
    ${vd.desc ? `<div class="convL menos"><span>${ic('carrinho')}Saiu da gôndola já contada</span><b>− ${fmtQ(vd.desc, p.un)}</b></div>` : ''}
    <div class="convL sis"><span>${ic('plug')}Fica no sistema</span><b>${fmtSis(p, fin)}</b></div>
    ${vd.lista.length ? `<details class="vendasCt"><summary>${vd.lista.length} venda${vd.lista.length > 1 ? 's' : ''} durante a contagem${vd.nao ? ` · <b>${fmtQ(vd.nao, p.un)} não descontado${vd.nao > 1 ? 's' : ''}</b>` : ''}</summary>
      <p class="dica" style="font-size:12.5px;margin:6px 0 8px">Cliente só pega da área de venda. Desconta o que passou no caixa mais de <b>${min} min</b> depois de você contar a gôndola. Antes disso, o produto provavelmente já estava no carrinho e não entrou na sua contagem. Se souber que foi diferente, troque.</p>
      ${vd.lista.map(v => `<label class="vendaCt"><input type="checkbox" data-v="${v.i}" ${v.desc ? 'checked' : ''}><span class="num">${hora(v.t)}</span><span><b>${fmtQ(v.qtd, p.un)}</b> · ${v.m !== undefined ? 'você trocou' : esc(v.motivo)}</span></label>`).join('')}
    </details>` : ''}`;
}

/** Lê código de barras pela câmera (BarcodeDetector no Chrome/Android); senão, digita. */
function lerCodigo(achou) {
  const temCam = 'BarcodeDetector' in window && navigator.mediaDevices?.getUserMedia;
  let stream = null, parar = false;
  modal({
    titulo: 'Ler código de barras',
    corpo: `${temCam ? `<video id="cam" playsinline muted style="width:100%;border-radius:14px;background:#000;aspect-ratio:4/3;object-fit:cover"></video><p class="dica">Aponte a câmera para o código. Ou digite abaixo.</p>` :
      `<div class="aviso">${ic('camera')}<div>Este navegador não lê código pela câmera. No celular Android com Chrome funciona direto. Aqui dá para digitar ou usar leitor USB/Bluetooth, que digita sozinho.</div></div>`}
      <input type="text" id="codDig" inputmode="numeric" placeholder="Código de barras (EAN)" autofocus>`,
    pe: `<button class="btn" data-fecha>Cancelar</button><button class="btn pri" id="usar">Buscar</button>`,
    montar: async j => {
      const inp = j.querySelector('#codDig');
      const ir = () => { const v = inp.value.replace(/\D/g, ''); if (v) { fecharModal(); achou(v); } };
      j.querySelector('#usar').onclick = ir;
      inp.onkeydown = e => { if (e.key === 'Enter') ir(); };
      if (!temCam) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        const v = j.querySelector('#cam'); v.srcObject = stream; await v.play();
        const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'] });
        const loop = async () => {
          if (parar) return;
          try { const r = await det.detect(v); if (r[0]) { fecharModal(); achou(r[0].rawValue); return; } } catch {}
          requestAnimationFrame(loop);
        };
        loop();
      } catch { j.querySelector('#cam')?.replaceWith(Object.assign(document.createElement('p'), { className: 'dica', textContent: 'Sem acesso à câmera. Digite o código.' })); }
    },
    fechar: () => { parar = true; stream && stream.getTracks().forEach(t => t.stop()); },
  });
}
