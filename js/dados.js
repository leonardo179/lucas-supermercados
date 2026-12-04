// Estado da loja (demonstração), regras de negócio e simulação do caixa.
// Tudo fica no localStorage do navegador; "Restaurar demonstração" em Ajustes recria do zero.
const CHAVE = 'lucas_central_v1';
const DIA = 864e5, H = 36e5, MIN = 6e4;

function sorteio(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const CORREDORES = [
  { id: 1, nome: 'Mercearia', cor: '#0A5BB5' },
  { id: 2, nome: 'Bebidas', cor: '#E2681C' },
  { id: 3, nome: 'Limpeza', cor: '#0B8F6A' },
  { id: 4, nome: 'Higiene e perfumaria', cor: '#6D4AE0' },
  { id: 5, nome: 'Frios e laticínios', cor: '#2563EB' },
  { id: 6, nome: 'Hortifruti', cor: '#3F9C2F' },
  { id: 7, nome: 'Padaria e matinais', cor: '#B86E00' },
  { id: 8, nome: 'Pet e bazar', cor: '#C93A40' },
];

// nome, corredor, unidade, unidades por caixa, custo, venda média/dia, perecível(dias de validade típica)
const CATALOGO = [
  ['Arroz branco tipo 1 5 kg',1,'UN',6,22.4,14],['Arroz parboilizado 5 kg',1,'UN',6,21.9,5],['Feijão carioca 1 kg',1,'UN',10,6.9,18],
  ['Feijão preto 1 kg',1,'UN',10,7.4,6],['Açúcar refinado 1 kg',1,'UN',10,3.9,16],['Açúcar cristal 5 kg',1,'UN',6,17.8,5],
  ['Óleo de soja 900 ml',1,'UN',20,6.2,20],['Macarrão espaguete 500 g',1,'UN',20,3.1,15],['Macarrão parafuso 500 g',1,'UN',20,3.3,9],
  ['Café torrado e moído 500 g',1,'UN',10,17.9,13],['Farinha de trigo 1 kg',1,'UN',10,4.2,8],['Molho de tomate sachê 300 g',1,'UN',24,1.9,17],
  ['Sal refinado 1 kg',1,'UN',10,1.6,5],['Leite condensado 395 g',1,'UN',27,5.1,9],['Sardinha em óleo 125 g',1,'UN',50,4.6,6],
  ['Milho verde lata 170 g',1,'UN',24,2.9,7],['Extrato de tomate 140 g',1,'UN',24,2.1,6],
  ['Refrigerante cola 2 L',2,'UN',6,6.9,24],['Refrigerante guaraná 2 L',2,'UN',6,5.6,18],['Água mineral 1,5 L',2,'UN',6,1.7,20],
  ['Cerveja pilsen lata 350 ml',2,'UN',12,2.9,48],['Cerveja puro malte lata 350 ml',2,'UN',12,3.6,22],['Suco de uva integral 1 L',2,'UN',6,9.8,4],
  ['Energético lata 473 ml',2,'UN',6,6.4,6],['Água de coco 1 L',2,'UN',12,5.9,4],
  ['Sabão em pó 1,6 kg',3,'UN',9,14.9,7],['Detergente líquido 500 ml',3,'UN',24,1.9,19],['Amaciante 2 L',3,'UN',6,9.9,6],
  ['Água sanitária 2 L',3,'UN',6,4.2,9],['Desinfetante 2 L',3,'UN',6,6.3,6],['Esponja dupla face c/3',3,'UN',20,2.6,7],
  ['Papel toalha c/2',3,'UN',12,4.9,5],['Saco de lixo 50 L c/10',3,'UN',20,4.4,4],
  ['Papel higiênico folha dupla c/12',4,'UN',8,15.8,12],['Creme dental 90 g',4,'UN',12,3.2,10],['Sabonete 85 g',4,'UN',12,1.7,15],
  ['Shampoo 350 ml',4,'UN',12,9.8,4],['Desodorante aerosol 150 ml',4,'UN',12,10.4,5],['Absorvente c/8',4,'UN',24,4.1,4],
  ['Fralda infantil G c/30',4,'UN',4,39.9,3],
  ['Leite UHT integral 1 L',5,'UN',12,4.3,42,120],['Iogurte morango 900 g',5,'UN',8,7.1,6,30],['Queijo muçarela fatiado kg',5,'KG',1,36.5,4,25],
  ['Presunto fatiado kg',5,'KG',1,26.9,4,20],['Manteiga com sal 200 g',5,'UN',12,9.6,5,90],['Margarina 500 g',5,'UN',12,6.4,9,120],
  ['Requeijão cremoso 200 g',5,'UN',12,6.2,6,60],['Ovos brancos dúzia',5,'DZ',30,8.9,12,28],
  ['Banana nanica kg',6,'KG',1,3.2,22,6],['Tomate kg',6,'KG',1,5.4,16,8],['Batata kg',6,'KG',1,4.1,15,20],
  ['Cebola kg',6,'KG',1,3.8,12,25],['Alface crespa un',6,'UN',1,1.9,10,4],['Laranja pera kg',6,'KG',1,2.9,9,12],['Maçã gala kg',6,'KG',1,7.4,7,20],
  ['Pão de forma tradicional',7,'UN',10,6.3,9,10],['Biscoito recheado 130 g',7,'UN',40,1.9,22],['Biscoito cream cracker 350 g',7,'UN',20,4.1,8],
  ['Achocolatado em pó 370 g',7,'UN',24,6.9,6],['Cereal matinal 300 g',7,'UN',12,9.4,3],['Torrada tradicional 160 g',7,'UN',20,4.4,3],
  ['Ração cães adulto 1 kg',8,'UN',10,9.8,4],['Ração gatos 1 kg',8,'UN',10,12.4,3],['Areia higiênica 4 kg',8,'UN',6,9.1,2],
  ['Pilha alcalina AA c/2',8,'UN',12,7.9,3],['Carvão vegetal 3 kg',8,'UN',8,10.9,5],['Copo descartável 200 ml c/100',8,'UN',25,4.6,4],
];

const MARGEM = { 1: 24, 2: 28, 3: 32, 4: 35, 5: 27, 6: 45, 7: 30, 8: 34 };

export const FORNECEDORES_BASE = [
  { id: 'f1', nome: 'Distribuidora Oeste Paulista', contato: 'Rogério', fone: '5518991110001', prazo: 2, minimo: 800, cors: [1, 3, 4, 7] },
  { id: 'f2', nome: 'Atacado Regional', contato: 'Cíntia', fone: '5518991110002', prazo: 3, minimo: 1200, cors: [1, 2, 3, 4, 7, 8] },
  { id: 'f3', nome: 'Laticínios Vale Verde', contato: 'Marcos', fone: '5518991110003', prazo: 1, minimo: 400, cors: [5] },
  { id: 'f4', nome: 'Bebidas do Interior', contato: 'Paula', fone: '5518991110004', prazo: 2, minimo: 600, cors: [2] },
  { id: 'f5', nome: 'Ceasa Hortifruti', contato: 'Seu Zé', fone: '5518991110005', prazo: 1, minimo: 250, cors: [6] },
  { id: 'f6', nome: 'Comercial Limpa Tudo', contato: 'Jéssica', fone: '5518991110006', prazo: 4, minimo: 500, cors: [3, 4, 8] },
];

// Fluxo de clientes por hora (0–23), usado para achar horário de contagem e para a simulação.
export const FLUXO = [0,0,0,0,0,0,0,18,34,46,58,72,64,48,36,31,46,70,92,86,52,0,0,0];

export const arred = (v, regra = '90') => {
  if (regra === 'nada') return Math.round(v * 100) / 100;
  const base = Math.floor(v);
  const cents = { '99': .99, '90': .9, '49': .49 }[regra];
  // final mais próximo do valor calculado (ex.: 9,02 → 8,90 e não 9,90)
  const r = [base - 1 + cents, base + cents, base + 1 + cents].filter(x => x > 0).sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
  return Math.round(r * 100) / 100;
};

function criar() {
  const r = sorteio(20261204);
  const agora = Date.now();
  const produtos = CATALOGO.map((c, i) => {
    const [nome, cor, un, cx, custo, vd, pere] = c;
    const preco = arred(custo * (1 + (MARGEM[cor] + (r() * 8 - 4)) / 100));
    const tendencia = 1 + (r() - .45) * .5;
    const hist = Array.from({ length: 8 }, (_, s) => Math.max(0, Math.round(vd * 7 * (1 + (r() - .5) * .3) * (s >= 6 ? tendencia : 1))));
    const real = Math.max(0, Math.round(vd * (2 + r() * 9)));
    let sis = real;
    const sorte = r();
    let sinal = null;
    if (sorte < .12) { sis = -Math.round(1 + r() * vd); sinal = 'negativo'; }
    else if (sorte < .24) { sis = Math.round(real + vd * (3 + r() * 6)); sinal = 'fantasma'; }
    else if (sorte < .42) { sis = Math.max(0, Math.round(real * (.4 + r() * .4))); }
    else if (sorte < .56) { sis = Math.round(real * (1.3 + r() * .8)); }
    let realF = real;
    if (sinal === 'fantasma' && r() < .7) realF = 0; // sistema diz que tem, prateleira vazia
    const forn = FORNECEDORES_BASE.filter(f => f.cors.includes(cor)).map(f => f.id);
    const p = {
      id: 'p' + (i + 1), ean: '789' + String(100000000 + Math.floor(r() * 899999999)).padStart(10, '0'),
      nome, cor, un, cx, custo, preco, vd, hist, estSis: sis, estReal: realF, forn,
      contadoEm: null, ultVenda: realF > 0 ? agora - Math.round(r() * 3 * H) : agora - Math.round((1 + r() * 4) * DIA),
      emPedido: 0, pend: null, lotes: [], unSis: unidadeSistema(nome, cor, un, cx),
    };
    if (pere) {
      const nl = 1 + Math.floor(r() * 2);
      for (let k = 0; k < nl; k++) p.lotes.push({ qtd: Math.max(1, Math.round(realF / nl)), vence: agora + Math.round((1 + r() * pere) * DIA) });
    }
    return p;
  });
  // Hortifruti contado ontem: começa com uma pequena parte confiável.
  produtos.filter(p => p.cor === 6).forEach(p => { p.estSis = p.estReal; p.contadoEm = agora - 20 * H; });
  // Ofertas da semana. O refrigerante cola vendia 1 por minuto e a gôndola esvaziou há ~20 min
  // (tem no depósito, ninguém repôs): é o caso que a Área de venda precisa pegar.
  ['Refrigerante cola 2 L', 'Cerveja pilsen lata', 'Detergente líquido'].forEach((n, k) => {
    const p = produtos.find(x => x.nome.startsWith(n)); p.oferta = true;
    if (k === 0) { p.gondolaVazia = agora - 21 * MIN; p.estReal = Math.max(p.estReal, 96); p.estSis = Math.max(p.estSis, 90); }
    else p.estReal = Math.max(p.estReal, 200);
  });

  const hoje = new Date(); const hAgora = hoje.getHours();
  const vendasHora = FLUXO.map((f, h) => h < hAgora ? Math.round(f * (38 + r() * 14)) : 0);

  return {
    v: 2, criadoEm: agora,
    loja: { nome: 'Lucas Supermercados', cidade: 'Presidente Prudente', fone: '5518999990000', endereco: 'Av. Brasil, 1500 · Centro', horario: 'Seg a sáb 7h às 21h · Dom 7h às 13h', entrega: 6.9, entregaMin: 60, compraMin: 10 },
    produtos, fornecedores: FORNECEDORES_BASE.map(f => ({ ...f })),
    contas: contasPadrao(),
    contagens: [], ajustes: [], cotacoes: [], pedidos: [],
    precos: { margens: { ...MARGEM }, regra: '90', limite: 12, historico: [] },
    zap: { ligado: true, boasVindas: 'Olá! 👋 Aqui é o atendimento do *Lucas Supermercados*. Como posso ajudar?', pedidos: seedPedidosZap(produtos, agora), conversasHoje: 37 },
    area: { feitos: [], ok: {} },
    ritmo: seedRitmo(produtos, agora), simFila: false,
    vagas: seedVagas(agora), candidatos: seedCandidatos(agora),
    integ: { gestora: { ligado: false, url: '', token: '' }, pdv: { ligado: true, modo: 'demo' }, whatsapp: { ligado: false, numero: '', token: '' }, meta: { ligado: false }, cameras: { ligado: true, qtd: 6 }, email: { ligado: false, remetente: '' } },
    vendasHora, feed: [], vendasDia: vendasHora.reduce((a, b) => a + b, 0) * 1, cupons: Math.round(vendasHora.reduce((a, b) => a + b, 0) / 38),
    sim: true,
  };
}

function contasPadrao() {
  return [
    { id: 'u1', nome: 'Lucas', papel: 'admin', pin: '1234' },
    { id: 'u2', nome: 'Juliana', papel: 'func', pin: '0000' },
    { id: 'u3', nome: 'Rodrigo', papel: 'func', pin: '0000' },
    { id: 'u4', nome: 'Fernanda', papel: 'func', pin: '0000' },
  ];
}
/** Peso de cada produto no caixa: oferta vende muito mais. */
const pesoVenda = (p, tot) => p.oferta ? tot * .07 : p.vd;
/** Últimas 2h30 de vendas da loja (uma batida por item que passou no caixa). */
function seedRitmo(produtos, agora) {
  const r = sorteio(77), tot = produtos.reduce((a, p) => a + p.vd, 0), out = [];
  for (let t = agora - 150 * MIN; t < agora; t += 2500 + r() * 3000) {
    const vivos = produtos.filter(p => p.estReal > 0 && !(p.gondolaVazia && t >= p.gondolaVazia));
    const soma = vivos.reduce((a, p) => a + pesoVenda(p, tot), 0);
    let x = r() * soma, esc = vivos[0];
    for (const q of vivos) { x -= pesoVenda(q, tot); if (x <= 0) { esc = q; break; } }
    out.push({ t: Math.round(t), p: esc.id });
    esc.ultVenda = Math.max(esc.ultVenda, Math.round(t));
  }
  return out;
}

function seedPedidosZap(produtos, agora) {
  const pega = (nome) => produtos.find(p => p.nome.startsWith(nome));
  const mk = (cli, fone, itens, min, st, modo) => ({ id: 'w' + Math.round(agora / 1000 - min * 60), cliente: cli, fone, t: agora - min * MIN, status: st, modo,
    itens: itens.map(([n, q]) => { const p = pega(n); return { pid: p.id, nome: p.nome, qtd: q, preco: p.preco }; }) });
  return [
    mk('Dona Cida', '5518997712233', [['Arroz branco', 1], ['Feijão carioca', 2], ['Óleo de soja', 2], ['Café torrado', 1]], 22, 'novo', 'entrega'),
    mk('Henrique', '5518996633210', [['Cerveja pilsen', 12], ['Carvão vegetal', 1], ['Refrigerante cola', 2]], 64, 'separando', 'retirada'),
    mk('Patrícia', '5518991144556', [['Leite UHT', 12], ['Pão de forma', 2], ['Margarina', 1]], 150, 'entregue', 'entrega'),
  ];
}
function seedVagas(agora) {
  return [
    { id: 'v1', cargo: 'Repositor(a)', turno: 'Manhã · 7h às 15h20', salario: 'R$ 1.850 + VT + VA', requisitos: 'Disponibilidade aos sábados. Experiência é um diferencial, não obrigatória.', criadaEm: agora - 3 * DIA, aberta: true, canais: ['instagram', 'whatsapp', 'facebook'] },
    { id: 'v2', cargo: 'Operador(a) de caixa', turno: 'Tarde · 13h às 21h20', salario: 'R$ 1.900 + VT + VA', requisitos: 'Ensino médio completo. Boa comunicação e agilidade.', criadaEm: agora - 1 * DIA, aberta: true, canais: ['instagram', 'whatsapp'] },
  ];
}
function seedCandidatos(agora) {
  const c = (id, vaga, nome, bairro, exp, disp, fase, h) => ({ id, vaga, nome, fone: '55189' + String(90000000 + id.length * 1234567 + nome.length * 99991).slice(0, 8), bairro, exp, disp, fase, t: agora - h * H, origem: ['Instagram', 'Grupo de WhatsApp', 'Facebook'][nome.length % 3] });
  return [
    c('c1', 'v1', 'Ana Beatriz Souza', 'Jardim Bongiovani', '1 ano de repositora em atacado', 'Manhã e sábados', 'novo', 5),
    c('c2', 'v1', 'Carlos Henrique Lima', 'Centro', 'Sem experiência, primeiro emprego', 'Qualquer horário', 'novo', 9),
    c('c3', 'v1', 'Juliana Prado', 'Vila Marcondes', '3 anos em supermercado (reposição e câmara fria)', 'Manhã e sábados', 'entrevista', 30),
    c('c4', 'v1', 'Rafael Martins', 'Parque São Matheus', '6 meses de estoquista', 'Só manhã, sem sábado', 'triagem', 40),
    c('c5', 'v2', 'Larissa Gomes', 'Jardim Paulista', '2 anos de operadora de caixa', 'Tarde e noite', 'triagem', 12),
    c('c6', 'v2', 'Mateus Oliveira', 'Ana Jacinta', 'Atendimento em lanchonete', 'Tarde', 'novo', 3),
    c('c7', 'v1', 'Fernanda Alves', 'Cohab', '2 anos de repositora + empilhadeira', 'Manhã e sábados', 'contratado', 70),
  ];
}

// ── persistência ──
export let D = carregar();
// Como o produto está cadastrado no sistema de gestão: alguns mercados lançam bebida em fardo/caixa.
function unidadeSistema(nome, cor, un, cx) {
  if (un !== 'UN' || cx <= 1) return un;
  return cor === 2 && /lata|água mineral|refrigerante/i.test(nome) ? 'CX' : 'UN';
}
function carregar() {
  try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.v === 2) { s.produtos.forEach(p => { if (!p.unSis) p.unSis = unidadeSistema(p.nome, p.cor, p.un, p.cx); }); if (!s.contas) s.contas = contasPadrao(); return s; } } catch {}
  const s = criar(); localStorage.setItem(CHAVE, JSON.stringify(s)); return s;
}
let pendente = null;
export function salvar() { clearTimeout(pendente); pendente = setTimeout(() => localStorage.setItem(CHAVE, JSON.stringify(D)), 150); }
export function restaurar() { localStorage.removeItem(CHAVE); D = criar(); localStorage.setItem(CHAVE, JSON.stringify(D)); }
// ── contas: administrador vê tudo; funcionário não vê valores em R$ nem compras/preços ──
const SESSAO = 'lucas_sessao';
export const usuario = () => D.contas.find(c => c.id === localStorage.getItem(SESSAO)) || null;
export const ehAdmin = () => usuario()?.papel === 'admin';
export function entrar(id, pin) {
  const c = D.contas.find(x => x.id === id);
  if (!c || String(c.pin) !== String(pin).trim()) return false;
  localStorage.setItem(SESSAO, id); return true;
}
export const sairConta = () => localStorage.removeItem(SESSAO);
export const prod = (id) => D.produtos.find(p => p.id === id);
export const forn = (id) => D.fornecedores.find(f => f.id === id);
export const corredor = (id) => CORREDORES.find(c => c.id === id);
window.addEventListener('storage', e => { if (e.key === CHAVE && e.newValue) { D = JSON.parse(e.newValue); avisar('externo'); } });

