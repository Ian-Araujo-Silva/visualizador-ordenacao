import { ALGORITMOS, CENARIOS } from './algoritmos.js';
import { Visualizador } from './visualizador.js';

const $ = (sel) => document.querySelector(sel);

// ---------- Controles compartilhados ----------

const controles = {
  tamanho: $('#tamanho'),
  velocidade: $('#velocidade'),
  cenario: $('#cenario'),
  algoritmo: $('#algoritmo'),
};

for (const [chave, alg] of Object.entries(ALGORITMOS)) controles.algoritmo.add(new Option(alg.nome, chave));
for (const [chave, c] of Object.entries(CENARIOS)) controles.cenario.add(new Option(c.nome, chave));

/** Operações por segundo, em escala exponencial: o controle vai de lento (2/s) a muito rápido (~5800/s). */
const opsPorSegundo = () => Math.round(2 ** (controles.velocidade.value / 8));

function atualizarRotulos() {
  $('#rotulo-tamanho').textContent = controles.tamanho.value;
  $('#rotulo-velocidade').textContent = `${opsPorSegundo()} op/s`;
}

const novoVetor = () => CENARIOS[controles.cenario.value].gerar(Number(controles.tamanho.value));

// ---------- Laço de animação ----------

let rodando = false;
let acumulado = 0;
let ultimoQuadro = 0;
let modo = 'visualizar';

function quadro(agora) {
  if (!rodando) return;
  const dt = Math.min(100, agora - ultimoQuadro);
  ultimoQuadro = agora;
  acumulado = Math.min(acumulado + (opsPorSegundo() * dt) / 1000, 5000);

  let algumAtivo = false;
  while (acumulado >= 1) {
    acumulado--;
    algumAtivo = avancar();
    if (!algumAtivo) break;
  }
  redesenhar();
  if (algumAtivo) requestAnimationFrame(quadro);
  else parar();
}

function iniciar() {
  if (rodando) return;
  if (terminouTudo()) modo === 'visualizar' ? reiniciarSolo(false) : reiniciarCorrida(false);
  rodando = true;
  ultimoQuadro = performance.now();
  acumulado = 1;
  atualizarBotao();
  requestAnimationFrame(quadro);
}

function parar() {
  rodando = false;
  atualizarBotao();
}

function atualizarBotao() {
  const botao = modo === 'visualizar' ? $('#btn-iniciar') : $('#btn-corrida');
  botao.textContent = rodando ? '⏸ Pausar' : terminouTudo() ? '↺ Repetir' : '▶ Iniciar';
}

const avancar = () => (modo === 'visualizar' ? avancarSolo() : avancarCorrida());
const terminouTudo = () => (modo === 'visualizar' ? solo.terminado : corredores.every((c) => c.terminado));
const redesenhar = () => (modo === 'visualizar' ? redesenharSolo() : redesenharCorrida());

// ---------- Modo "Visualizar" ----------

const solo = new Visualizador($('#canvas-solo'), controles.algoritmo.value);
let inicioSolo = 0;

function reiniciarSolo(novo = true) {
  parar();
  solo.chave = controles.algoritmo.value;
  if (novo || !solo.original) solo.original = novoVetor();
  solo.carregar(solo.original);
  inicioSolo = 0;
  mostrarInfo();
  redesenharSolo();
  atualizarBotao();
}

function avancarSolo() {
  if (!inicioSolo) inicioSolo = performance.now();
  return solo.passo();
}

function redesenharSolo() {
  solo.desenhar();
  $('#stat-comparacoes').textContent = solo.comparacoes.toLocaleString('pt-BR');
  $('#stat-movimentos').textContent = solo.movimentos.toLocaleString('pt-BR');
  $('#stat-total').textContent = solo.operacoes.toLocaleString('pt-BR');
}

function mostrarInfo() {
  const a = ALGORITMOS[controles.algoritmo.value];
  $('#info-nome').textContent = a.nome;
  $('#info-descricao').textContent = a.descricao;
  $('#info-melhor').textContent = a.melhor;
  $('#info-medio').textContent = a.medio;
  $('#info-pior').textContent = a.pior;
  $('#info-espaco').textContent = a.espaco;
  $('#info-estavel').textContent = a.estavel ? 'Sim' : 'Não';
}

