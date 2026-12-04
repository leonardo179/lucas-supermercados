import { ic, esc } from '../ui.js';
import { D, entrar } from '../dados.js';

// Tela de entrada: escolhe a conta e digita o PIN de 4 números.
export function telaEntrar(el, depois) {
  let sel = null;
  const desenhar = () => {
    const c = D.contas.find(x => x.id === sel);
    el.innerHTML = `
      <div class="entrar">
        <div class="entrarCx card">
          <img src="img/logo.jpg" alt="${esc(D.loja.nome)}" class="entrarLogo">
          <h1>Central de Gestão</h1>
          ${!c ? `
            <p class="dica">Quem está entrando?</p>
            <div class="contasL">${D.contas.map(x => `<button class="contaIt" data-c="${x.id}"><span class="avatar">${esc(x.nome[0])}</span><span class="tx"><b>${esc(x.nome)}</b><span>${x.papel === 'admin' ? 'Administrador' : 'Funcionário'}</span></span>${ic('dir', 'seta')}</button>`).join('')}</div>
            <div class="aviso" style="margin-top:14px;text-align:left">${ic('escudo')}<div style="font-size:13px">Demonstração: PIN do Lucas (administrador) <b>1234</b>, dos funcionários <b>0000</b>.</div></div>`
          : `
            <button class="contaIt sel" id="trocar"><span class="avatar">${esc(c.nome[0])}</span><span class="tx"><b>${esc(c.nome)}</b><span>${c.papel === 'admin' ? 'Administrador' : 'Funcionário'} · trocar</span></span></button>
            <form id="f" class="col" style="gap:12px;margin-top:6px">
              <input id="pin" class="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8" placeholder="PIN" aria-label="PIN" autofocus>
              <p class="dica erroPin" id="erro" hidden>PIN errado. Tente de novo.</p>
              <button class="btn pri g">${ic('ok')}Entrar</button>
            </form>`}
        </div>
      </div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sel = b.dataset.c; desenhar(); });
    const t = el.querySelector('#trocar'); t && (t.onclick = () => { sel = null; desenhar(); });
    const f = el.querySelector('#f');
    if (f) {
      const pin = el.querySelector('#pin'); pin.focus();
      pin.oninput = () => { if (pin.value.length === 4 && entrar(sel, pin.value)) depois(); };
      f.onsubmit = (e) => {
        e.preventDefault();
        if (entrar(sel, pin.value)) return depois();
        el.querySelector('#erro').hidden = false; pin.value = ''; pin.classList.remove('treme'); void pin.offsetWidth; pin.classList.add('treme'); pin.focus();
      };
    }
  };
  desenhar();
}