// ── assinantes (telas que se atualizam sozinhas) ──
const ouvintes = new Set();
export const ouvir = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
function avisar(tipo, dado) { ouvintes.forEach(f => { try { f(tipo, dado); } catch (e) { console.error(e); } }); }

// ── simulação do caixa (PDV) ──
let relogio = null;
export function ligarSimulacao() {
  if (relogio) return;
  relogio = setInterval(() => {
    if (!D.sim || document.hidden) return;
    if (D.simFila && Math.random() < .85) return; // fila: o caixa quase não registra
    const h = new Date().getHours();
    const fluxo = FLUXO[h] || 20;
    if (Math.random() > .35 + fluxo / 160) return;
    const lista = D.produtos;
    const tot = lista.reduce((a, p) => a + p.vd, 0);
    const soma = lista.reduce((a, p) => a + pesoVenda(p, tot), 0);
    let x = Math.random() * soma, p = lista[0];
    for (const q of lista) { x -= pesoVenda(q, tot); if (x <= 0) { p = q; break; } }
    if (p.estReal <= 0 || p.gondolaVazia) return; // prateleira vazia: não vende (é assim que a falta aparece)
    const q = p.un === 'KG' ? Math.round((.4 + Math.random() * 1.6) * 1000) / 1000 : (p.vd > 20 && Math.random() < .3 ? 2 + Math.floor(Math.random() * 4) : 1);
    const qtd = Math.min(q, p.estReal);
    p.estReal = Math.round((p.estReal - qtd) * 1000) / 1000;
    p.estSis = Math.round((p.estSis - qtd) * 1000) / 1000;
    p.ultVenda = Date.now();
    if (p.contando && p.contando.inicio) { (p.contando.vendas ||= []).push({ t: Date.now(), qtd }); p.contando.vendidos = Math.round((p.contando.vendidos + qtd) * 1000) / 1000; }
    D.ritmo.push({ t: Date.now(), p: p.id });
    const corte = Date.now() - 4 * H; while (D.ritmo.length && D.ritmo[0].t < corte) D.ritmo.shift();
    const v = { t: Date.now(), pid: p.id, nome: p.nome, qtd, un: p.un, valor: qtd * p.preco, caixa: 1 + Math.floor(Math.random() * 4) };
    D.feed.unshift(v); D.feed.length = Math.min(D.feed.length, 40);
    D.vendasHora[h] = (D.vendasHora[h] || 0) + v.valor;
    D.vendasDia += v.valor; if (Math.random() < .3) D.cupons++;
    salvar(); avisar('venda', v);
  }, 2600);
}

