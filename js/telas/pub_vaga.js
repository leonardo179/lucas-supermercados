import { ic, esc, toast } from '../ui.js';
import { D, salvar, avisar } from '../dados.js';

export function render(el, [id]) {
  const v = D.vagas.find(x => x.id === id);
  const topo = (t, s) => `<div class="pubTopo"><div class="in"><div class="mk"><img src="img/icone-192.png" alt="">${esc(D.loja.nome)}</div><h1>${t}</h1><p>${s}</p></div></div>`;
  if (!v || !v.aberta) { el.innerHTML = topo('Vaga encerrada', 'Obrigado pelo interesse! Fique de olho nas nossas redes para as próximas vagas.'); return; }
  el.innerHTML = topo(`Trabalhe no ${esc(D.loja.nome)}`, `Vaga de ${esc(v.cargo)} · ${esc(D.loja.cidade)}`) + `<div class="pubCorpo">
    <div class="card pad col">
      <div class="fila"><span class="tag l">${ic('relogio')}${esc(v.turno)}</span><span class="tag v">${esc(v.salario)}</span></div>
      <p>${esc(v.requisitos)}</p>
      <p class="dica">${ic('mapa')} ${esc(D.loja.endereco)}</p>
    </div>
    <form class="card pad col" id="f">
      <h2 style="font-size:18px">Inscrição em 1 minuto</h2>
      <label class="campo">Nome completo<input type="text" id="nome" required autocomplete="name"></label>
      <label class="campo">WhatsApp<input type="tel" id="fone" required inputmode="tel" placeholder="(18) 99999-9999" autocomplete="tel"></label>
      <label class="campo">Bairro onde mora<input type="text" id="bairro" required></label>
      <label class="campo">Experiência <small>(pode ser em qualquer área; primeiro emprego também vale)</small><textarea id="exp" placeholder="Ex.: 1 ano de repositor no mercado X"></textarea></label>
      <label class="campo">Horário que pode trabalhar<div class="chips" id="disp">${['Manhã', 'Tarde', 'Noite', 'Sábados', 'Domingos', 'Qualquer horário'].map(d => `<button type="button" class="chip" data-d="${d}">${d}</button>`).join('')}</div></label>
      <button class="btn pri g bloco">${ic('enviar')}Enviar inscrição</button>
      <p class="dica" style="text-align:center;font-size:12.5px">Seus dados são usados só para esta seleção.</p>
    </form></div>`;
  const disp = new Set();
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { b.classList.toggle('ativo'); b.classList.contains('ativo') ? disp.add(b.dataset.d) : disp.delete(b.dataset.d); });
  el.querySelector('#f').onsubmit = (e) => {
    e.preventDefault();
    const g = (k) => el.querySelector('#' + k).value.trim();
    if (g('fone').replace(/\D/g, '').length < 10) { toast('Confira o número do WhatsApp', 'alerta'); return; }
    if (!disp.size) { toast('Escolha pelo menos um horário', 'alerta'); return; }
    D.candidatos.unshift({ id: 'c' + Date.now().toString(36), vaga: v.id, nome: g('nome'), fone: '55' + g('fone').replace(/\D/g, '').replace(/^55/, ''), bairro: g('bairro'), exp: g('exp') || 'Não informou', disp: [...disp].join(', '), fase: 'novo', t: Date.now(), origem: 'Link da vaga' });
    salvar(); avisar('vagas');
    window.scrollTo(0, 0);
    el.innerHTML = topo('Inscrição enviada!', `Vaga de ${esc(v.cargo)}`) + `<div class="pubCorpo"><div class="card pad" style="text-align:center">
      <div class="bola" style="margin:0 auto 10px;width:56px;height:56px;border-radius:18px">${ic('ok')}</div>
      <h2 style="font-size:19px">Recebemos seus dados</h2><p class="dica" style="margin-top:6px">Se o seu perfil combinar com a vaga, a gente chama pelo WhatsApp. Boa sorte! 🧡</p>
      <p class="dica mt" style="font-size:12.5px">Demonstração: <a href="#/vagas/${v.id}">ver o candidato chegando na Central</a></p></div></div>`;
  };
}