$('#btn-iniciar').addEventListener('click', () => (rodando ? parar() : iniciar()));
$('#btn-passo').addEventListener('click', () => {
  parar();
  avancarSolo();
  redesenharSolo();
  atualizarBotao();
});
$('#btn-embaralhar').addEventListener('click', () => (modo === 'visualizar' ? reiniciarSolo() : reiniciarCorrida()));
controles.algoritmo.addEventListener('change', () => reiniciarSolo(false));

// ---------- Modo "Corrida" ----------

const grade = $('#grade-corrida');
const corredores = Object.keys(ALGORITMOS).map((chave) => {
  const cartao = document.createElement('div');
  cartao.className = 'corredor';
  cartao.innerHTML = `
    <div class="corredor-topo">
      <span class="corredor-nome">${ALGORITMOS[chave].nome}</span>
      <span class="corredor-posicao"></span>
    </div>
    <canvas></canvas>
    <div class="corredor-ops"><span>0</span> operações</div>`;
  grade.appendChild(cartao);
  const v = new Visualizador(cartao.querySelector('canvas'), chave);
  v.cartao = cartao;
  return v;
});
let chegada = [];
let vetorCorrida = [];

function reiniciarCorrida(novo = true) {
  parar();
  if (novo || !vetorCorrida.length) vetorCorrida = novoVetor();
  chegada = [];
  for (const c of corredores) {
    c.carregar(vetorCorrida);
    c.cartao.classList.remove('vencedor');
    c.cartao.querySelector('.corredor-posicao').textContent = '';
  }
  redesenharCorrida();
  $('#ranking').innerHTML = '<li class="vazio">Aperte Iniciar para ver quem termina primeiro.</li>';
  atualizarBotao();
}

function avancarCorrida() {
  let algum = false;
  for (const c of corredores) {
    if (c.terminado) continue;
    if (c.passo()) algum = true;
    else registrarChegada(c);
  }
  return algum || corredores.some((c) => !c.terminado);
}

function registrarChegada(c) {
  if (chegada.includes(c)) return;
  chegada.push(c);
  const pos = chegada.length;
  c.cartao.querySelector('.corredor-posicao').textContent = `${pos}º`;
  if (pos === 1) c.cartao.classList.add('vencedor');
  const li = document.createElement('li');
  li.innerHTML = `<b>${pos}º</b> ${ALGORITMOS[c.chave].nome} <span>${c.operacoes.toLocaleString('pt-BR')} operações</span>`;
  const lista = $('#ranking');
  lista.querySelector('.vazio')?.remove();
  lista.appendChild(li);
}

function redesenharCorrida() {
  for (const c of corredores) {
    c.desenhar();
    c.cartao.querySelector('.corredor-ops span').textContent = c.operacoes.toLocaleString('pt-BR');
  }
}

$('#btn-corrida').addEventListener('click', () => (rodando ? parar() : iniciar()));

// ---------- Abas, atalhos e início ----------

for (const aba of document.querySelectorAll('.aba')) {
  aba.addEventListener('click', () => {
    parar();
    modo = aba.dataset.modo;
    for (const a of document.querySelectorAll('.aba')) a.classList.toggle('ativa', a === aba);
    $('#painel-visualizar').hidden = modo !== 'visualizar';
    $('#painel-corrida').hidden = modo !== 'corrida';
    $('#grupo-algoritmo').hidden = modo !== 'visualizar';
    $('#btn-passo').hidden = modo !== 'visualizar';
    redesenhar();
    atualizarBotao();
  });
}

controles.tamanho.addEventListener('input', () => {
  atualizarRotulos();
  modo === 'visualizar' ? reiniciarSolo() : reiniciarCorrida();
});
controles.cenario.addEventListener('change', () => (modo === 'visualizar' ? reiniciarSolo() : reiniciarCorrida()));
controles.velocidade.addEventListener('input', atualizarRotulos);

document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.target.matches('select, input')) return;
  e.preventDefault();
  rodando ? parar() : iniciar();
});

atualizarRotulos();
reiniciarSolo();
reiniciarCorrida();
