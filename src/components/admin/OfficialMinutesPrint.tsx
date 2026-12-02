import React from 'react';
import { ConfigEvento, Criterio, Jurado, TeamRankingEntry } from '../../types';
import { formatScore } from '../../utils/scoring';

interface OfficialMinutesPrintProps {
  config: ConfigEvento;
  ranking: TeamRankingEntry[];
  jurados: Jurado[];
  criterios: Criterio[];
}

export const OfficialMinutesPrint: React.FC<OfficialMinutesPrintProps> = ({
  config,
  ranking,
  jurados,
  criterios,
}) => {
  const sortedCriterios = [...criterios].sort((a, b) => a.ordem - b.ordem);
  const dataEmissao = new Date().toLocaleString('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  return (
    <div className="print-only bg-white text-slate-900">
      {/* Cabeçalho Institucional da Ata */}
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs font-bold tracking-wider text-slate-600 uppercase">
            Ata Oficial de Apuração e Classificação
          </div>
          <div className="text-xs text-slate-600">Emitida em: {dataEmissao}</div>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-950">
          {config.titulo}
        </h1>
        <p className="text-sm font-semibold text-emerald-800">
          {config.subtitulo}
        </p>
      </div>

      {/* Resumo das Regras */}
      <div className="mt-4 rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
        <strong>Critérios de Apuração:</strong> Cada jurado avaliou as equipes
        na escala de 0 a 10 nos {sortedCriterios.length} critérios oficiais. A
        Nota Final de cada equipe corresponde à média aritmética das notas
        individuais atribuídas pelos jurados votantes. Em caso de empate na
        média final, aplicam-se sucessivamente: 1º maior média em{' '}
        <em>Aderência ao desafio</em>; 2º maior média em{' '}
        <em>Viabilidade técnica</em>.
      </div>

      {/* Tabela Oficial de Classificação */}
      <h2 className="mt-6 mb-2 text-sm font-bold tracking-wide text-slate-900 uppercase">
        1. Classificação Final Oficial
      </h2>
      <table className="w-full border-collapse border border-slate-400 text-xs">
        <thead>
          <tr className="bg-slate-200 text-slate-900">
            <th className="border border-slate-400 px-2 py-1.5 text-center">
              Pos.
            </th>
            <th className="border border-slate-400 px-2 py-1.5 text-left">
              Equipe / Projeto
            </th>
            <th className="border border-slate-400 px-2 py-1.5 text-center">
              Votos
            </th>
            <th className="border border-slate-400 px-2 py-1.5 text-center">
              Desemp. C1
            </th>
            <th className="border border-slate-400 px-2 py-1.5 text-center">
              Desemp. C6
            </th>
            <th className="border border-slate-400 px-2 py-1.5 text-right">
              Média Final
            </th>
          </tr>
        </thead>
        <tbody>
          {ranking.map((entry) => (
            <tr key={entry.equipe.id}>
              <td className="border border-slate-400 px-2 py-1.5 text-center font-bold">
                {entry.posicao}º
              </td>
              <td className="border border-slate-400 px-2 py-1.5">
                <div className="font-bold text-slate-950">
                  {entry.equipe.nome}
                </div>
                <div className="text-[11px] text-slate-700">
                  {entry.equipe.projeto}
                </div>
                {entry.equipe.integrantes && (
                  <div className="text-[10px] text-slate-600">
                    Integrantes: {entry.equipe.integrantes}
                  </div>
                )}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center font-mono">
                {entry.totalVotos}/{entry.totalJurados}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center font-mono">
                {formatScore(entry.desempateCrit1)}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center font-mono">
                {formatScore(entry.desempateCrit6)}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-right font-mono text-sm font-extrabold">
                {formatScore(entry.mediaFinal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Matriz de Notas por Jurado */}
      {jurados.length > 0 && ranking.length > 0 && (
        <>
          <h2 className="mt-6 mb-2 text-sm font-bold tracking-wide text-slate-900 uppercase">
            2. Matriz de Notas Individuais da Banca
          </h2>
          <table className="w-full border-collapse border border-slate-400 text-[11px]">
            <thead>
              <tr className="bg-slate-200 text-slate-900">
                <th className="border border-slate-400 px-2 py-1 text-left">
                  Equipe
                </th>
                {jurados.map((j) => (
                  <th
                    key={j.id}
                    className="border border-slate-400 px-2 py-1 text-center"
                  >
                    {j.nome}
                  </th>
                ))}
                <th className="border border-slate-400 px-2 py-1 text-right">
                  Média Final
                </th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((entry) => (
                <tr key={entry.equipe.id}>
                  <td className="border border-slate-400 px-2 py-1 font-semibold">
                    {entry.posicao}º {entry.equipe.nome}
                  </td>
                  {jurados.map((j) => (
                    <td
                      key={j.id}
                      className="border border-slate-400 px-2 py-1 text-center font-mono"
                    >
                      {formatScore(entry.notasPorJurado[j.id])}
                    </td>
                  ))}
                  <td className="border border-slate-400 px-2 py-1 text-right font-mono font-bold">
                    {formatScore(entry.mediaFinal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* Assinaturas da Banca */}
      <div className="mt-8 break-inside-avoid">
        <h2 className="mb-4 text-sm font-bold tracking-wide text-slate-900 uppercase">
          3. Assinaturas da Banca Avaliadora e Organização
        </h2>
        <p className="mb-6 text-xs text-slate-700">
          E, para constar, lavrou-se a presente Ata Oficial de Apuração, que vai
          assinada pelos membros da banca avaliadora e representantes da
          organização do evento.
        </p>

        <div className="grid grid-cols-2 gap-x-10 gap-y-10 pt-4">
          {jurados.map((j) => (
            <div key={j.id} className="text-center">
              <div className="border-t border-slate-700 pt-1.5 text-xs font-bold text-slate-900">
                {j.nome}
              </div>
              <div className="text-[11px] text-slate-600">
                Jurado — {j.instituicao}
              </div>
            </div>
          ))}

          <div className="text-center">
            <div className="border-t border-slate-700 pt-1.5 text-xs font-bold text-slate-900">
              Representante Góes Agricultura
            </div>
            <div className="text-[11px] text-slate-600">
              Organização / Empresa Parceira
            </div>
          </div>

          <div className="text-center">
            <div className="border-t border-slate-700 pt-1.5 text-xs font-bold text-slate-900">
              Coordenação Fatec Capão Bonito
            </div>
            <div className="text-[11px] text-slate-600">
              Organização / Instituição de Ensino
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