// ── contagem com a loja aberta ──
export const tolerancia = (q) => Math.max(2, Math.ceil(Math.abs(q) * .08));
export const confiavel = (p) => !!p.contadoEm && Date.now() - p.contadoEm < 30 * DIA && !p.pend;

/** Liga o relógio da contagem de um produto. A partir daqui, tudo o que esse produto
 *  vender no caixa é anotado em `p.contando.vendidos` para ser descontado no fim. */
const novasPartes = () => [{ local: 'Área de venda', tipo: 'venda', cx: null, un: null }, { local: 'Depósito', tipo: 'deposito', cx: null, un: null }];
export function iniciarContagem(pid, quem = 'Equipe') {
  const p = prod(pid);
  if (!p.contando) p.contando = { inicio: Date.now(), vendidos: 0, vendas: [], quem, partes: novasPartes() };
  else if (!p.contando.inicio) { p.contando.inicio = Date.now(); p.contando.vendidos = 0; p.contando.vendas = []; }
  salvar(); avisar('contando', p);
  return p.contando;
}
/** Contagem aberta mas sem relógio (a pessoa só abriu o produto). */
export function rascunhoContagem(pid, quem = 'Equipe') {
  const p = prod(pid);
  if (!p.contando) p.contando = { inicio: null, vendidos: 0, vendas: [], quem, partes: novasPartes() };
  p.contando.vendas ||= [];
  p.contando.partes.forEach(x => { x.tipo ||= /dep[oó]sito|c[aâ]mara|outro local/i.test(x.local) ? 'deposito' : 'venda'; });
  return p.contando;
}
export function descartarContagem(pid) { const p = prod(pid); p.contando = null; salvar(); avisar('contando', p); }
export const totalPartes = (p, partes) => partes.reduce((a, x) => a + (+x.cx || 0) * (p.cx > 1 ? p.cx : 1) + (+x.un || 0), 0);
export const contagensHoje = () => { const d0 = new Date(); d0.setHours(0, 0, 0, 0); return D.contagens.filter(c => c.t >= d0.getTime()); };

