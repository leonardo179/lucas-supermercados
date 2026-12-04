import { ic, esc, rs, rsP, quando, hora, toast, zap, normal, vazio } from '../ui.js';
import { D, ouvir, salvar, avisar, prod } from '../dados.js';
import { ehAdmin } from '../dados.js';

const SIN = { refri: 'refrigerante', coca: 'cola', breja: 'cerveja', cerva: 'cerveja', 'papel higienico': 'papel higienico', sabao: 'sabao', detergente: 'detergente', ovo: 'ovos', pao: 'pao', leite: 'leite', fralda: 'fralda', racao: 'racao' };
const PARADA = new Set(['de', 'da', 'do', 'com', 'um', 'uma', 'e', 'o', 'a', 'kg', 'un', 'tem', 'quanto', 'ta', 'esta', 'preco', 'custa', 'qual', 'o', 'pra', 'para', 'me', 'manda', 'quero']);

function buscar(txt) {
  let t = normal(txt);
  Object.entries(SIN).forEach(([a, b]) => { t = t.replace(new RegExp('\\b' + a + '\\b', 'g'), b); });
  const tok = t.split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !PARADA.has(w));
  if (!tok.length) return [];
  return D.produtos.map(p => { const nm = normal(p.nome); let s = 0; tok.forEach(w => { if (nm.includes(w)) s += w.length > 4 ? 2 : 1; else if (w.length > 4 && nm.includes(w.slice(0, -1))) s += 1; }); return { p, s: s + p.vd / 1000 }; })
    .filter(x => x.s >= 1).sort((a, b) => b.s - a.s).map(x => x.p);
}
const OFERTAS = () => D.produtos.filter(p => p.vd >= 12).slice(0, 6).map(p => ({ p, de: p.preco, por: Math.round((Math.floor(p.preco * 9) / 10 - .01) * 100) / 100 }));

