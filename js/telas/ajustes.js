import { ic, esc, toast, confirmar } from '../ui.js';
import { D, salvar, avisar, restaurar } from '../dados.js';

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
  el.querySelector('#f').onsubmit = (e) => { e.preventDefault(); el.querySelectorAll('[data-k]').forEach(i => l[i.dataset.k] = i.dataset.n ? Math.max(1, Math.min(90, +i.value || 10)) : i.value.trim()); salvar(); avisar('loja'); toast('Salvo'); };
  el.querySelector('#rest').onclick = async () => { if (await confirmar('Restaurar demonstração', 'Apaga contagens, cotações, pedidos e alterações feitas aqui e recria os dados de exemplo.', 'Restaurar')) { restaurar(); toast('Demonstração restaurada'); location.hash = '#/'; location.reload(); } };
}
