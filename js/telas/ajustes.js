import { ic, esc, toast, confirmar, modal, fecharModal } from '../ui.js';
import { D, salvar, avisar, restaurar, usuario } from '../dados.js';

export function render(el) {
  const l = D.loja;
  el.innerHTML = `
    <div class="grade g21" style="align-items:start">
      <div class="card">
        <div class="cab"><h2>Dados da loja</h2></div>
        <form class="corpo col" id="f">
          <div class="grade g2">
            <label class="campo">Nome<input type="text" data-k="nome" value="${esc(l.nome)}"></label>
            <label class="campo">Cidade <small>(usada nas vagas)</small><input type="text" data-k="cidade" value="${esc(l.cidade)}"></label>
          </div>
          <label class="campo">Endereço<input type="text" data-k="endereco" value="${esc(l.endereco)}"></label>
          <div class="grade g2">
            <label class="campo">WhatsApp da loja<input type="tel" data-k="fone" value="${esc(l.fone)}"></label>
            <label class="campo">Horário de funcionamento<input type="text" data-k="horario" value="${esc(l.horario)}"></label>
          </div>
          <label class="campo">Tempo médio de compra, em minutos <small>(de pegar o produto na gôndola a passar no caixa)</small>
            <input type="number" min="1" max="90" data-k="compraMin" data-n="1" value="${l.compraMin ?? 10}" style="max-width:140px"></label>
          <p class="dica" style="font-size:12.5px;margin-top:-6px">Usado na contagem com a loja aberta: venda que passa no caixa antes desse tempo depois de contar a gôndola provavelmente já estava no carrinho, então não é descontada.</p>
          <button class="btn pri" style="align-self:flex-start">${ic('ok')}Salvar</button>
        </form>
      </div>
      <div class="col">
        <div class="card">
          <div class="cab"><h2>Contas</h2><span class="esp"></span><button class="btn p pri" id="novaConta">${ic('mais')}Nova conta</button></div>
          <div class="lista" id="contas"></div>
          <p class="dica" style="padding:0 20px 16px;font-size:12.5px"><b>Administrador</b> vê tudo, inclusive valores, compras, preços e vagas. <b>Funcionário</b> conta estoque, cuida das gôndolas e dos pedidos do WhatsApp, sem ver nenhum valor em R$.</p>
        </div>
        <div class="card pad col" style="align-items:center;text-align:center">
          <img src="img/logo.jpg" alt="Logo ${esc(l.nome)}" style="width:150px;border-radius:20px;box-shadow:var(--sombra)">
          <b>${esc(l.nome)}</b><span class="dica">Central de Gestão · versão de demonstração</span>
        </div>
        <div class="card pad col">
          <h2 style="font-size:16px">Demonstração</h2>
          <p class="dica">Os dados são fictícios e ficam só neste navegador. Restaurar volta o estoque "errado" do começo, para mostrar o fluxo inteiro de novo.</p>
          <button class="btn per" id="rest">${ic('girar')}Restaurar demonstração</button>
        </div>
      </div>
    </div>`;
  const contas = () => {
    const eu = usuario();
    el.querySelector('#contas').innerHTML = D.contas.map(c => `<div class="it"><span class="avatar">${esc(c.nome[0])}</span>
      <div class="tx"><b>${esc(c.nome)}${c.id === eu.id ? ' <span class="dica">(você)</span>' : ''}</b><span>${c.papel === 'admin' ? 'Administrador' : 'Funcionário'}</span></div>
      <button class="btn p" data-ed="${c.id}">${ic('lapis')}<span class="some-cel">Editar</span></button></div>`).join('');
    el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => editar(D.contas.find(c => c.id === b.dataset.ed)));
  };
  const editar = (c) => {
    const nova = !c; const eu = usuario();
    const admins = D.contas.filter(x => x.papel === 'admin').length;
    modal({ titulo: nova ? 'Nova conta' : 'Editar ' + c.nome,
      corpo: `<label class="campo">Nome<input type="text" id="cNome" value="${esc(c?.nome || '')}" autofocus></label>
        <div class="campo">Perfil<div class="seg" id="cPapel" style="margin-top:6px">${[['func', 'Funcionário'], ['admin', 'Administrador']].map(([k, t]) => `<button type="button" data-p="${k}" class="${(c?.papel || 'func') === k ? 'ativo' : ''}">${t}</button>`).join('')}</div></div>
        <label class="campo">PIN de 4 números ${nova ? '' : '<small>(deixe em branco para manter)</small>'}<input type="password" id="cPin" inputmode="numeric" maxlength="4" placeholder="••••"></label>`,
      pe: `${!nova && c.id !== eu.id ? `<button class="btn per" id="cDel">${ic('lixo')}Remover</button><span class="esp"></span>` : ''}<button class="btn" data-fecha>Cancelar</button><button class="btn pri" id="cOk">Salvar</button>`,
      montar: j => {
        let papel = c?.papel || 'func';
        j.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { papel = b.dataset.p; j.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('ativo', x === b)); });
        j.querySelector('#cOk').onclick = () => {
          const nome = j.querySelector('#cNome').value.trim(), pin = j.querySelector('#cPin').value.trim();
          if (!nome) return toast('Digite o nome', 'alerta');
          if ((nova || pin) && !/^\d{4}$/.test(pin)) return toast('O PIN precisa ter 4 números', 'alerta');
          if (!nova && c.papel === 'admin' && papel !== 'admin' && admins <= 1) return toast('Precisa ficar pelo menos um administrador', 'alerta');
          if (nova) D.contas.push({ id: 'u' + Date.now().toString(36), nome, papel, pin });
          else { c.nome = nome; c.papel = papel; if (pin) c.pin = pin; }
          salvar(); fecharModal(); toast(nova ? 'Conta criada' : 'Conta salva'); contas();
          if (!nova && c.id === eu.id && papel !== 'admin') location.reload();
        };
        const d = j.querySelector('#cDel'); d && (d.onclick = () => {
          if (c.papel === 'admin' && admins <= 1) return toast('Precisa ficar pelo menos um administrador', 'alerta');
          D.contas = D.contas.filter(x => x !== c); salvar(); fecharModal(); toast('Conta removida'); contas();
        });
      } });
  };
  contas();
  el.querySelector('#novaConta').onclick = () => editar(null);
  el.querySelector('#f').onsubmit = (e) => { e.preventDefault(); el.querySelectorAll('[data-k]').forEach(i => l[i.dataset.k] = i.dataset.n ? Math.max(1, Math.min(90, +i.value || 10)) : i.value.trim()); salvar(); avisar('loja'); toast('Salvo'); };
  el.querySelector('#rest').onclick = async () => { if (await confirmar('Restaurar demonstração', 'Apaga contagens, cotações, pedidos e alterações feitas aqui e recria os dados de exemplo.', 'Restaurar')) { restaurar(); toast('Demonstração restaurada'); location.hash = '#/'; location.reload(); } };
}
