import { Avaliacao, Criterio, Equipe, Jurado, TeamRankingEntry } from '../types';

export function clampScore(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(10, Math.round(value * 100) / 100));
}

export function formatScore(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return value.toFixed(2);
}

/**
 * Calcula a média de um jurado para uma equipe.
 * Quando todos os pesos são iguais (padrão = 1), equivale exatamente à
 * média aritmética simples: (soma das notas) / (quantidade de critérios).
 */
export function calcularMediaJurado(
  notas: Record<string, number>,
  criterios: Criterio[]
): number {
  if (criterios.length === 0) return 0;

  let somaPonderada = 0;
  let somaPesos = 0;

  for (const crit of criterios) {
    const nota = clampScore(notas[crit.id] ?? 0);
    const peso = crit.peso > 0 ? crit.peso : 1;
    somaPonderada += nota * peso;
    somaPesos += peso;
  }

  if (somaPesos === 0) return 0;
  return Math.round((somaPonderada / somaPesos) * 10000) / 10000;
}

function getCriterionAverage(
  avaliacoes: Avaliacao[],
  criterioId: string | undefined
): number | null {
  if (!criterioId || avaliacoes.length === 0) return null;
  let soma = 0;
  let count = 0;
  for (const av of avaliacoes) {
    if (typeof av.notas[criterioId] === 'number') {
      soma += av.notas[criterioId];
      count += 1;
    }
  }
  if (count === 0) return null;
  return soma / count;
}

/**
 * Calcula o ranking completo com desempate oficial:
 * 1) Maior Média Final (média aritmética das médias individuais dos jurados)
 * 2) 1º desempate: Maior média no critério 1 (Aderência ao desafio)
 * 3) 2º desempate: Maior média no critério 6 (Viabilidade técnica)
 */
export function calcularRanking(
  equipes: Equipe[],
  jurados: Jurado[],
  criterios: Criterio[],
  avaliacoes: Avaliacao[]
): TeamRankingEntry[] {
  const sortedCriterios = [...criterios].sort((a, b) => a.ordem - b.ordem);
  const crit1 =
    sortedCriterios.find((c) => c.id === 'crit-1') ?? sortedCriterios[0];
  const crit6 =
    sortedCriterios.find((c) => c.id === 'crit-6') ?? sortedCriterios[5];

  const validJuradoIds = new Set(jurados.map((j) => j.id));

  const entries: TeamRankingEntry[] = equipes.map((equipe) => {
    const teamAvaliacoes = avaliacoes.filter(
      (av) => av.equipeId === equipe.id && validJuradoIds.has(av.juradoId)
    );

    const notasPorJurado: Record<string, number | null> = {};
    for (const j of jurados) {
      const av = teamAvaliacoes.find((a) => a.juradoId === j.id);
      notasPorJurado[j.id] = av
        ? calcularMediaJurado(av.notas, sortedCriterios)
        : null;
    }

    const mediasIndividuais = teamAvaliacoes.map((av) =>
      calcularMediaJurado(av.notas, sortedCriterios)
    );

    const mediaFinal =
      mediasIndividuais.length > 0
        ? mediasIndividuais.reduce((acc, v) => acc + v, 0) /
          mediasIndividuais.length
        : null;

    const mediasPorCriterio: Record<string, number | null> = {};
    for (const c of sortedCriterios) {
      mediasPorCriterio[c.id] = getCriterionAverage(teamAvaliacoes, c.id);
    }

    return {
      posicao: 0,
      equipe,
      mediaFinal,
      totalVotos: teamAvaliacoes.length,
      totalJurados: jurados.length,
      desempateCrit1: getCriterionAverage(teamAvaliacoes, crit1?.id),
      desempateCrit6: getCriterionAverage(teamAvaliacoes, crit6?.id),
      usouDesempate: null,
      notasPorJurado,
      mediasPorCriterio,
      avaliacoes: teamAvaliacoes,
    };
  });

  const EPS = 0.0001;

  entries.sort((a, b) => {
    // Equipes sem votos ficam por último
    if (a.mediaFinal === null && b.mediaFinal === null) {
      return a.equipe.ordem - b.equipe.ordem || a.equipe.nome.localeCompare(b.equipe.nome);
    }
    if (a.mediaFinal === null) return 1;
    if (b.mediaFinal === null) return -1;

    // 1. Média Final
    if (Math.abs(b.mediaFinal - a.mediaFinal) > EPS) {
      return b.mediaFinal - a.mediaFinal;
    }

    // 2. 1º Desempate: Critério 1 (Aderência ao desafio)
    const c1a = a.desempateCrit1 ?? 0;
    const c1b = b.desempateCrit1 ?? 0;
    if (Math.abs(c1b - c1a) > EPS) {
      return c1b - c1a;
    }

    // 3. 2º Desempate: Critério 6 (Viabilidade técnica)
    const c6a = a.desempateCrit6 ?? 0;
    const c6b = b.desempateCrit6 ?? 0;
    if (Math.abs(c6b - c6a) > EPS) {
      return c6b - c6a;
    }

    return a.equipe.nome.localeCompare(b.equipe.nome);
  });

  // Atribui posições e sinaliza uso de critério de desempate
  entries.forEach((entry, index) => {
    entry.posicao = index + 1;
    if (index > 0 && entry.mediaFinal !== null) {
      const prev = entries[index - 1];
      if (
        prev.mediaFinal !== null &&
        Math.abs(prev.mediaFinal - entry.mediaFinal) <= EPS
      ) {
        const c1Diff = Math.abs((prev.desempateCrit1 ?? 0) - (entry.desempateCrit1 ?? 0));
        if (c1Diff > EPS) {
          prev.usouDesempate = prev.usouDesempate ?? 'crit1';
          entry.usouDesempate = 'crit1';
        } else {
          const c6Diff = Math.abs((prev.desempateCrit6 ?? 0) - (entry.desempateCrit6 ?? 0));
          if (c6Diff > EPS) {
            prev.usouDesempate = prev.usouDesempate ?? 'crit6';
            entry.usouDesempate = 'crit6';
          }
        }
      }
    }
  });

  return entries;
}

function escapeCsvCell(value: string): string {
  if (value.includes(';') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportRankingToCSV(
  ranking: TeamRankingEntry[],
  jurados: Jurado[],
  criterios: Criterio[],
  tituloEvento: string
): void {
  const sortedCriterios = [...criterios].sort((a, b) => a.ordem - b.ordem);
  const headers = [
    'Posição',
    'Equipe',
    'Projeto',
    'Integrantes',
    ...jurados.map((j) => `Jurado: ${j.nome}`),
    ...sortedCriterios.map((c) => `Média C${c.ordem}: ${c.titulo}`),
    'Votos Recebidos',
    'Média Final',
  ];

  const rows = ranking.map((entry) => [
    `${entry.posicao}º`,
    entry.equipe.nome,
    entry.equipe.projeto,
    entry.equipe.integrantes,
    ...jurados.map((j) => formatScore(entry.notasPorJurado[j.id])),
    ...sortedCriterios.map((c) => formatScore(entry.mediasPorCriterio[c.id])),
    `${entry.totalVotos}/${entry.totalJurados}`,
    formatScore(entry.mediaFinal),
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(';'))
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = tituloEvento
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');
  const dateStr = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `resultado-${slug}-${dateStr}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
