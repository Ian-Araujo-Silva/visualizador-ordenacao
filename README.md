# 📊 Visualizador de Algoritmos de Ordenação

[![Testes](https://github.com/Ian-Araujo-Silva/visualizador-ordenacao/actions/workflows/testes.yml/badge.svg)](https://github.com/Ian-Araujo-Silva/visualizador-ordenacao/actions/workflows/testes.yml)

### 👉 [Abrir o visualizador](https://ian-araujo-silva.github.io/visualizador-ordenacao/)

Um site para ver os algoritmos de ordenação funcionando passo a passo: cada comparação e cada troca aparecem na tela, com contadores de operações e a complexidade de cada algoritmo.

## Funcionalidades

- **6 algoritmos:** Bubble, Selection, Insertion, Merge, Quick e Heap Sort
- **Modo Visualizar:** acompanhe um algoritmo de cada vez, com velocidade ajustável ou passo a passo
- **Modo Corrida:** os seis ordenam o **mesmo vetor** lado a lado; quem precisar de menos operações chega primeiro
- **4 tipos de entrada:** aleatória, quase ordenada, invertida e com poucos valores distintos. Dá para ver, por exemplo, o Insertion Sort vencer no vetor quase ordenado e o Quick Sort cair para O(n²) no invertido
- Contadores de comparações e trocas, e uma tabela de complexidade para cada algoritmo

## Como funciona

Cada algoritmo em [`js/algoritmos.js`](js/algoritmos.js) é uma **função geradora** (`function*`). Ele ordena o vetor normalmente, mas a cada operação faz um `yield` avisando o que aconteceu:

```js
yield { tipo: 'comparar', i: j, j: j + 1 };
```

A animação chama `next()` no gerador quantas vezes a velocidade permitir por quadro e desenha as barras em um `<canvas>`. Assim o código de cada algoritmo continua parecido com o da sala de aula, sem misturar lógica de desenho.

## Estrutura

```
index.html
css/style.css
js/
├── algoritmos.js     os 6 algoritmos (geradores) e os tipos de entrada
├── visualizador.js   desenha um vetor no canvas e executa um algoritmo
└── app.js            controles, modo Visualizar e modo Corrida
tests/
└── algoritmos.test.mjs
```

HTML, CSS e JavaScript puros, sem frameworks e sem etapa de build.

## Rodando localmente

Como o site usa módulos JavaScript, ele precisa de um servidor local, e não funciona abrindo o arquivo direto:

```bash
python -m http.server 8000
# e abra http://localhost:8000
```

## Testes

Requer Node.js 18+:

```bash
npm test
```

Os testes conferem que os 6 algoritmos ordenam corretamente vetores vazios, repetidos, negativos, ordenados, invertidos e centenas de vetores aleatórios. Eles rodam automaticamente no GitHub Actions a cada push.
