import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALGORITMOS, CENARIOS } from '../js/algoritmos.js';

function executar(chave, entrada) {
  const a = [...entrada];
  const eventos = [];
  for (const ev of ALGORITMOS[chave].gerar(a)) eventos.push(ev);
  return { a, eventos };
}

const casos = {
  vazio: [],
  'um elemento': [7],
  'dois elementos': [2, 1],
  ordenado: [1, 2, 3, 4, 5, 6, 7, 8],
  invertido: [8, 7, 6, 5, 4, 3, 2, 1],
  repetidos: [3, 1, 3, 2, 1, 3, 2, 2, 1],
  negativos: [0, -5, 12, -1, 7, -5, 3],
};

for (const chave of Object.keys(ALGORITMOS)) {
  test(`${ALGORITMOS[chave].nome} ordena casos especiais`, () => {
    for (const [nome, entrada] of Object.entries(casos)) {
      const esperado = [...entrada].sort((x, y) => x - y);
      assert.deepEqual(executar(chave, entrada).a, esperado, nome);
    }
  });

  test(`${ALGORITMOS[chave].nome} ordena vetores aleatórios de todos os cenários`, () => {
    for (const cenario of Object.values(CENARIOS)) {
      for (let rodada = 0; rodada < 20; rodada++) {
        const entrada = cenario.gerar(1 + Math.floor(Math.random() * 120));
        const esperado = [...entrada].sort((x, y) => x - y);
        assert.deepEqual(executar(chave, entrada).a, esperado, cenario.nome);
      }
    }
  });

  test(`${ALGORITMOS[chave].nome} só emite eventos válidos`, () => {
    const entrada = CENARIOS.aleatorio.gerar(50);
    for (const ev of executar(chave, entrada).eventos) {
      assert.ok(['comparar', 'trocar', 'escrever'].includes(ev.tipo), ev.tipo);
      assert.ok(ev.i >= 0 && ev.i < 50);
      if (ev.tipo !== 'escrever') assert.ok(ev.j >= 0 && ev.j < 50);
    }
  });
}

test('Bubble e Insertion fazem O(n) comparações em vetor já ordenado', () => {
  const ordenado = Array.from({ length: 100 }, (_, i) => i);
  for (const chave of ['bubble', 'insertion']) {
    const comparacoes = executar(chave, ordenado).eventos.filter((e) => e.tipo === 'comparar').length;
    assert.equal(comparacoes, 99, chave);
  }
});

test('os cenários geram vetores do tamanho pedido', () => {
  for (const cenario of Object.values(CENARIOS)) {
    for (const n of [1, 2, 37]) assert.equal(cenario.gerar(n).length, n, cenario.nome);
  }
});