export function render(el) {
  const conv = [];
  const est = { modo: 'menu', carrinho: [] };
  const menu = `Escolha uma opção (é só mandar o número):\n\n1️⃣ Ofertas da semana\n2️⃣ Consultar preço\n3️⃣ Fazer pedido (entrega ou retirada)\n4️⃣ Horário e endereço\n5️⃣ Falar com uma pessoa`;
  const bot = (t) => conv.push({ de: 'bot', t, h: Date.now() });

  function responder(txt) {
    const t = normal(txt).trim();
    if (/^(oi|ola|opa|bom dia|boa tarde|boa noite|menu|inicio|comecar)\b/.test(t)) { est.modo = 'menu'; bot(D.zap.boasVindas + '\n\n' + menu); return; }
    if (t === 'cancelar') { est.modo = 'menu'; est.carrinho = []; bot('Pedido cancelado. Se precisar, é só chamar! 😉\n\n' + menu); return; }
    if (est.modo === 'tipo') {
      if (/entreg|1/.test(t) || /retir|2/.test(t)) {
        const modo = /retir|2/.test(t) ? 'retirada' : 'entrega';
        const sub = est.carrinho.reduce((a, i) => a + i.qtd * i.preco, 0);
        const taxa = modo === 'entrega' && sub < D.loja.entregaMin ? D.loja.entrega : 0;
        const ped = { id: 'w' + Date.now(), cliente: 'Cliente da demonstração', fone: '5518900000000', t: Date.now(), status: 'novo', modo, itens: est.carrinho.map(i => ({ ...i })) };
        D.zap.pedidos.unshift(ped); D.zap.conversasHoje++; salvar(); avisar('zap');
        bot(`✅ *Pedido recebido!*\n\n${ped.itens.map(i => `${i.qtd}x ${i.nome} — ${rsP(i.qtd * i.preco)}`).join('\n')}\n\nSubtotal: ${rsP(sub)}${modo === 'entrega' ? `\nEntrega: ${taxa ? rsP(taxa) : 'grátis 🎉'}` : ''}\n*Total: ${rsP(sub + taxa)}*\n\n${modo === 'entrega' ? '🛵 Entregamos em até 1h30. Pagamento na entrega (Pix, cartão ou dinheiro).' : '🛒 Fica pronto em 30 min no balcão de retirada.'}\nObrigado por comprar no Lucas! 🧡`);
        est.modo = 'menu'; est.carrinho = [];
      } else bot('É para *1) entrega* ou *2) retirada* na loja?');
      return;
    }
    if (est.modo === 'pedido') {
      if (/^(finalizar|fechar|so isso|pronto|acabou)/.test(t)) {
        if (!est.carrinho.length) { bot('Seu carrinho está vazio. Mande os itens, ex.: *2 arroz, 1 café*'); return; }
        est.modo = 'tipo'; bot(`Fechado! É para:\n\n1️⃣ Entrega (grátis acima de ${rsP(D.loja.entregaMin)}, senão ${rsP(D.loja.entrega)})\n2️⃣ Retirada na loja`); return;
      }
      const partes = txt.split(/,|\n|;| e (?=\d)/).map(s => s.trim()).filter(Boolean);
      const add = [], nao = [];
      partes.forEach(pt => {
        const m = pt.match(/^(\d+(?:[.,]\d+)?)\s*(?:x|un|unid|kg|pct|cx)?\s*(.+)$/i);
        const q = m ? parseFloat(m[1].replace(',', '.')) : 1; const nome = m ? m[2] : pt;
        const p = buscar(nome)[0];
        if (!p) { nao.push(nome); return; }
        if (p.estSis <= 0) { nao.push(nome + ' (em falta)'); return; }
        const ja = est.carrinho.find(i => i.pid === p.id);
        ja ? ja.qtd += q : est.carrinho.push({ pid: p.id, nome: p.nome, qtd: q, preco: p.preco });
        add.push(`${q}x ${p.nome}`);
      });
      const sub = est.carrinho.reduce((a, i) => a + i.qtd * i.preco, 0);
      bot(`${add.length ? '🛒 Adicionei:\n' + add.map(a => '• ' + a).join('\n') : ''}${nao.length ? `\n\n🤔 Não encontrei: ${nao.join(', ')}. Pode escrever de outro jeito?` : ''}\n\nCarrinho: ${est.carrinho.length} itens · *${rsP(sub)}*\nMande mais itens ou digite *finalizar*.`);
      return;
    }
    if (t === '1' || /oferta|promo/.test(t)) { bot('🔥 *Ofertas da semana*\n\n' + OFERTAS().map(o => `• ${o.p.nome}\n   de ~${rsP(o.de)}~ por *${rsP(o.por)}*`).join('\n') + '\n\nQuer pedir? Mande *3*.'); return; }
    if (t === '2' || /^(preco|consultar)/.test(t)) { est.modo = 'preco'; bot('Me diga o nome do produto. Ex.: *café 500 g* ou *refrigerante 2 litros*'); return; }
    if (t === '3' || /pedido|encomenda|quero comprar|entrega em casa/.test(t)) { est.modo = 'pedido'; bot('Ótimo! Mande sua lista numa mensagem só, assim:\n\n*2 arroz, 1 café, 12 cerveja, 1 kg tomate*\n\nEu monto o carrinho e confirmo o valor. 🛒'); return; }
    if (t === '4' || /horario|endereco|onde fica|abre|fecha|funciona/.test(t)) { bot(`📍 *${D.loja.nome}*\n${D.loja.endereco} · ${D.loja.cidade}\n\n🕗 ${D.loja.horario}\n🛵 Entrega: ${rsP(D.loja.entrega)} (grátis acima de ${rsP(D.loja.entregaMin)})`); return; }
    if (t === '5' || /atendente|pessoa|humano|gerente|reclama/.test(t)) { bot('Certo! Já chamei alguém da equipe. 🙋 Em instantes uma pessoa responde por aqui.\n\n_(Na Central, a conversa aparece como "aguardando atendente".)_'); return; }
    const ps = buscar(txt);
    if (ps.length) {
      bot(ps.slice(0, 3).map(p => `• *${p.nome}*\n   ${rsP(p.preco)} · ${p.estSis > 0 ? '✅ temos na loja' : '❌ em falta no momento'}`).join('\n') + '\n\nQuer pedir? Mande *3*.');
      return;
    }
    bot('Desculpe, não entendi. 😅\n\n' + menu);
  }

  const desenhar = () => {
    const novos = D.zap.pedidos.filter(p => p.status === 'novo').length;
    el.innerHTML = `
      <div class="grade g4">
        <div class="card kpi"><span class="rot">${ic('zap')}Conversas hoje</span><span class="val num">${D.zap.conversasHoje}</span><span class="obs">tempo de resposta: 2 s</span></div>
        <div class="card kpi"><span class="rot">${ic('ia')}Resolvidas pelo robô</span><span class="val num">84%</span><span class="obs">o resto foi para a equipe</span></div>
        <div class="card kpi"><span class="rot">${ic('carrinho')}Pedidos</span><span class="val num">${D.zap.pedidos.length}</span><span class="obs">${novos} esperando separação</span></div>
        ${ehAdmin() ? `<div class="card kpi"><span class="rot">${ic('sobe')}Vendido no WhatsApp</span><span class="val num">${rs(D.zap.pedidos.reduce((a, p) => a + p.itens.reduce((s, i) => s + i.qtd * i.preco, 0), 0))}</span><span class="obs">hoje</span></div>`
          : `<div class="card kpi"><span class="rot">${ic('caixa')}Itens a separar</span><span class="val num">${D.zap.pedidos.filter(p => ['novo', 'separando'].includes(p.status)).reduce((a, p) => a + p.itens.length, 0)}</span><span class="obs">nos pedidos abertos</span></div>`}
      </div>
      <div class="grade g2 mt" style="align-items:start">
        <div class="col">
          <div class="fone"><div class="tela">
            <div class="tp"><span class="av"><img src="img/icone-64.png" alt="" style="width:36px;border-radius:50%"></span><div><b>${esc(D.loja.nome)}</b><span>conta comercial · responde na hora</span></div></div>
            <div class="conv" id="conv">${conv.map(m => `<div class="msg ${m.de}">${fmtZap(m.t)}<div style="text-align:right;font-size:10.5px;opacity:.5;margin-top:2px">${hora(m.h)}</div></div>`).join('')}</div>
            <div class="atalhos">${['Oi', 'Ofertas', 'Quanto está o café?', '3', '2 arroz, 1 café, 12 cerveja', 'finalizar', 'entrega'].map(a => `<button data-at="${esc(a)}">${esc(a)}</button>`).join('')}</div>
            <form class="escrever" id="f"><input id="msg" placeholder="Mensagem" autocomplete="off" aria-label="Mensagem"><button aria-label="Enviar">${ic('enviar')}</button></form>
          </div></div>
          <p class="dica" style="text-align:center">Teste como se fosse o cliente. Na versão final, o robô roda no número do mercado pela API oficial do WhatsApp (Meta).</p>
        </div>
        <div class="col">
          <div class="card">
            <div class="cab"><h2>Pedidos recebidos</h2><span class="esp"></span>${novos ? `<span class="tag l">${novos} novo${novos > 1 ? 's' : ''}</span>` : ''}</div>
            <div class="lista">${D.zap.pedidos.length ? D.zap.pedidos.slice(0, 8).map(p => { const tot = p.itens.reduce((a, i) => a + i.qtd * i.preco, 0);
              const prox = { novo: ['separando', 'Separar'], separando: ['pronto', p.modo === 'entrega' ? 'Saiu p/ entrega' : 'Pronto'], pronto: ['entregue', 'Concluir'] }[p.status];
              return `<div class="it"><span class="bola ${p.status === 'novo' ? 'l' : p.status === 'entregue' ? '' : 'z'}">${ic(p.modo === 'entrega' ? 'caminhao' : 'carrinho')}</span>
                <div class="tx"><b>${esc(p.cliente)}${ehAdmin() ? ` · ${rs(tot)}` : ''}</b><span>${p.itens.length} itens · ${p.modo} · ${quando(p.t)} · <b>${{ novo: 'novo', separando: 'separando', pronto: p.modo === 'entrega' ? 'a caminho' : 'pronto p/ retirar', entregue: 'concluído' }[p.status]}</b></span></div>
                <div class="fila" style="flex-wrap:nowrap;gap:6px"><a class="btn p zap" target="_blank" rel="noopener" href="${zap(p.fone, `Olá ${p.cliente.split(' ')[0]}! Aqui é do ${D.loja.nome}. `)}" aria-label="Responder">${ic('zap')}</a>${prox ? `<button class="btn p" data-st="${p.id}" data-prox="${prox[0]}">${prox[1]}</button>` : ''}</div></div>`; }).join('') : vazio('carrinho', 'Sem pedidos', 'Os pedidos feitos pelo WhatsApp aparecem aqui.')}</div>
          </div>
          <div class="card">
            <div class="cab"><h2>Robô</h2><span class="esp"></span><label class="liga"><input type="checkbox" id="lig" ${D.zap.ligado ? 'checked' : ''}>${D.zap.ligado ? 'Ligado' : 'Desligado'}</label></div>
            <div class="corpo col">
              <label class="campo">Mensagem de boas-vindas<textarea id="bv" rows="3">${esc(D.zap.boasVindas)}</textarea></label>
              <div class="grade g2"><label class="campo">Taxa de entrega<input type="number" step="0.5" id="tx" value="${D.loja.entrega}"></label><label class="campo">Grátis acima de<input type="number" step="5" id="txm" value="${D.loja.entregaMin}"></label></div>
              <div class="dica">O robô responde preço e disponibilidade direto do estoque, monta o pedido pela lista do cliente e passa para uma pessoa quando não entende.</div>
            </div>
          </div>
        </div>
      </div>`;
    const cv = el.querySelector('#conv'); cv.scrollTop = cv.scrollHeight;
    const enviar = (txt) => {
      if (!txt.trim()) return;
      conv.push({ de: 'eu', t: txt, h: Date.now() });
      redesenharConv();
      setTimeout(() => { if (D.zap.ligado) responder(txt); else bot('(Robô desligado: a mensagem ficou para a equipe responder.)'); redesenharConv(); }, 550);
    };
    el.querySelector('#f').onsubmit = (e) => { e.preventDefault(); const i = el.querySelector('#msg'); enviar(i.value); i.value = ''; i.focus(); };
    el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => enviar(b.dataset.at));
    el.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const p = D.zap.pedidos.find(x => x.id === b.dataset.st); p.status = b.dataset.prox; salvar(); avisar('zap'); toast('Pedido atualizado'); });
    el.querySelector('#lig').onchange = (e) => { D.zap.ligado = e.target.checked; salvar(); desenhar(); };
    el.querySelector('#bv').onchange = (e) => { D.zap.boasVindas = e.target.value; salvar(); toast('Salvo'); };
    el.querySelector('#tx').onchange = (e) => { D.loja.entrega = +e.target.value || 0; salvar(); toast('Salvo'); };
    el.querySelector('#txm').onchange = (e) => { D.loja.entregaMin = +e.target.value || 0; salvar(); toast('Salvo'); };
  };
  function redesenharConv() {
    const cv = el.querySelector('#conv'); if (!cv) return;
    cv.innerHTML = conv.map(m => `<div class="msg ${m.de}">${fmtZap(m.t)}<div style="text-align:right;font-size:10.5px;opacity:.5;margin-top:2px">${hora(m.h)}</div></div>`).join('');
    cv.scrollTop = cv.scrollHeight;
  }
  bot(D.zap.boasVindas + '\n\n' + menu);
  desenhar();
  return ouvir(t => { if (t === 'zap' || t === 'externo') desenhar(); });
}

const fmtZap = (t) => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/_([^_\n]+)_/g, '<i>$1</i>').replace(/~([^~\n]+)~/g, '<s>$1</s>');