/** Anota quando cada local foi contado. Edições seguidas (até 2 min uma da outra) contam como
 *  a mesma contagem; corrigir um número muito depois não muda o horário. */
export function marcarLocal(parte) { const t = Date.now(); if (!parte.t || t - (parte.ult || 0) < 2 * MIN) parte.t = t; parte.ult = t; }

/** Decide, venda por venda, o que sai da contagem.
 *  Cliente só pega da área de venda. Então o que importa é QUANDO a gôndola foi contada (tg):
 *   • pagou antes de tg ............. pegou antes de contar → não estava na gôndola → não desconta
 *   • pagou até X min depois de tg ... provavelmente já estava no carrinho quando contou → não desconta
 *   • pagou depois disso ............. pegou da gôndola já contada → desconta
 *  X = tempo médio entre pegar o produto e passar no caixa (Ajustes). A pessoa pode trocar qualquer uma. */
export function vendasDaContagem(p, c = p.contando) {
  if (!c) return { lista: [], desc: 0, nao: 0, tg: 0, lim: 0 };
  const lim = (D.loja.compraMin ?? 10) * MIN;
  const tg = Math.max(0, ...c.partes.filter(x => x.tipo !== 'deposito' && (x.cx !== null || x.un !== null) && x.t).map(x => x.t));
  const lista = (c.vendas || []).map((v, i) => {
    let auto, motivo;
    if (!tg) { auto = false; motivo = 'a gôndola ainda não foi contada'; }
    else if (v.t < tg) { auto = false; motivo = 'pagou antes de você contar a gôndola'; }
    else if (v.t < tg + lim) { auto = false; motivo = 'provavelmente já estava no carrinho'; }
    else { auto = true; motivo = 'pegou depois que você contou a gôndola'; }
    return { ...v, i, auto, motivo, desc: v.m ?? auto };
  });
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return { lista, tg, lim, desc: r3(lista.filter(v => v.desc).reduce((a, v) => a + v.qtd, 0)), nao: r3(lista.filter(v => !v.desc).reduce((a, v) => a + v.qtd, 0)) };
}

