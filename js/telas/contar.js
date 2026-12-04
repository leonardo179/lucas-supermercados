import { ic, esc, n, toast, modal, fecharModal, barra, vazio } from '../ui.js';
import { D, corredor, prod, registrarContagem, suspeitas, confiavel, prioridade, fmtQ, tolerancia } from '../dados.js';

const QUEM = 'lucas_quem_conta';

export function render(el, params, ctx) {
  let titulo, itens;
  if (params[0] === 'item') { const p = prod(params[1]); itens = p ? [p] : []; titulo = 'Contar item'; }
  else if (params[0] === 'recontar') { itens = D.produtos.filter(p => p.pend); titulo = '2ª contagem'; }
  else { const co = corredor(+params[0]) || corredor(1); itens = D.produtos.filter(p => p.cor === co.id).sort((a, b) => prioridade(b) - prioridade(a)); titulo = `C${co.id} · ${co.nome}`; }
  ctx.topo(titulo, 'Contagem cega · a loja continua vendendo', `<a class="btn p liso" href="#/estoque">${ic('x')}Sair</a>`);

  let i = 0;
  const feitos = [];
  let quem = localStorage.getItem(QUEM) || '';

  const desenhar = () => {
    if (!itens.length) { el.innerHTML = vazio('ok', 'Nada para contar aqui', 'Volte ao estoque para escolher outro corredor.', '<a class="btn pri" href="#/estoque">Voltar</a>'); return; }
    if (!quem) return pedirNome();
    if (i >= itens.length) return fim();
    const p = itens[i];
    const s = suspeitas(p);
    const co = corredor(p.cor);
    el.innerHTML = `
      <div class="contar">
        <div class="prog"><span>${i + 1} de ${itens.length}</span>${barra(i / itens.length * 100)}<button class="btn p liso" id="ler">${ic('scan')}Ler código</button></div>
        <div class="card cartaoC">
          <div class="onde">C${co.id} · ${co.nome}${p.pend ? ' · 2ª contagem' : ''}</div>
          <h2>${esc(p.nome)}</h2>
          <div class="ean">${p.ean}</div>
          ${s.length ? `<div class="motivos">${s.slice(0, 2).map(x => `<span class="tag ${x.cls}">${esc(x.t)}</span>`).join('')}</div>` : ''}
          <div class="qtd">
            <button id="menos" aria-label="Menos">−</button>
            <input id="q" type="number" inputmode="decimal" step="${p.un === 'KG' ? '0.1' : '1'}" min="0" placeholder="0" aria-label="Quantidade contada">
            <button id="mais" aria-label="Mais">+</button>
          </div>
          <div class="un">${p.un === 'KG' ? 'quilos' : p.un === 'DZ' ? 'dúzias' : 'unidades'} · prateleira + depósito${p.cx > 1 ? ` · caixa fechada = ${p.cx}` : ''}</div>
          ${p.cx > 1 ? `<div class="chips" style="justify-content:center;margin-top:12px"><button class="chip" data-cx="1">+1 caixa</button><button class="chip" data-cx="5">+5 caixas</button></div>` : ''}
          <button class="demoFis" id="demo" title="Só na demonstração: simula o que a pessoa veria na prateleira">${ic('olho')}Demonstração: na loja tem ${fmtQ(p.estReal, p.un)} · usar</button>
          <div class="resC">
            <button class="btn g" id="pular">Pular</button>
            <button class="btn pri g" id="ok">${ic('ok')}Confirmar</button>
          </div>
        </div>
        <p class="dica" style="text-align:center;margin-top:14px">Contando como <b>${esc(quem)}</b> · <a href="#" id="trocar">trocar</a></p>
      </div>`;
    const q = el.querySelector('#q');
    const passo = p.un === 'KG' ? .5 : 1;
    const val = () => parseFloat(String(q.value).replace(',', '.'));
    el.querySelector('#menos').onclick = () => { q.value = Math.max(0, (val() || 0) - passo); };
    el.querySelector('#mais').onclick = () => { q.value = (val() || 0) + passo; };
    el.querySelectorAll('[data-cx]').forEach(b => b.onclick = () => { q.value = (val() || 0) + p.cx * +b.dataset.cx; });
    el.querySelector('#demo').onclick = () => { q.value = p.estReal; q.focus(); };
    el.querySelector('#pular').onclick = () => { i++; desenhar(); };
    el.querySelector('#trocar').onclick = (e) => { e.preventDefault(); quem = ''; desenhar(); };
    el.querySelector('#ler').onclick = () => lerCodigo(cod => {
      const k = itens.findIndex(x => x.ean === cod);
      if (k >= 0) { i = k; desenhar(); toast('Produto encontrado'); }
      else { const outro = D.produtos.find(x => x.ean === cod); toast(outro ? `${outro.nome} é do corredor ${outro.cor}` : 'Código não cadastrado', 'alerta'); }
    });
    const confirmar = () => {
      const v = val();
      if (isNaN(v) || v < 0) { q.focus(); toast('Digite a quantidade contada', 'alerta'); return; }
      const r = registrarContagem(p.id, v, quem);
      feitos.push({ p, r, v });
      if (r.tipo === 'recontar') {
        // Diferença grande: confere na hora, sem mostrar o número do sistema (continua cega).
        let feito = false;
        modal({ titulo: 'Confira mais uma vez', corpo: `<div class="aviso a">${ic('girar')}<div>A contagem ficou bem diferente do que o sistema esperava. Antes de ajustar, conte de novo com calma: <b>prateleira, depósito, ponta de gôndola e câmara fria</b>.</div></div>
            <p style="font-weight:700;margin-top:4px">${esc(p.nome)}</p>
            <div class="qtd" style="margin:4px 0"><input id="q2" type="number" inputmode="decimal" min="0" step="${p.un === 'KG' ? '0.1' : '1'}" placeholder="0" aria-label="Segunda contagem" autofocus></div>
            <p class="dica" style="text-align:center">Se as duas contagens baterem, o ajuste é feito na hora.</p>`,
          pe: `<button class="btn" id="depois">Recontar mais tarde</button><button class="btn pri" id="ok2">${ic('ok')}Confirmar</button>`,
          montar: j => {
            const q2 = j.querySelector('#q2');
            const conf2 = () => {
              const v2 = parseFloat(String(q2.value).replace(',', '.'));
              if (isNaN(v2) || v2 < 0) { q2.focus(); return; }
              const r2 = registrarContagem(p.id, v2, quem);
              feitos[feitos.length - 1] = { p, r: r2, v: v2 };
              feito = true; fecharModal();
              toast(r2.tipo === 'recontar' ? 'Não bateu de novo: fica para outra pessoa contar depois' : 'As duas contagens bateram: ajustado', r2.tipo === 'recontar' ? 'girar' : 'raio');
            };
            j.querySelector('#ok2').onclick = conf2;
            q2.onkeydown = e => { if (e.key === 'Enter') conf2(); };
            j.querySelector('#depois').onclick = () => { fecharModal(); };
          },
          fechar: () => { if (!feito) toast('Ficou na lista de 2ª contagem', 'girar'); i++; desenhar(); } });
      } else {
        toast(r.tipo === 'igual' ? 'Bateu com o sistema' : r.tipo === 'confirmado' ? 'Confirmado e ajustado' : 'Ajustado', r.tipo === 'igual' ? 'ok' : 'raio');
        i++; desenhar();
      }
    };
    el.querySelector('#ok').onclick = confirmar;
    q.onkeydown = (e) => { if (e.key === 'Enter') confirmar(); };
    setTimeout(() => q.focus({ preventScroll: true }), 50);
  };

  function pedirNome() {
    el.innerHTML = `<div class="contar"><div class="card cartaoC">
      <div class="bola z" style="margin:0 auto 10px;width:52px;height:52px;border-radius:16px">${ic('pessoas')}</div>
      <h2>Quem vai contar?</h2><p class="dica">O nome fica registrado em cada ajuste.</p>
      <input type="text" id="nome" placeholder="Seu nome" style="margin-top:16px;text-align:center;font-size:17px" value="">
      <div class="chips" style="justify-content:center;margin-top:12px">${['Lucas', 'Juliana', 'Fernanda', 'Rodrigo'].map(x => `<button class="chip" data-n="${x}">${x}</button>`).join('')}</div>
      <button class="btn pri g bloco" style="margin-top:18px" id="ir">Começar</button></div></div>`;
    const inp = el.querySelector('#nome');
    const ir = () => { if (!inp.value.trim()) { inp.focus(); return; } quem = inp.value.trim(); localStorage.setItem(QUEM, quem); desenhar(); };
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { inp.value = b.dataset.n; ir(); });
    el.querySelector('#ir').onclick = ir;
    inp.onkeydown = e => { if (e.key === 'Enter') ir(); };
    inp.focus();
  }

  function fim() {
    const ajust = feitos.filter(f => f.r.tipo === 'ajustado' || f.r.tipo === 'confirmado');
    const recont = feitos.filter(f => f.r.tipo === 'recontar');
    const iguais = feitos.filter(f => f.r.tipo === 'igual');
    const valor = ajust.reduce((a, f) => a + f.r.diff * f.p.custo, 0);
    el.innerHTML = `<div class="contar"><div class="card cartaoC">
      <div class="bola" style="margin:0 auto 10px;width:56px;height:56px;border-radius:18px">${ic('ok')}</div>
      <h2>Contagem concluída</h2><p class="dica">${feitos.length} de ${itens.length} itens contados${itens.length - feitos.length ? ` · ${itens.length - feitos.length} pulados` : ''}</p>
      <div class="grade g3 mt2" style="text-align:left">
        <div class="card kpi" style="box-shadow:none"><span class="rot">Bateram</span><span class="val num">${iguais.length}</span></div>
        <div class="card kpi" style="box-shadow:none"><span class="rot">Ajustados</span><span class="val num">${ajust.length}</span></div>
        <div class="card kpi" style="box-shadow:none"><span class="rot">Recontar</span><span class="val num l">${recont.length}</span></div>
      </div>
      ${ajust.length ? `<p class="dica mt">Diferença total ajustada: <b class="${valor >= 0 ? 'pos' : 'neg'}">${valor >= 0 ? '+' : ''}${valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</b> a preço de custo.</p>` : ''}
      ${D.integ.gestora.ligado ? `<div class="aviso v mt" style="text-align:left">${ic('plug')}<div>Ajustes enviados para a Gestora automaticamente.</div></div>` : `<div class="aviso mt" style="text-align:left">${ic('plug')}<div>Ligue a integração com a Gestora para os ajustes irem direto para o sistema de gestão. Por enquanto dá para exportar a planilha em <b>Ajustes feitos</b>.</div></div>`}
      <div class="resC"><a class="btn g" href="#/estoque/ajustes">Ver ajustes</a><a class="btn pri g" href="#/estoque/corredores">Próximo corredor</a></div>
    </div></div>`;
  }

  desenhar();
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
