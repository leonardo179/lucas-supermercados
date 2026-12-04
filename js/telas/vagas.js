import { ic, esc, quando, toast, modal, fecharModal, copiar, zap, vazio, baixarArquivo } from '../ui.js';
import { D, ouvir, salvar, avisar, notaCandidato, textoVaga, linkVaga } from '../dados.js';

const FASES = [['novo', 'Novos'], ['triagem', 'Triagem'], ['entrevista', 'Entrevista'], ['contratado', 'Contratados']];
const CARGOS = ['Repositor(a)', 'Operador(a) de caixa', 'Açougueiro(a)', 'Padeiro(a)', 'Fiscal de loja', 'Auxiliar de limpeza', 'Empacotador(a)', 'Entregador(a)'];

export function render(el, params) {
  let vid = params[0] || D.vagas.find(v => v.aberta)?.id || D.vagas[0]?.id;

  const desenhar = () => {
    const v = D.vagas.find(x => x.id === vid);
    el.innerHTML = `
      <div class="fila"><div class="chips">${D.vagas.map(x => { const n = D.candidatos.filter(c => c.vaga === x.id).length;
        return `<button class="chip ${x.id === vid ? 'ativo' : ''}" data-v="${x.id}">${esc(x.cargo)} · ${n}</button>`; }).join('')}</div>
        <span class="esp"></span><button class="btn pri" id="nova">${ic('mais')}Nova vaga</button></div>
      ${v ? detalhe(v) : `<div class="card mt">${vazio('pessoas', 'Nenhuma vaga aberta', 'Crie uma vaga e a Central escreve o anúncio, gera a arte e recebe os candidatos.')}</div>`}`;
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vid = b.dataset.v; desenhar(); });
    el.querySelector('#nova').onclick = novaVaga;
    if (!v) return;
    const txt = el.querySelector('#post');
    el.querySelector('#cpPost').onclick = () => copiar(txt.value);
    el.querySelector('#zapPost').onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent(txt.value)}`, '_blank', 'noopener');
    el.querySelector('#cpLink').onclick = () => copiar(linkVaga(v.id));
    const arte = el.querySelector('#arte');
    gerarArte(v).then(url => { arte.src = url; });
    el.querySelector('#baixarArte').onclick = async () => { const url = await gerarArte(v); const b = await (await fetch(url)).blob(); baixarArquivo(`vaga-${v.cargo.replace(/\W+/g, '-').toLowerCase()}.png`, b); };
    const sh = el.querySelector('#share');
    sh && (sh.onclick = async () => {
      try { const url = await gerarArte(v); const b = await (await fetch(url)).blob(); const f = new File([b], 'vaga.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], text: txt.value }); else await navigator.share({ text: txt.value }); } catch {}
    });
    el.querySelector('#fechaVaga').onclick = () => { v.aberta = !v.aberta; salvar(); avisar('vagas'); toast(v.aberta ? 'Vaga reaberta' : 'Vaga encerrada'); };
    el.querySelectorAll('[data-cand]').forEach(b => b.onclick = () => candidato(D.candidatos.find(c => c.id === b.dataset.cand)));
  };

  function detalhe(v) {
    const cs = D.candidatos.filter(c => c.vaga === v.id).map(c => ({ ...c, nota: notaCandidato(c) })).sort((a, b) => b.nota - a.nota);
    const cid = D.loja.cidade;
    return `
      <div class="grade g21 mt" style="align-items:start">
        <div class="card">
          <div class="cab"><h2>${ic('ia')} Anúncio pronto</h2><span class="esp"></span><span class="tag ${v.aberta ? 'v' : ''}">${v.aberta ? 'Aberta' : 'Encerrada'}</span></div>
          <div class="corpo grade g2" style="align-items:start">
            <div class="col">
              <textarea id="post" rows="14" style="font-size:13.5px">${esc(textoVaga(v))}</textarea>
              <div class="fila"><button class="btn p" id="cpPost">${ic('copiar')}Copiar texto</button><button class="btn p zap" id="zapPost">${ic('zap')}Grupos do WhatsApp</button>${'share' in navigator ? `<button class="btn p" id="share">${ic('enviar')}Compartilhar</button>` : ''}</div>
            </div>
            <div class="col" style="align-items:center">
              <img id="arte" class="arte" alt="Arte da vaga para redes sociais">
              <button class="btn p" id="baixarArte">${ic('baixar')}Baixar arte (Instagram)</button>
            </div>
          </div>
          <div class="corpo" style="border-top:1px solid var(--linha)">
            <div class="dica" style="margin-bottom:10px">Onde postar em ${esc(cid)}: a Central sugere os lugares que mais trazem candidato para supermercado.</div>
            <div class="grade g2" style="gap:10px">
              ${[['zap', 'Grupos de WhatsApp de vagas', `"Vagas ${cid}", grupos de bairro`], ['pessoas', 'Grupos do Facebook', `"Empregos ${cid} e região", "Classificados ${cid}"`], ['camera', 'Instagram do mercado', 'Arte no feed + story com link'], ['doc', 'PAT / Sine da cidade', 'Cadastro gratuito da vaga']].map(([i, t, s]) => `<div class="fila" style="flex-wrap:nowrap;gap:10px"><span class="bola z" style="width:34px;height:34px">${ic(i)}</span><div><b style="font-size:14px">${t}</b><div class="dica" style="font-size:12.5px">${esc(s)}</div></div></div>`).join('')}
            </div>
            <div class="fila mt"><span class="dica">Link de inscrição:</span><code style="font-size:12.5px;background:var(--realce);padding:4px 8px;border-radius:6px;overflow:hidden;text-overflow:ellipsis;max-width:100%">${esc(linkVaga(v.id))}</code><button class="btn p" id="cpLink">${ic('link')}</button><a class="btn p" href="#/vaga/${v.id}" target="_blank" rel="noopener">${ic('olho')}Ver como candidato</a></div>
          </div>
        </div>
        <div class="card pad col">
          <div class="dica">${esc(v.turno)}</div><h2 style="font-size:19px;letter-spacing:-.3px">${esc(v.cargo)}</h2>
          <div><b>${esc(v.salario)}</b></div><p class="dica">${esc(v.requisitos)}</p>
          <div class="grade g2" style="gap:10px">
            <div class="card kpi" style="box-shadow:none;padding:12px 14px"><span class="rot">Candidatos</span><span class="val num" style="font-size:24px">${cs.length}</span></div>
            <div class="card kpi" style="box-shadow:none;padding:12px 14px"><span class="rot">Nota ≥ 70</span><span class="val num" style="font-size:24px">${cs.filter(c => c.nota >= 70).length}</span></div>
          </div>
          <span class="dica">Aberta ${quando(v.criadaEm)}</span>
          <button class="btn p ${v.aberta ? 'per' : ''}" id="fechaVaga">${v.aberta ? 'Encerrar vaga' : 'Reabrir vaga'}</button>
        </div>
      </div>
      <h2 class="sec">Candidatos</h2>
      <div class="kanban">${FASES.map(([f, t]) => { const l = cs.filter(c => c.fase === f);
        return `<div class="raia"><h3><span>${t}</span><span>${l.length}</span></h3>${l.map(c => `<button class="cand" data-cand="${c.id}"><b>${esc(c.nome)}</b><span>${esc(c.bairro)} · ${esc(c.origem)}</span><span>${esc(c.exp)}</span>
          <span class="nota ${c.nota >= 70 ? '' : c.nota >= 50 ? 'm' : 'b'}">${ic('ia')} nota ${c.nota}</span></button>`).join('') || '<span class="dica" style="padding:4px">—</span>'}</div>`; }).join('')}</div>`;
  }

  function candidato(c) {
    const nota = notaCandidato(c); const v = D.vagas.find(x => x.id === c.vaga);
    const convite = `Olá ${c.nome.split(' ')[0]}! Aqui é do ${D.loja.nome}. Recebemos sua inscrição para ${v.cargo} e gostaríamos de te chamar para uma conversa. Você pode vir amanhã às 10h? Endereço: ${D.loja.endereco}.`;
    modal({ titulo: esc(c.nome), corpo: `
      <div class="fila"><span class="nota ${nota >= 70 ? '' : nota >= 50 ? 'm' : 'b'}" style="margin:0">${ic('ia')} nota ${nota}</span><span class="tag">${esc(c.origem)}</span><span class="dica">inscrito ${quando(c.t)}</span></div>
      <div class="grade g2"><div><div class="dica">Bairro</div><b>${esc(c.bairro)}</b></div><div><div class="dica">Disponibilidade</div><b>${esc(c.disp)}</b></div></div>
      <div><div class="dica">Experiência</div><b>${esc(c.exp)}</b></div>
      <div class="aviso">${ic('ia')}<div>A nota considera experiência em supermercado, tempo de experiência e se o horário bate com o turno da vaga (${esc(v.turno)}). É uma ajuda para ordenar, quem decide é você.</div></div>
      <div><div class="dica" style="margin-bottom:6px">Mover para</div><div class="chips">${FASES.map(([f, t]) => `<button class="chip ${c.fase === f ? 'ativo' : ''}" data-f="${f}">${t}</button>`).join('')}<button class="chip" data-f="descartado">Descartar</button></div></div>`,
      pe: `<button class="btn" data-fecha>Fechar</button><a class="btn zap" target="_blank" rel="noopener" href="${zap(c.fone, convite)}">${ic('zap')}Chamar para entrevista</a>`,
      montar: j => j.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { c.fase = b.dataset.f; salvar(); avisar('vagas'); fecharModal(); toast(c.fase === 'descartado' ? 'Candidato descartado' : 'Candidato movido'); }) });
  }

  function novaVaga() {
    modal({ titulo: 'Nova vaga', corpo: `
      <label class="campo">Cargo<div class="chips" id="cargos">${CARGOS.map((c, i) => `<button class="chip ${i === 0 ? 'ativo' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></label>
      <label class="campo">Turno<input type="text" id="turno" value="Manhã · 7h às 15h20"></label>
      <label class="campo">Salário e benefícios<input type="text" id="sal" value="R$ 1.850 + VT + VA"></label>
      <label class="campo">O que precisa <small>(a IA deixa o texto convidativo)</small><textarea id="req">Disponibilidade aos sábados. Não precisa ter experiência.</textarea></label>`,
      pe: `<button class="btn" data-fecha>Cancelar</button><button class="btn pri" id="criar">${ic('ia')}Criar anúncio</button>`,
      montar: j => {
        let cargo = CARGOS[0];
        j.querySelectorAll('[data-c]').forEach(b => b.onclick = (e) => { e.preventDefault(); j.querySelectorAll('[data-c]').forEach(x => x.classList.remove('ativo')); b.classList.add('ativo'); cargo = b.dataset.c; });
        j.querySelector('#criar').onclick = () => {
          const v = { id: 'v' + Date.now().toString(36), cargo, turno: j.querySelector('#turno').value, salario: j.querySelector('#sal').value, requisitos: j.querySelector('#req').value, criadaEm: Date.now(), aberta: true };
          D.vagas.unshift(v); vid = v.id; salvar(); fecharModal(); avisar('vagas'); toast('Anúncio criado');
        };
      } });
  }

  desenhar();
  return ouvir(t => { if (t === 'vagas' || t === 'externo') desenhar(); });
}