/** Fecha a contagem: o contado (soma dos locais) menos as vendas que saíram da gôndola já contada
 *  vira o novo estoque do sistema. Daí em diante sistema e prateleira batem. */
export function registrarContagem(pid, contado, quem = 'Equipe', extra = {}) {
  const p = prod(pid), t = Date.now();
  const c = p.contando || { partes: [], vendas: [] };
  const vd = vendasDaContagem(p, c);
  const vendidos = extra.descontado ?? extra.vendidos ?? vd.desc;
  const inicio = extra.inicio ?? c.inicio ?? t;
  const final = Math.round((contado - vendidos) * 1000) / 1000;
  const antes = p.estSis;
  const diff = Math.round((final - antes) * 1000) / 1000;
  const grande = Math.abs(diff) > tolerancia(final);
  const reg = { pid, nome: p.nome, t, inicio, partes: (extra.partes || c.partes || []).filter(x => +x.cx || +x.un).map(x => ({ ...x })), contado, vendidos, naoDesc: extra.partes ? 0 : vd.nao,
    vendas: vd.lista.map(v => ({ t: v.t, qtd: v.qtd, desc: v.desc })), final, sis: antes, diff, grande, quem };
  if (extra.descontado !== undefined || extra.vendidos !== undefined) { reg.naoDesc = 0; reg.vendas = []; }
  D.contagens.unshift(reg);
  if (Math.abs(diff) > .0001) D.ajustes.unshift({ pid: p.id, nome: p.nome, t, antes, depois: final, diff, valor: diff * p.custo, quem,
    motivo: grande ? 'Diferença grande — vale conferir' : 'Diferença pequena', vendidos, enviado: !!D.integ.gestora.ligado });
  p.estSis = final; p.contadoEm = t; p.pend = null; p.contando = null;
  p.estReal = Math.max(0, final); // na demonstração, a loja "passa a ter" o que foi contado
  salvar(); avisar('contagem', reg);
  return { tipo: Math.abs(diff) < .001 ? 'igual' : grande ? 'grande' : 'ajustado', diff, final, vendidos };
}

