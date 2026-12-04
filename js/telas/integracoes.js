import { ic, esc, toast, modal, fecharModal, baixarArquivo, normal } from '../ui.js';
import { D, salvar, avisar } from '../dados.js';

const LISTA = [
  { k: 'gestora', nome: 'Gestora (sistema de gestão)', icone: 'plug', cor: 'l', desc: 'Puxa cadastro, estoque e custo. Devolve os ajustes da contagem e os preços novos, sem digitar nada duas vezes.',
    campos: [['url', 'Endereço da API', 'https://api.suagestora.com.br'], ['token', 'Chave de acesso (token)', '••••••••']],
    faz: ['Cadastro de produtos e estoque', 'Ajustes de contagem', 'Preços em massa', 'Entrada de notas'] },
  { k: 'pdv', nome: 'Caixas (PDV)', icone: 'carrinho', cor: 'z', desc: 'Cada venda chega na hora. É isso que permite contar com a loja aberta e achar gôndola vazia pelo caixa.',
    campos: [], faz: ['Vendas em tempo real', 'Fluxo por hora'], demo: true },
  { k: 'whatsapp', nome: 'WhatsApp Business (API oficial)', icone: 'zap', cor: '', desc: 'Robô de atendimento no número do mercado, envio de cotação aos fornecedores e de pedidos.',
    campos: [['numero', 'Número do mercado', '+55 18 99999-0000'], ['token', 'Token da Meta (Cloud API)', '••••••••']], faz: ['Autoatendimento', 'Cotações', 'Pedidos'] },
  { k: 'meta', nome: 'Instagram e Facebook', icone: 'camera', cor: 'x', desc: 'Publica as vagas e ofertas direto na página do mercado.',
    campos: [['pagina', 'Página / perfil', '@lucassupermercados']], faz: ['Posts de vaga', 'Ofertas da semana'] },
  { k: 'cameras', nome: 'Câmeras (NVR / RTSP)', icone: 'olho', cor: 'z', desc: 'Lê as câmeras que o mercado já tem para achar prateleira vazia, fila no caixa e produto fora do lugar.',
    campos: [['endereco', 'Endereço do gravador (NVR)', 'rtsp://192.168.0.10'], ['qtd', 'Quantidade de câmeras', '6']], faz: ['Prateleira vazia', 'Fila no caixa'] },
  { k: 'email', nome: 'E-mail', icone: 'enviar', cor: '', desc: 'Para fornecedores que preferem receber cotação e pedido por e-mail.',
    campos: [['remetente', 'E-mail de compras', 'compras@lucassupermercados.com.br']], faz: ['Cotações', 'Pedidos'] },
];

