// Cada algoritmo é um gerador: ordena o vetor recebido no próprio lugar e,
// a cada operação, emite um evento para a animação:
//   { tipo: 'comparar', i, j }   comparou as posições i e j
//   { tipo: 'trocar',   i, j }   trocou as posições i e j (já trocadas no vetor)
//   { tipo: 'escrever', i }      escreveu um valor na posição i (já escrito)

function trocar(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

function* bubbleSort(a) {
  const n = a.length;
  for (let fim = n - 1; fim > 0; fim--) {
    let trocou = false;
    for (let j = 0; j < fim; j++) {
      yield { tipo: 'comparar', i: j, j: j + 1 };
      if (a[j] > a[j + 1]) {
        trocar(a, j, j + 1);
        trocou = true;
        yield { tipo: 'trocar', i: j, j: j + 1 };
      }
    }
    if (!trocou) return; // já está ordenado: para mais cedo
  }
}

function* selectionSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let menor = i;
    for (let j = i + 1; j < n; j++) {
      yield { tipo: 'comparar', i: menor, j };
      if (a[j] < a[menor]) menor = j;
    }
    if (menor !== i) {
      trocar(a, i, menor);
      yield { tipo: 'trocar', i, j: menor };
    }
  }
}

function* insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    for (let j = i; j > 0; j--) {
      yield { tipo: 'comparar', i: j - 1, j };
      if (a[j - 1] <= a[j]) break;
      trocar(a, j - 1, j);
      yield { tipo: 'trocar', i: j - 1, j };
    }
  }
}

function* mergeSort(a, ini = 0, fim = a.length - 1) {
  if (ini >= fim) return;
  const meio = Math.floor((ini + fim) / 2);
  yield* mergeSort(a, ini, meio);
  yield* mergeSort(a, meio + 1, fim);

  const aux = a.slice(ini, fim + 1);
  let i = ini;
  let j = meio + 1;
  for (let k = ini; k <= fim; k++) {
    if (i > meio) {
      a[k] = aux[j++ - ini];
    } else if (j > fim) {
      a[k] = aux[i++ - ini];
    } else {
      yield { tipo: 'comparar', i, j };
      // "<=" mantém a ordem dos iguais: é isso que torna o merge sort estável
      a[k] = aux[i - ini] <= aux[j - ini] ? aux[i++ - ini] : aux[j++ - ini];
    }
    yield { tipo: 'escrever', i: k };
  }
}

function* quickSort(a, ini = 0, fim = a.length - 1) {
  if (ini >= fim) return;
  // Partição de Lomuto: o último elemento é o pivô
  let p = ini;
  for (let j = ini; j < fim; j++) {
    yield { tipo: 'comparar', i: j, j: fim };
    if (a[j] < a[fim]) {
      if (p !== j) {
        trocar(a, p, j);
        yield { tipo: 'trocar', i: p, j };
      }
      p++;
    }
  }
  if (p !== fim) {
    trocar(a, p, fim);
    yield { tipo: 'trocar', i: p, j: fim };
  }
  yield* quickSort(a, ini, p - 1);
  yield* quickSort(a, p + 1, fim);
}

function* heapSort(a) {
  const n = a.length;

  function* descer(i, tamanho) {
    while (true) {
      const esq = 2 * i + 1;
      const dir = esq + 1;
      let maior = i;
      if (esq < tamanho) {
        yield { tipo: 'comparar', i: esq, j: maior };
        if (a[esq] > a[maior]) maior = esq;
      }
      if (dir < tamanho) {
        yield { tipo: 'comparar', i: dir, j: maior };
        if (a[dir] > a[maior]) maior = dir;
      }
      if (maior === i) return;
      trocar(a, i, maior);
      yield { tipo: 'trocar', i, j: maior };
      i = maior;
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) yield* descer(i, n);
  for (let fim = n - 1; fim > 0; fim--) {
    trocar(a, 0, fim);
    yield { tipo: 'trocar', i: 0, j: fim };
    yield* descer(0, fim);
  }
}

export const ALGORITMOS = {
  bubble: {
    nome: 'Bubble Sort',
    melhor: 'O(n)', medio: 'O(n²)', pior: 'O(n²)', espaco: 'O(1)', estavel: true,
    descricao: 'Percorre o vetor várias vezes trocando vizinhos fora de ordem. A cada passada, o maior elemento restante "borbulha" até o fim. Para mais cedo se uma passada não fizer nenhuma troca.',
    gerar: bubbleSort,
  },
  selection: {
    nome: 'Selection Sort',
    melhor: 'O(n²)', medio: 'O(n²)', pior: 'O(n²)', espaco: 'O(1)', estavel: false,
    descricao: 'Procura o menor elemento da parte não ordenada e o coloca na próxima posição. Faz poucas trocas (no máximo n − 1), mas sempre compara tudo, mesmo se o vetor já estiver ordenado.',
    gerar: selectionSort,
  },
  insertion: {
    nome: 'Insertion Sort',
    melhor: 'O(n)', medio: 'O(n²)', pior: 'O(n²)', espaco: 'O(1)', estavel: true,
    descricao: 'Como organizar cartas na mão: pega cada elemento e o desliza para trás até a posição certa. Muito rápido em vetores quase ordenados.',
    gerar: insertionSort,
  },
  merge: {
    nome: 'Merge Sort',
    melhor: 'O(n log n)', medio: 'O(n log n)', pior: 'O(n log n)', espaco: 'O(n)', estavel: true,
    descricao: 'Divide o vetor ao meio até sobrarem pedaços de 1 elemento e depois intercala os pedaços já ordenados. Tempo garantido de O(n log n), ao custo de memória extra.',
    gerar: (a) => mergeSort(a),
  },
  quick: {
    nome: 'Quick Sort',
    melhor: 'O(n log n)', medio: 'O(n log n)', pior: 'O(n²)', espaco: 'O(log n)', estavel: false,
    descricao: 'Escolhe um pivô (aqui, o último elemento), coloca os menores à esquerda e os maiores à direita, e repete em cada lado. Muito rápido na prática, mas o pior caso aparece com vetores já ordenados ou invertidos. Teste com esses cenários!',
    gerar: (a) => quickSort(a),
  },
  heap: {
    nome: 'Heap Sort',
    melhor: 'O(n log n)', medio: 'O(n log n)', pior: 'O(n log n)', espaco: 'O(1)', estavel: false,
    descricao: 'Organiza o vetor como um heap máximo (árvore binária em que o pai é maior que os filhos) e retira o maior elemento repetidamente, colocando-o no fim. O(n log n) garantido sem memória extra.',
    gerar: heapSort,
  },
};

// ---------- Geradores de vetores de entrada ----------

function embaralhar(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    trocar(a, i, j);
  }
  return a;
}

const sequencia = (n) => Array.from({ length: n }, (_, i) => i + 1);

export const CENARIOS = {
  aleatorio: { nome: 'Aleatório', gerar: (n) => embaralhar(sequencia(n)) },
  quaseOrdenado: {
    nome: 'Quase ordenado',
    gerar: (n) => {
      const a = sequencia(n);
      if (n < 2) return a;
      for (let k = 0; k < Math.max(1, Math.floor(n / 15)); k++) {
        const i = Math.floor(Math.random() * (n - 1));
        trocar(a, i, i + 1);
      }
      return a;
    },
  },
  invertido: { nome: 'Invertido', gerar: (n) => sequencia(n).reverse() },
  poucosValores: {
    nome: 'Poucos valores distintos',
    gerar: (n) => Array.from({ length: n }, () => (1 + Math.floor(Math.random() * 5)) * Math.ceil(n / 5)),
  },
};