/** Pontos de suspeita: por que este item deveria ser contado primeiro. */
export function suspeitas(p) {
  const s = [];
  if (p.estSis < 0) s.push({ t: 'Estoque negativo no sistema', peso: 40, cls: 'r' });
  const semVenda = (Date.now() - p.ultVenda) / H;
  if (p.estSis > 0 && p.vd >= 3 && semVenda > 8) s.push({ t: `Sem venda há ${semVenda > 48 ? Math.round(semVenda / 24) + ' dias' : Math.round(semVenda) + ' h'} — pode estar faltando na gôndola`, peso: 35, cls: 'r' });
  if (p.estSis > p.vd * 30 && p.vd > 0) s.push({ t: 'Estoque alto demais para o giro', peso: 18, cls: 'a' });
  if (!p.contadoEm) s.push({ t: 'Nunca foi contado', peso: 12, cls: 'z' });
  if (p.pend) s.push({ t: 'Aguardando 2ª contagem', peso: 50, cls: 'a' });
  return s;
}
export function prioridade(p) {
  if (confiavel(p)) return 0;
  return suspeitas(p).reduce((a, x) => a + x.peso, 0) + p.vd * p.preco / 8;
}

export function resumoEstoque() {
  const ps = D.produtos;
  const valorTot = ps.reduce((a, p) => a + Math.max(0, p.vd) * p.preco, 0);
  const valorConf = ps.filter(confiavel).reduce((a, p) => a + p.vd * p.preco, 0);
  return {
    pctConfiavel: valorTot ? valorConf / valorTot * 100 : 0,
    itensConfiaveis: ps.filter(confiavel).length,
    total: ps.length,
    negativos: ps.filter(p => p.estSis < 0).length,
    rupturas: ps.filter(p => suspeitas(p).some(s => s.t.startsWith('Sem venda'))).length,
    recontar: ps.filter(p => p.pend).length,
    ajusteValor: D.ajustes.reduce((a, x) => a + x.valor, 0),
  };
}

export function horariosCalmos() {
  const abertos = FLUXO.map((f, h) => ({ h, f })).filter(x => x.f > 0);
  const ord = [...abertos].sort((a, b) => a.f - b.f);
  return ord.slice(0, 3).map(x => x.h).sort((a, b) => a - b);
}

// ── compras ──
export function mediaDia(p) {
  const h = p.hist; // 8 semanas, a última é a mais recente
  const pesos = [1, 1, 1, 1, 1.5, 1.5, 2, 2];
  const m = h.reduce((a, v, i) => a + v * pesos[i], 0) / pesos.reduce((a, b) => a + b, 0) / 7;
  const rec = (h[6] + h[7]) / 2, ant = (h[4] + h[5]) / 2;
  return { media: m, tend: ant ? (rec - ant) / ant * 100 : 0 };
}
export function sugestao(p, diasEntrePedidos = 7) {
  const { media, tend } = mediaDia(p);
  const fs = p.forn.map(forn).filter(Boolean);
  const prazo = fs.length ? Math.min(...fs.map(f => f.prazo)) : 3;
  const seguranca = Math.max(2, Math.ceil(prazo * .6));
  const cobertura = prazo + diasEntrePedidos + seguranca;
  const precisa = media * (1 + Math.max(-.2, Math.min(.3, tend / 100))) * cobertura - Math.max(0, p.estSis) - p.emPedido;
  const caixas = precisa > 0 ? Math.ceil(precisa / p.cx) : 0;
  return { media, tend, prazo, cobertura, dura: media ? Math.max(0, p.estSis) / media : 99, qtd: caixas * p.cx, caixas, valor: caixas * p.cx * p.custo, confiavel: confiavel(p) };
}

export function criarCotacao(itens, obs = '') {
  const fids = [...new Set(itens.flatMap(i => prod(i.pid).forn))];
  const c = { id: 'C' + String(D.cotacoes.length + 101), t: Date.now(), itens, fornecedores: fids, respostas: {}, status: 'aguardando', obs, escolha: {}, validadeMin: 30 };
  D.cotacoes.unshift(c);
  itens.forEach(i => { prod(i.pid).emPedido += 0; });
  salvar(); avisar('cotacao', c);
  return c;
}
export function responderCotacao(cid, fid, resp) {
  const c = D.cotacoes.find(x => x.id === cid); if (!c) return;
  c.respostas[fid] = { ...resp, t: Date.now() };
  if (Object.keys(c.respostas).length >= c.fornecedores.length) c.status = 'respondida';
  else c.status = 'parcial';
  salvar(); avisar('cotacao', c);
}
export function simularResposta(cid, fid) {
  const c = D.cotacoes.find(x => x.id === cid); const f = forn(fid);
  const r = Math.random;
  const itens = {};
  c.itens.forEach(i => {
    const p = prod(i.pid);
    if (!p.forn.includes(fid) || r() < .1) return;
    const base = p.custo * (.9 + r() * .2);
    itens[i.pid] = { preco: Math.round(base * 100) / 100, validade: p.lotes.length ? Math.round(5 + r() * 40) : Math.round(90 + r() * 400), disp: r() < .9 ? i.qtd : Math.round(i.qtd * .5 / p.cx) * p.cx };
  });
  responderCotacao(cid, fid, { itens, prazo: f.prazo + (r() < .3 ? 1 : 0), minimo: f.minimo, pagamento: ['28 dias', '21/28 dias', 'À vista 3% desc.', '14/28/42 dias'][Math.floor(r() * 4)], frete: r() < .7 ? 0 : 45, obs: '' });
}