export function render(el) {
  const desenhar = () => {
    el.innerHTML = `
      <div class="aviso">${ic('plug')}<div>A Central conversa com o sistema que o mercado já usa: <b>não precisa trocar de sistema</b>. Ela lê estoque, vendas e custos e devolve só o que mudou (ajustes, preços, pedidos).</div></div>
      <div class="grade g3 mt">${LISTA.map(it => { const s = D.integ[it.k] || {}; const lig = it.k === 'pdv' ? true : s.ligado;
        return `<div class="card integ">
          <div class="t"><span class="bola ${it.cor}">${ic(it.icone)}</span><div style="flex:1"><b>${it.nome}</b><span class="tag ${lig ? 'v' : ''}" style="margin-top:3px">${it.k === 'pdv' ? (D.sim ? 'Simulação ligada' : 'Simulação pausada') : lig ? 'Conectado' : 'Não conectado'}</span></div></div>
          <p>${it.desc}</p>
          <div class="fila" style="gap:5px">${it.faz.map(f => `<span class="tag">${f}</span>`).join('')}</div>
          <button class="btn ${it.k === 'pdv' ? (D.sim ? '' : 'pri') : lig ? '' : 'pri'} bloco" data-k="${it.k}">${it.k === 'pdv' ? (D.sim ? 'Pausar simulação' : 'Ligar simulação') : lig ? 'Configurar' : 'Conectar'}</button></div>`; }).join('')}</div>
      <div class="card mt">
        <div class="cab"><h2>${ic('doc')} Importar planilha</h2><span class="esp"></span><button class="btn p" id="modelo">${ic('baixar')}Modelo</button></div>
        <div class="corpo col">
          <p class="dica">Sem integração ainda? Exporte do sistema atual um CSV com <b>código; descrição; estoque; custo; preço</b> e importe aqui. Produtos com o mesmo código são atualizados; os novos entram no corredor Mercearia.</p>
          <label class="btn" style="align-self:flex-start">${ic('doc')}Escolher arquivo CSV<input type="file" id="csv" accept=".csv,text/csv" hidden></label>
        </div>
      </div>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => configurar(LISTA.find(x => x.k === b.dataset.k)));
    el.querySelector('#modelo').onclick = () => baixarArquivo('modelo-produtos.csv', 'codigo;descricao;estoque;custo;preco\n7891000100103;Arroz branco tipo 1 5 kg;42;22,40;27,90\n');
    el.querySelector('#csv').onchange = (e) => importar(e.target.files[0]);
  };

  function configurar(it) {
    if (it.k === 'pdv') { D.sim = !D.sim; salvar(); avisar('integ'); toast(D.sim ? 'Simulação do caixa ligada' : 'Simulação pausada'); desenhar(); return; }
    const s = D.integ[it.k] || (D.integ[it.k] = {});
    modal({ titulo: it.nome, corpo: `<p class="dica">${it.desc}</p>
      ${it.campos.map(([k, t, ph]) => `<label class="campo">${t}<input type="${k === 'token' ? 'password' : 'text'}" data-c="${k}" value="${esc(s[k] || '')}" placeholder="${esc(ph)}"></label>`).join('')}
      ${it.k === 'gestora' ? `<div class="aviso a">${ic('alerta')}<div>Os endereços e campos exatos da API da Gestora são acertados na instalação, com a documentação dela. Nesta demonstração, ao conectar, os ajustes e preços passam a ser marcados como "enviados à Gestora".</div></div>` : ''}
      <div id="res"></div>`,
      pe: `${s.ligado ? `<button class="btn per" id="desl">Desconectar</button>` : ''}<span style="flex:1"></span><button class="btn" id="testar">Testar</button><button class="btn pri" id="salvar">Salvar e conectar</button>`,
      montar: j => {
        const ler = () => { j.querySelectorAll('[data-c]').forEach(i => s[i.dataset.c] = i.value.trim()); };
        const ok = () => it.campos.every(([k]) => (j.querySelector(`[data-c="${k}"]`).value || '').trim());
        j.querySelector('#testar').onclick = () => { const r = j.querySelector('#res'); r.innerHTML = `<div class="aviso">${ic('girar')}<div>Testando…</div></div>`;
          setTimeout(() => { r.innerHTML = ok() ? `<div class="aviso v">${ic('ok')}<div>Conexão respondeu em 182 ms (simulado).</div></div>` : `<div class="aviso a">${ic('alerta')}<div>Preencha todos os campos.</div></div>`; }, 700); };
        j.querySelector('#salvar').onclick = () => { if (!ok()) { toast('Preencha todos os campos', 'alerta'); return; } ler(); s.ligado = true; if (it.k === 'cameras') s.qtd = +s.qtd || 6; salvar(); avisar('integ'); fecharModal(); toast(it.nome + ' conectado'); desenhar(); };
        const d = j.querySelector('#desl'); d && (d.onclick = () => { s.ligado = false; salvar(); avisar('integ'); fecharModal(); toast('Desconectado'); desenhar(); });
      } });
  }

  function importar(arq) {
    if (!arq) return;
    const fr = new FileReader();
    fr.onload = () => {
      const linhas = String(fr.result).replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
      const sep = linhas[0].includes(';') ? ';' : ',';
      const cab = linhas[0].split(sep).map(h => normal(h).trim());
      const idx = (...ns) => cab.findIndex(h => ns.some(n => h.includes(n)));
      const iC = idx('codigo', 'ean', 'barras'), iD = idx('descri', 'produto', 'nome'), iE = idx('estoque', 'saldo', 'qtd'), iCu = idx('custo'), iP = idx('preco', 'venda');
      if (iC < 0 || iD < 0) { toast('Planilha sem colunas de código e descrição', 'alerta'); return; }
      const num = (v) => parseFloat(String(v ?? '').replace(/\./g, '').replace(',', '.')) || 0;
      let at = 0, nv = 0;
      linhas.slice(1).forEach(l => {
        const c = l.split(sep); const ean = (c[iC] || '').replace(/\D/g, ''); if (!ean) return;
        let p = D.produtos.find(x => x.ean === ean);
        if (!p) { p = { id: 'p' + Date.now().toString(36) + nv, ean, nome: c[iD].trim(), cor: 1, un: 'UN', cx: 1, custo: 0, preco: 0, vd: 1, hist: Array(8).fill(7), estSis: 0, estReal: 0, forn: ['f2'], contadoEm: null, ultVenda: Date.now(), emPedido: 0, pend: null, lotes: [] }; D.produtos.push(p); nv++; } else at++;
        if (iE >= 0) { p.estSis = num(c[iE]); p.estReal = Math.max(0, p.estSis); }
        if (iCu >= 0 && num(c[iCu])) p.custo = num(c[iCu]);
        if (iP >= 0 && num(c[iP])) p.preco = num(c[iP]);
      });
      salvar(); avisar('importar');
      toast(`${at} atualizados · ${nv} novos`);
    };
    fr.readAsText(arq, 'utf-8');
  }

  desenhar();
}
