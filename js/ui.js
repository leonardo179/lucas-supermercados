// Peças de interface reaproveitadas por todas as telas.
const P = {
  painel:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  caixa:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  scan:'<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M8 8v8M11 8v8M14 8v8M17 8v8"/>',
  carrinho:'<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/>',
  etiqueta:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="8" cy="8" r="1.5"/>',
  zap:'<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.3 3.2z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.3-1.4-2-1.1-.9.8a4 4 0 0 1-2.2-2.2l.8-.9-1.1-2z"/>',
  olho:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  pessoas:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
  plug:'<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
  ajustes:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alerta:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  lupa:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  mais:'<path d="M12 5v14M5 12h14"/>',
  menos:'<path d="M5 12h14"/>',
  dir:'<path d="m9 6 6 6-6 6"/>',
  esq:'<path d="m15 6-6 6 6 6"/>',
  caminhao:'<path d="M1 4h13v12H1zM14 8h4l3 3v5h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/>',
  enviar:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  relogio:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sobe:'<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  desce:'<path d="m3 7 6 6 4-4 8 8"/><path d="M14 17h7v-7"/>',
  camera:'<path d="M23 7 16 12l7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
  baixar:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  copiar:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  estrela:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z"/>',
  fone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  girar:'<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  mapa:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  ia:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.2"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  lixo:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  calend:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  lapis:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  sair:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  raio:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  escudo:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'
};
export const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmtR = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL' });
const fmtN = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
// Funcionário não vê valores: qualquer R$ que escape das telas vira "•••" (rede de segurança).
const semValores = () => document.body.dataset.papel === 'func';
export const rs = (v) => semValores() ? '•••' : fmtR.format(v || 0);
export const rsK = (v) => semValores() ? '•••' : v >= 10000 ? 'R$ ' + fmtN.format(v / 1000) + ' mil' : rs(v);
/** Preço de prateleira, o mesmo que o cliente vê (WhatsApp, etiqueta): não é segredo. */
export const rsP = (v) => fmtR.format(v || 0);
export const n = (v) => fmtN.format(v || 0);
export const pct = (v) => fmtN.format(v || 0) + '%';
export const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
export const data = (t) => new Date(t).toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit' });
export const quando = (t) => {
  if (!t) return 'nunca';
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'agora';
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ontem' : `há ${d} dias`;
};
export const normal = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// ── modal ──
let aoFechar = null;
export function modal({ titulo, corpo, pe = '', larga = false, montar, fechar }) {
  const m = document.getElementById('modal');
  m.innerHTML = `<div class="janela ${larga ? 'larga' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
    <div class="cab"><h2>${titulo}</h2><button class="fechar" data-fecha aria-label="Fechar">${ic('x')}</button></div>
    <div class="corpo">${corpo}</div>${pe ? `<div class="pe">${pe}</div>` : ''}</div>`;
  m.hidden = false;
  aoFechar = fechar || null;
  m.onclick = (e) => { if (e.target === m || e.target.closest('[data-fecha]')) fecharModal(); };
  const j = m.querySelector('.janela');
  montar && montar(j);
  const f = j.querySelector('[autofocus]'); f && setTimeout(() => f.focus(), 60);
  return j;
}
export function fecharModal() {
  const m = document.getElementById('modal');
  if (m.hidden) return;
  m.hidden = true; m.innerHTML = '';
  const f = aoFechar; aoFechar = null; f && f();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharModal(); });

export function confirmar(titulo, texto, rotulo = 'Confirmar') {
  return new Promise(res => {
    let r = false;
    modal({ titulo, corpo: `<p class="dica" style="font-size:15px">${texto}</p>`,
      pe: `<button class="btn" data-fecha>Cancelar</button><button class="btn pri" id="mOk">${rotulo}</button>`,
      montar: j => j.querySelector('#mOk').onclick = () => { r = true; fecharModal(); },
      fechar: () => res(r) });
  });
}

export function toast(txt, icone = 'ok') {
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = ic(icone) + esc(txt);
  const caixa = document.getElementById('toasts');
  caixa.replaceChildren(t); // um aviso por vez: o novo substitui o anterior
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = 0; }, 2600);
  setTimeout(() => t.remove(), 3000);
}

export async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); toast('Copiado'); }
  catch { const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); toast('Copiado'); }
}

export function baixarArquivo(nome, conteudo, tipo = 'text/csv;charset=utf-8') {
  const b = conteudo instanceof Blob ? conteudo : new Blob(['﻿' + conteudo], { type: tipo });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const vazio = (icone, titulo, texto, acao = '') =>
  `<div class="vazio">${ic(icone)}<b>${titulo}</b><p>${texto}</p>${acao ? `<div class="mt">${acao}</div>` : ''}</div>`;

export const barra = (v, cls = '') => `<div class="barraP"><i class="${cls}" style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;

export const zap = (fone, texto) => `https://wa.me/${String(fone).replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;

// Gráfico de barras/área simples em SVG (sem biblioteca).
export function grafBarras(valores, { rotulos = [], cor = '#0A5BB5', destaque = -1, altura = 150, fmt = n } = {}) {
  const max = Math.max(1, ...valores);
  const L = 100 / valores.length;
  const barras = valores.map((v, i) => {
    const h = (v / max) * (altura - 26);
    const c = i === destaque ? '#E2681C' : cor;
    return `<g><title>${esc(rotulos[i] || '')}: ${fmt(v)}</title>
      <rect x="${i * L + L * .18}%" y="${altura - 18 - h}" width="${L * .64}%" height="${Math.max(h, 1.5)}" rx="3" fill="${c}" opacity="${i === destaque || destaque < 0 ? 1 : .55}"/></g>`;
  }).join('');
  const rots = rotulos.map((r, i) => (rotulos.length > 12 && i % 3) ? '' :
    `<text x="${i * L + L / 2}%" y="${altura - 3}" text-anchor="middle" font-size="10.5" fill="#8A94A3">${esc(r)}</text>`).join('');
  return `<svg class="graf" style="height:${altura}px" role="img">${barras}${rots}</svg>`;
}

export function anel(v, { tam = 128, cor = '#F2B533', trilha = 'rgba(255,255,255,.16)', rot = '' } = {}) {
  const r = tam / 2 - 9, c = 2 * Math.PI * r;
  return `<div class="anel" style="width:${tam}px;height:${tam}px"><svg viewBox="0 0 ${tam} ${tam}" style="width:${tam}px;height:${tam}px">
    <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" stroke="${trilha}" stroke-width="12" fill="none"/>
    <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" stroke="${cor}" stroke-width="12" fill="none" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(100, v)) / 100)}" style="transition:stroke-dashoffset .6s"/></svg>
    <div class="tx">${Math.round(v)}%<small>${rot}</small></div></div>`;
}