/** Escolhe o fornecedor de cada item conforme o plano. */
export function planoCotacao(c, plano) {
  const esc = {};
  const ofertas = (pid) => Object.entries(c.respostas).map(([fid, r]) => ({ fid, ...r.itens[pid], prazo: r.prazo })).filter(o => o.preco && (!o.validade || o.validade >= (prod(pid).lotes.length ? 3 : c.validadeMin)));
  if (plano === 'unico') {
    const tot = {};
    Object.entries(c.respostas).forEach(([fid, r]) => { tot[fid] = c.itens.reduce((a, i) => a + (r.itens[i.pid] ? r.itens[i.pid].preco * i.qtd : 0), 0); tot[fid] = { v: tot[fid], n: c.itens.filter(i => r.itens[i.pid]).length }; });
    const best = Object.entries(tot).sort((a, b) => b[1].n - a[1].n || a[1].v - b[1].v)[0];
    c.itens.forEach(i => { const os = ofertas(i.pid); const o = os.find(x => x.fid === best?.[0]) || os.sort((a, b) => a.preco - b.preco)[0]; if (o) esc[i.pid] = o.fid; });
  } else {
    c.itens.forEach(i => {
      const os = ofertas(i.pid);
      if (!os.length) return;
      os.sort(plano === 'rapido' ? (a, b) => a.prazo - b.prazo || a.preco - b.preco : (a, b) => a.preco - b.preco || a.prazo - b.prazo);
      esc[i.pid] = os[0].fid;
    });
  }
  return esc;
}
export function totalEscolha(c, esc) {
  let tot = 0; const por = {};
  c.itens.forEach(i => { const fid = esc[i.pid]; if (!fid) return; const o = c.respostas[fid]?.itens[i.pid]; if (!o) return; const v = o.preco * i.qtd; tot += v; por[fid] = (por[fid] || 0) + v; });
  Object.keys(por).forEach(fid => { tot += c.respostas[fid].frete || 0; });
  return { tot, por };
}
export function gerarPedidos(c, esc) {
  const { por } = totalEscolha(c, esc);
  const novos = Object.keys(por).map(fid => {
    const itens = c.itens.filter(i => esc[i.pid] === fid).map(i => ({ pid: i.pid, nome: prod(i.pid).nome, qtd: i.qtd, preco: c.respostas[fid].itens[i.pid].preco }));
    itens.forEach(i => { prod(i.pid).emPedido += i.qtd; });
    return { id: 'PC' + (D.pedidos.length + 2041 + Math.floor(Math.random() * 9)), cot: c.id, fid, t: Date.now(), itens, total: por[fid] + (c.respostas[fid].frete || 0), prazo: c.respostas[fid].prazo, pagamento: c.respostas[fid].pagamento, status: 'enviado' };
  });
  D.pedidos.unshift(...novos);
  c.status = 'fechada'; c.escolha = esc;
  salvar(); avisar('pedido');
  return novos;
}
export function receberPedido(pid) {
  const pe = D.pedidos.find(p => p.id === pid);
  pe.itens.forEach(i => { const p = prod(i.pid); p.estSis += i.qtd; p.estReal += i.qtd; p.emPedido = Math.max(0, p.emPedido - i.qtd); p.custo = i.preco; });
  pe.status = 'recebido'; pe.recebidoEm = Date.now();
  salvar(); avisar('pedido');
}

// ── área de venda: falta na gôndola pelo ritmo do caixa ──
/** Ritmo do caixa inteiro: itens por minuto nos últimos 10 min x na hora anterior. */
export function ritmoLoja(agora = Date.now()) {
  const r = D.ritmo || [];
  const agoraM = r.filter(x => x.t > agora - 10 * MIN).length / 10;
  const ini = r.length ? r[0].t : agora;
  const refMin = Math.max(1, Math.min(60, (agora - 10 * MIN - ini) / MIN));
  const normal = r.filter(x => x.t > agora - 10 * MIN - refMin * MIN && x.t <= agora - 10 * MIN).length / refMin;
  return { agora: agoraM, normal, queda: normal ? Math.max(0, 1 - agoraM / normal) : 0 };
}
/** Últimos 90 min de um produto em blocos de 5 min (para o mini gráfico). */
export function ritmoProduto(pid, agora = Date.now()) {
  const b = Array(18).fill(0);
  (D.ritmo || []).forEach(x => { if (x.p !== pid) return; const k = 17 - Math.floor((agora - x.t) / (5 * MIN)); if (k >= 0 && k < 18) b[k]++; });
  return b;
}
const tempoTxt = (ms) => { const m = Math.round(ms / MIN); return m < 60 ? m + ' min' : m < 48 * 60 ? (Math.round(m / 6) / 10).toLocaleString('pt-BR') + ' h' : Math.round(m / 1440) + ' dias'; };

/** Produto que vinha vendendo e parou.
 *  A conta NÃO é "quantos minutos sem vender": é "quantos itens a loja passou no caixa desde a
 *  última venda dele". Se tem fila ou o caixa travou, a loja toda vende menos e o esperado cai
 *  junto, então fila não vira alerta de falta. Só alerta quando a chance de ser acaso é < 1%. */
