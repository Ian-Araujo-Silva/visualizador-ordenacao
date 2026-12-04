import { ALGORITMOS } from './algoritmos.js';

const CORES = {
  barra: '#1f9fc4',
  comparar: '#ffd166',
  trocar: '#ff5d8f',
  escrever: '#c792ea',
  ordenado: '#3ddc97',
};

/** Desenha um vetor em um <canvas> e executa um algoritmo passo a passo. */
export class Visualizador {
  constructor(canvas, chaveAlgoritmo) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.chave = chaveAlgoritmo;
    this.vetor = [];
    new ResizeObserver(() => this.desenhar()).observe(canvas);
  }

  /** Começa de novo com uma cópia do vetor dado. */
  carregar(valores) {
    this.vetor = [...valores];
    this.max = Math.max(1, ...this.vetor);
    this.gerador = ALGORITMOS[this.chave].gerar(this.vetor);
    this.comparacoes = 0;
    this.movimentos = 0;
    this.terminado = this.vetor.length < 2;
    this.destaque = null;
    this.desenhar();
  }

  get operacoes() {
    return this.comparacoes + this.movimentos;
  }

  /** Executa uma operação do algoritmo. Retorna false quando terminou. */
  passo() {
    if (this.terminado) return false;
    const { value: ev, done } = this.gerador.next();
    if (done) {
      this.terminado = true;
      this.destaque = null;
      return false;
    }
    if (ev.tipo === 'comparar') this.comparacoes++;
    else this.movimentos++;
    this.destaque = ev;
    return true;
  }

  desenhar() {
    const { canvas, ctx } = this;
    const dpr = window.devicePixelRatio || 1;
    const largura = canvas.clientWidth;
    const altura = canvas.clientHeight;
    if (canvas.width !== Math.round(largura * dpr) || canvas.height !== Math.round(altura * dpr)) {
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, largura, altura);

    const n = this.vetor.length;
    if (!n) return;
    const larguraBarra = largura / n;
    const espaco = larguraBarra > 4 ? 1 : 0;
    const d = this.destaque;

    for (let k = 0; k < n; k++) {
      let cor = this.terminado ? CORES.ordenado : CORES.barra;
      if (d && (k === d.i || (d.tipo !== 'escrever' && k === d.j))) cor = CORES[d.tipo];
      const h = (this.vetor[k] / this.max) * (altura - 4);
      ctx.fillStyle = cor;
      ctx.fillRect(k * larguraBarra, altura - h, larguraBarra - espaco, h);
    }
  }
}
