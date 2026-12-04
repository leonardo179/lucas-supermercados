import { ic, esc, rs, toast, modal, fecharModal, vazio } from '../ui.js';
import { D, CORREDORES, ouvir, alertasArea, resolverAlerta, salvar } from '../dados.js';

const RONDA = ['Câmaras frias e balcões na temperatura certa', 'Hortifruti sem itens estragados', 'Etiquetas de oferta conferidas com o caixa', 'Corredores limpos e sem caixas no chão', 'Pontas de gôndola abastecidas', 'Banheiro e entrada limpos'];

export function render(el) {
  let filtro = null;
  const desenhar = () => {
    const al = alertasArea();
    const hoje = new Date().toDateString();
    if (!D.area.ronda || D.area.ronda.dia !== hoje) D.area.ronda = { dia: hoje, ok: [] };
    const vis = filtro === null ? al : al.filter(a => a.cor === filtro);
    const grav = (cid) => Math.max(0, ...al.filter(a => a.cor === cid).map(a => a.grav));
    const perda = al.reduce((a, x) => a + (x.perda || 0), 0);
    el.innerHTML = `
      <div class="grade g4">
        <div class="card kpi"><span class="rot">${ic('alerta')}Precisa agir agora</span><span class="val num l">${al.filter(a => a.grav >= 3).length}</span><span class="obs">${al.length} alertas no total</span></div>
        <div class="card kpi"><span class="rot">${ic('caixa')}Gôndola vazia (suspeita)</span><span class="val num">${al.filter(a => a.tipo === 'ruptura').length}</span><span class="obs">sistema tem, mas não vende</span></div>
        <div class="card kpi"><span class="rot">${ic('calend')}Validade curta</span><span class="val num">${al.filter(a => a.tipo === 'validade').length}</span><span class="obs">até 4 dias</span></div>
        <div class="card kpi"><span class="rot">${ic('camera')}Câmeras com IA</span><span class="val num">${D.integ.cameras.qtd}</span><span class="obs">online · análise a cada 5 min</span></div>
      </div>
      ${perda > 0 ? `<div class="aviso a mt">${ic('desce')}<div>Os alertas abertos somam cerca de <b>${rs(perda)}</b> em venda perdida ou mercadoria que pode vencer. Resolver primeiro os vermelhos.</div></div>` : ''}
      <div class="grade g21 mt" style="align-items:start">
        <div class="col">
          <div class="card">
            <div class="cab"><h2>${ic('mapa')} Planta da loja</h2><span class="esp"></span>${filtro !== null ? `<button class="btn p liso" id="limpa">Mostrar tudo</button>` : '<span class="dica">toque para filtrar</span>'}</div>
            <div class="corpo planta">
              ${CORREDORES.map(co => { const g = grav(co.id); const n = al.filter(a => a.cor === co.id).length;
                return `<button class="gond s${g >= 3 ? 3 : g >= 2 ? 2 : 1} ${filtro === co.id ? 'ativo' : ''}" data-c="${co.id}"><b>C${co.id} · ${co.nome}</b>
                  <span class="dica">${n ? n + ' alerta' + (n > 1 ? 's' : '') : 'tudo certo'}</span><span class="pts">${al.filter(a => a.cor === co.id).slice(0, 5).map(a => `<span class="tag ${a.grav >= 3 ? 'r' : 'a'}" style="padding:2px 6px">${ic({ ruptura: 'caixa', validade: 'calend', camera: 'camera', etiqueta: 'etiqueta' }[a.tipo] || 'alerta')}</span>`).join('')}</span></button>`; }).join('')}
              <button class="gond s${grav(0) >= 2 ? 2 : 1} ${filtro === 0 ? 'ativo' : ''}" data-c="0" style="grid-column:1/-1;min-height:64px"><b>Frente de caixa · 4 caixas</b><span class="dica">${al.filter(a => a.cor === 0).map(a => esc(a.titulo)).join(' · ') || 'fluxo normal'}</span></button>
            </div>
          </div>
          <div class="card">
            <div class="cab"><h2>${filtro === null ? 'Todos os alertas' : filtro === 0 ? 'Frente de caixa' : 'C' + filtro + ' · ' + CORREDORES[filtro - 1].nome}</h2></div>
            <div class="lista">${vis.length ? vis.map(a => `<div class="it">
              <span class="bola ${a.grav >= 3 ? 'r' : 'a'}">${ic({ ruptura: 'caixa', validade: 'calend', camera: 'camera', fila: 'pessoas', etiqueta: 'etiqueta' }[a.tipo] || 'alerta')}</span>
              <div class="tx"><b>${esc(a.titulo)}</b><span>${esc(a.texto)}</span></div>
              <div class="fila" style="flex-wrap:nowrap;gap:6px">
                ${a.cam ? `<button class="btn p" data-cam="${a.id}">${ic('olho')}<span class="some-cel">Ver</span></button>` : ''}
                ${a.tipo === 'ruptura' ? `<a class="btn p some-cel" href="#/contar/item/${a.pid}">${ic('scan')}Contar</a>` : ''}
                ${a.tipo === 'validade' ? `<button class="btn p" data-of="${a.id}">${ic('etiqueta')}<span class="some-cel">Oferta</span></button>` : ''}
                <button class="btn p" data-ok="${a.id}" title="Marcar como resolvido">${ic('ok')}</button></div></div>`).join('') : vazio('ok', 'Tudo certo aqui', 'Nenhum alerta aberto.')}</div>
          </div>
        </div>
        <div class="col">
          <div class="card">
            <div class="cab"><h2>Ronda de hoje</h2><span class="esp"></span><span class="tag ${D.area.ronda.ok.length === RONDA.length ? 'v' : 'a'}">${D.area.ronda.ok.length}/${RONDA.length}</span></div>
            <div class="corpo col" style="gap:10px">${RONDA.map((r, i) => `<label class="fila" style="gap:10px;flex-wrap:nowrap;cursor:pointer;font-size:14px"><input type="checkbox" data-r="${i}" ${D.area.ronda.ok.includes(i) ? 'checked' : ''} style="width:19px;height:19px;accent-color:var(--verde);flex:none">${r}</label>`).join('')}</div>
          </div>
          <div class="card pad">
            <h2 style="font-size:16px">Como a IA vê a gôndola vazia</h2>
            <p class="dica" style="margin-top:6px">Dois sinais se cruzam: o <b>caixa</b> (produto que o sistema diz ter, mas parou de vender) e as <b>câmeras</b> (espaço vazio na prateleira). Os dois juntos quase sempre significam mercadoria no depósito que não foi para a gôndola.</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = +b.dataset.c; filtro = filtro === c ? null : c; desenhar(); });
    const l = el.querySelector('#limpa'); l && (l.onclick = () => { filtro = null; desenhar(); });
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { resolverAlerta(b.dataset.ok); toast('Resolvido'); });
    el.querySelectorAll('[data-of]').forEach(b => b.onclick = () => { resolverAlerta(b.dataset.of); toast('Oferta de 20% criada · etiqueta na fila de impressão', 'etiqueta'); });
    el.querySelectorAll('[data-r]').forEach(cb => cb.onchange = () => { const i = +cb.dataset.r; const ok = D.area.ronda.ok; cb.checked ? ok.push(i) : ok.splice(ok.indexOf(i), 1); salvar(); desenhar(); });
    el.querySelectorAll('[data-cam]').forEach(b => b.onclick = () => { const a = al.find(x => x.id === b.dataset.cam); camera(a); });
  };

  function camera(a) {
    const fila = a.tipo === 'fila';
    modal({ titulo: `Câmera ${a.cam} · ${fila ? 'frente de caixa' : 'corredor ' + a.cor}`, larga: true,
      corpo: `<div style="position:relative;border-radius:14px;overflow:hidden;background:#1d2430">${fila ? cenaFila() : cenaPrateleira()}
        <span style="position:absolute;left:12px;top:10px;color:#fff;font:600 12px/1 monospace;background:rgba(0,0,0,.45);padding:4px 7px;border-radius:5px">CAM ${a.cam} · ${new Date().toLocaleTimeString('pt-BR')}</span>
        <span style="position:absolute;right:12px;top:10px;color:#fff;font:700 11.5px/1 var(--fonte);background:#C93A40;padding:4px 8px;border-radius:99px">● AO VIVO</span></div>
        <div class="aviso a">${ic('ia')}<div><b>${esc(a.titulo)}.</b> ${esc(a.texto)}</div></div>
        <p class="dica" style="font-size:12.5px">Imagem ilustrativa da demonstração. Na instalação, a Central lê as câmeras que o mercado já tem (RTSP/NVR) e só guarda o alerta, não o vídeo.</p>`,
      pe: `<button class="btn" data-fecha>Fechar</button><button class="btn pri" id="resolve">${ic('ok')}${fila ? 'Abrir caixa 3' : 'Mandar repor'}</button>`,
      montar: j => j.querySelector('#resolve').onclick = () => { resolverAlerta(a.id); fecharModal(); toast(fila ? 'Aviso enviado para o fiscal de caixa' : 'Tarefa de reposição enviada ao repositor'); } });
  }
  desenhar();
  return ouvir(t => { if (t !== 'venda') desenhar(); });
}

function cenaPrateleira() {
  const cores = ['#E2681C', '#C93A40', '#0A5BB5', '#F2B533', '#0B8F6A', '#6D4AE0'];
  let s = '';
  for (let r = 0; r < 4; r++) {
    const y = 40 + r * 82;
    s += `<rect x="20" y="${y + 66}" width="760" height="8" fill="#9aa3ad"/>`;
    for (let k = 0; k < 19; k++) {
      if (r === 1 && k >= 6 && k <= 13) continue;
      const c = cores[(k + r * 2) % cores.length];
      s += `<rect x="${26 + k * 40}" y="${y + 14}" width="34" height="52" rx="4" fill="${c}" opacity=".9"/><rect x="${30 + k * 40}" y="${y + 24}" width="26" height="10" rx="2" fill="#fff" opacity=".7"/>`;
    }
  }
  s += `<rect x="262" y="118" width="300" height="72" fill="none" stroke="#F2B533" stroke-width="3" stroke-dasharray="8 5" rx="6"/>
    <rect x="262" y="94" width="168" height="22" rx="4" fill="#F2B533"/><text x="270" y="109" font-size="12.5" font-weight="700" fill="#3A2600" font-family="Inter,Segoe UI,sans-serif">VAZIO 40% · 25 min</text>`;
  return `<svg viewBox="0 0 800 380" style="width:100%;display:block;background:linear-gradient(#2a3341,#1d2430)">${s}</svg>`;
}
function cenaFila() {
  let s = '<rect x="0" y="250" width="800" height="130" fill="#2c3644"/>';
  [120, 320, 520, 720].forEach((x, i) => { s += `<rect x="${x - 50}" y="200" width="100" height="60" rx="6" fill="${i < 2 ? '#0A5BB5' : '#4b5563'}"/><text x="${x}" y="236" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="Inter,sans-serif">CAIXA ${i + 1}${i >= 2 ? ' · fechado' : ''}</text>`; });
  for (let k = 0; k < 6; k++) s += `<circle cx="${320}" cy="${290 + k * 0}" r="0"/><g transform="translate(${300 + (k % 2) * 30},${270 + k * 18})"><circle r="11" fill="#E2681C" opacity="${1 - k * .08}"/></g>`;
  s += `<rect x="270" y="262" width="100" height="118" fill="none" stroke="#F2B533" stroke-width="3" stroke-dasharray="8 5" rx="6"/><rect x="270" y="150" width="138" height="22" rx="4" fill="#F2B533"/><text x="278" y="165" font-size="12.5" font-weight="700" fill="#3A2600" font-family="Inter,sans-serif">6 NA FILA · 4 min</text>`;
  return `<svg viewBox="0 0 800 380" style="width:100%;display:block;background:linear-gradient(#2a3341,#1d2430)">${s}</svg>`;
}