export function faltasGondola(agora = Date.now()) {
  const r = D.ritmo || []; if (!r.length) return [];
  const ini = r[0].t, totVd = D.produtos.reduce((a, p) => a + p.vd, 0);
  const out = [];
  D.produtos.forEach(p => {
    const desde = Math.max(p.ultVenda || 0, D.area.ok?.[p.id] || 0);
    const parado = agora - desde;
    if (parado < 8 * MIN) return;
    let esperado, ritmo;
    if (desde - 20 * MIN >= ini) {
      const refIni = Math.max(ini, desde - 60 * MIN);
      const lojaRef = r.filter(x => x.t > refIni && x.t <= desde).length;
      // tira a última venda: a janela termina nela, contá-la inflaria o ritmo
      const prodRef = r.filter(x => x.t > refIni && x.t <= desde && x.p === p.id).length - 1;
      const lojaDepois = r.filter(x => x.t > desde).length;
      const fatia = prodRef >= 5 && lojaRef ? prodRef / lojaRef : (p.oferta ? .07 : p.vd / totVd);
      esperado = fatia * lojaDepois;
      const min = (desde - refIni) / MIN;
      ritmo = prodRef >= 5 ? (min / prodRef <= 1.5 ? `1 por minuto` : `1 a cada ${Math.round(min / prodRef)} min`) : `${p.vd} por dia`;
    } else {
      // parado há mais tempo que o histórico do caixa: usa a média do dia e as horas de loja aberta
      const horasAbertas = Math.min(parado / H, 999) * 14 / 24;
      esperado = p.vd * horasAbertas / 14;
      ritmo = `${p.vd} por dia`;
    }
    if (esperado < 6) return; // < 0,3% de chance de ser acaso (são dezenas de produtos olhados o tempo todo)
    const temSis = p.estSis > 0;
    out.push({ id: 'falta-' + p.id, pid: p.id, cor: p.cor, tipo: 'falta', grav: esperado >= 10 ? 3 : 2, oferta: !!p.oferta,
      esperado, chance: Math.exp(-esperado), parado, ritmo, temSis,
      titulo: temSis ? 'Provável falta na gôndola' : 'Acabou também no sistema',
      texto: `${p.nome}: vendia ${ritmo}${p.oferta ? ' (em oferta)' : ''} e não vende há ${tempoTxt(parado)}. ${temSis ? `Sistema mostra ${fmtSis(p, p.estSis)}: deve estar no depósito.` : 'Sistema também está zerado: precisa comprar.'}`,
      perda: Math.round(esperado) * p.preco });
  });
  return out.sort((a, b) => (b.oferta - a.oferta) || b.esperado * (b.perda || 1) - a.esperado * (a.perda || 1));
}
/** Alertas da área de venda (usado no menu e no Painel). */
export function alertasArea() {
  const f = faltasGondola();
  const rl = ritmoLoja();
  const fila = rl.normal >= 3 && rl.queda >= .5 ? [{ id: 'fila', tipo: 'fila', grav: 2, cor: 0, titulo: 'Caixa vendendo bem abaixo do normal',
    texto: `${Math.round(rl.queda * 100)}% menos itens por minuto nos últimos 10 min. Pode ser fila ou caixa parado. Os alertas de falta já levam isso em conta.` }] : [];
  return [...fila, ...f];
}
/** "Já repus" / "não é falta": o relógio do produto recomeça agora. */
export function resolverAlerta(id) {
  const pid = id.replace('falta-', ''); const p = prod(pid);
  (D.area.ok ||= {})[pid] = Date.now();
  if (p) p.gondolaVazia = false;
  salvar(); avisar('area');
}

/** Quantidade (sempre guardada na menor unidade) escrita como está no sistema de gestão. */
export const fmtSis = (p, q) => {
  if (p.unSis !== 'CX') return fmtQ(q, p.un);
  const cx = q / p.cx;
  return (Math.round(cx * 100) / 100).toLocaleString('pt-BR') + ' cx';
};
/** Caixas fechadas + soltas, ex.: "20 cx + 5 un". */
export const fmtCx = (p, q) => {
  if (p.cx <= 1 || p.un !== 'UN') return fmtQ(q, p.un);
  const c = Math.floor(q / p.cx), r = Math.round(q - c * p.cx);
  return [c ? `${c} cx` : '', r || !c ? `${r} un` : ''].filter(Boolean).join(' + ');
};
export const fmtQ = (q, un) => un === 'KG' ? (Math.round(q * 10) / 10).toLocaleString('pt-BR') + ' kg' : Math.round(q).toLocaleString('pt-BR') + (un === 'DZ' ? ' dz' : ' un');

// ── vagas ──
export function notaCandidato(c) {
  const v = D.vagas.find(x => x.id === c.vaga);
  let n = 50;
  const exp = (c.exp || '').toLowerCase();
  if (/supermercado|atacado|reposi|caixa|estoqu/.test(exp)) n += 22;
  const anos = parseFloat((exp.match(/(\d+)\s*ano/) || [])[1] || 0);
  n += Math.min(15, anos * 5);
  if (/sem experi|primeiro emprego/.test(exp)) n -= 8;
  const disp = (c.disp || '').toLowerCase();
  const turno = (v?.turno || '').toLowerCase();
  if (/qualquer/.test(disp)) n += 10;
  else if ((turno.includes('manhã') && disp.includes('manhã')) || (turno.includes('tarde') && disp.includes('tarde'))) n += 10;
  if (/sem s[aá]bado/.test(disp)) n -= 12;
  return Math.max(10, Math.min(98, Math.round(n)));
}
export function textoVaga(v, loja = D.loja) {
  return `🛒 *VAGA ABERTA — ${v.cargo.toUpperCase()}*\n${loja.nome} · ${loja.cidade}\n\n⏰ ${v.turno}\n💰 ${v.salario}\n📍 ${loja.endereco}\n\n✅ ${v.requisitos}\n\nQuer trabalhar com a gente? Candidate-se em 1 minuto pelo link 👇\n${linkVaga(v.id)}\n\n#vagas #emprego #${normalTag(loja.cidade)} #supermercado`;
}
const normalTag = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').toLowerCase();
export const base = () => location.href.split('#')[0];
export const linkVaga = (id) => `${base()}#/vaga/${id}`;
export const linkCotacao = (cid, fid) => `${base()}#/cotar/${cid}/${fid}`;

export { avisar, DIA, H, MIN };
