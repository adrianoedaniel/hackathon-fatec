import React from 'react';
import { MessageSquare, Trophy, Users, X } from 'lucide-react';
import { Criterio, Jurado, TeamRankingEntry } from '../../types';
import { formatScore } from '../../utils/scoring';

interface TeamDetailModalProps {
  entry: TeamRankingEntry | null;
  jurados: Jurado[];
  criterios: Criterio[];
  onClose: () => void;
}

export const TeamDetailModal: React.FC<TeamDetailModalProps> = ({
  entry,
  jurados,
  criterios,
  onClose,
}) => {
  if (!entry) return null;

  const sortedCriterios = [...criterios].sort((a, b) => a.ordem - b.ordem);
  const juradoMap = new Map(jurados.map((j) => [j.id, j]));

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhamento de ${entry.equipe.nome}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                <Trophy className="h-3.5 w-3.5" />
                {entry.posicao}º Lugar
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
                {entry.totalVotos}/{entry.totalJurados} jurados avaliaram
              </span>
            </div>

            <h3 className="mt-2 text-2xl font-extrabold text-white">
              {entry.equipe.nome}
            </h3>
            <p className="text-sm text-emerald-300/90">{entry.equipe.projeto}</p>
            {entry.equipe.integrantes && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Users className="h-3.5 w-3.5 text-slate-500" />
                {entry.equipe.integrantes}
              </p>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-right">
              <div className="text-[10px] font-semibold tracking-wide text-emerald-300 uppercase">
                Média Final
              </div>
              <div className="font-mono text-3xl font-extrabold text-white">
                {formatScore(entry.mediaFinal)}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhamento"
              className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:border-slate-600 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Matriz Critério x Jurado */}
          <div>
            <h4 className="mb-3 text-xs font-bold tracking-wider text-slate-400 uppercase">
              Detalhamento por Critério e Jurado
            </h4>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/90 text-xs text-slate-400">
                    <th className="px-4 py-3 font-semibold">Critério</th>
                    {jurados.map((j) => (
                      <th key={j.id} className="px-3 py-3 text-center font-semibold">
                        <div className="max-w-[110px] truncate" title={j.nome}>
                          {j.nome.split(' ')[0]}
                        </div>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right font-bold text-emerald-400">
                      Média
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sortedCriterios.map((crit, idx) => (
                    <tr key={crit.id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-2.5">
                        <span className="mr-2 font-mono text-xs text-slate-500">
                          {idx + 1}.
                        </span>
                        <span className="font-medium text-slate-200">
                          {crit.titulo}
                        </span>
                        {crit.peso !== 1 && (
                          <span className="ml-2 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                            x{crit.peso}
                          </span>
                        )}
                      </td>
                      {jurados.map((j) => {
                        const av = entry.avaliacoes.find((a) => a.juradoId === j.id);
                        const val = av ? av.notas[crit.id] : undefined;
                        return (
                          <td
                            key={j.id}
                            className="px-3 py-2.5 text-center font-mono text-xs text-slate-300"
                          >
                            {val !== undefined ? val.toFixed(1) : '—'}
                          </td>
                        );
                      })}
                      <td className="px-4 py-2.5 text-right font-mono text-sm font-bold text-emerald-300">
                        {formatScore(entry.mediasPorCriterio[crit.id])}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-700 bg-slate-950/90 font-mono">
                    <td className="px-4 py-3 font-sans text-xs font-bold text-white uppercase">
                      Média do Jurado
                    </td>
                    {jurados.map((j) => (
                      <td
                        key={j.id}
                        className="px-3 py-3 text-center text-sm font-bold text-sky-300"
                      >
                        {formatScore(entry.notasPorJurado[j.id])}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right text-base font-extrabold text-emerald-400">
                      {formatScore(entry.mediaFinal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Feedbacks Escritos */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
              <MessageSquare className="h-4 w-4 text-sky-400" />
              Observações e Feedbacks da Banca
            </h4>

            {entry.avaliacoes.filter((a) => a.observacoes.trim().length > 0)
              .length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-sm text-slate-500">
                Nenhuma observação escrita registrada para esta equipe.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {entry.avaliacoes
                  .filter((a) => a.observacoes.trim().length > 0)
                  .map((av) => {
                    const jurado = juradoMap.get(av.juradoId);
                    return (
                      <div
                        key={av.id}
                        className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-white">
                              {jurado?.nome ?? 'Jurado'}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {jurado?.instituicao}
                            </div>
                          </div>
                          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                            {formatScore(entry.notasPorJurado[av.juradoId])}
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                          “{av.observacoes}”
                        </p>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