let logoImg = null;
function carregarLogo() { return logoImg || (logoImg = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'img/logo.jpg'; })); }

export async function gerarArte(v) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createRadialGradient(W, 0, 100, W * .6, H * .5, H);
  bg.addColorStop(0, '#1676D6'); bg.addColorStop(.5, '#0A4BA6'); bg.addColorStop(1, '#03205A');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const logo = await carregarLogo();
  if (logo) { g.save(); g.beginPath(); g.roundRect(W / 2 - 210, 70, 420, 420, 40); g.clip(); g.drawImage(logo, W / 2 - 210, 70, 420, 420); g.restore(); }
  const F = '"Segoe UI", Inter, Arial, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#F2B533'; g.font = `900 120px ${F}`; g.fillText('VAGA ABERTA', W / 2, 640);
  g.fillStyle = '#fff'; let tam = 92; g.font = `800 ${tam}px ${F}`;
  while (g.measureText(v.cargo).width > W - 120 && tam > 50) { tam -= 4; g.font = `800 ${tam}px ${F}`; }
  g.fillText(v.cargo, W / 2, 760);
  g.font = `600 46px ${F}`; g.fillStyle = '#D6E4F7';
  g.fillText('⏰ ' + v.turno, W / 2, 880);
  g.fillText('💰 ' + v.salario, W / 2, 950);
  g.fillStyle = '#E2681C'; g.beginPath(); g.roundRect(120, 1060, W - 240, 130, 65); g.fill();
  g.fillStyle = '#fff'; g.font = `800 50px ${F}`; g.fillText('Candidate-se pelo link', W / 2, 1142);
  g.fillStyle = '#9DB7DA'; g.font = `500 34px ${F}`; g.fillText(`${D.loja.nome} · ${D.loja.cidade}`, W / 2, 1270);
  return c.toDataURL('image/png');
}
