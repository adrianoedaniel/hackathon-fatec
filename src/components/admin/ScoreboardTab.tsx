import React, { useState } from 'react';
import {
  Award,
  Download,
  ExternalLink,
  Eye,
  Medal,
  Printer,
  Scale,
  Trophy,
} from 'lucide-react';
import { useHackathon } from '../../context/HackathonContext';
import { TeamRankingEntry } from '../../types';
import { exportRankingToCSV, formatScore } from '../../utils/scoring';
import { TeamDetailModal } from './TeamDetailModal';

const PODIUM_STYLES = [
  {
    label: '1º Lugar',
    ring: 'border-amber-400/60 bg-gradient-to-b from-amber-500/15 via-slate-900/95 to-slate-900',
    badge: 'bg-amber-400 text-slate-950',
    iconColor: 'text-amber-400',
  },
  {
    label: '2º Lugar',
    ring: 'border-slate-400/50 bg-gradient-to-b from-slate-400/15 via-slate-900/95 to-slate-900',
    badge: 'bg-slate-300 text-slate-950',
    iconColor: 'text-slate-300',
  },
  {
    label: '3º Lugar',
    ring: 'border-orange-500/50 bg-gradient-to-b from-orange-500/15 via-slate-900/95 to-slate-900',
    badge: 'bg-orange-400 text-slate-950',
    iconColor: 'text-orange-400',
  },
] as const;

export const ScoreboardTab: React.FC = () => {
  const { config, ranking, jurados, criterios } = useHackathon();
  const [selectedEntry, setSelectedEntry] = useState<TeamRankingEntry | null>(
    null
  );

  const podiumEntries = ranking
    .filter((r) => r.mediaFinal !== null)
    .slice(0, 3);

  const handleExportCSV = () => {
    exportRankingToCSV(ranking, jurados, criterios, config.titulo);
  };

  const handlePrintMinutes = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Barra de Ações do Placar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">
            Placar ao Vivo &amp; Matriz de Notas
          </h3>
          <p className="text-xs text-slate-400">
            Clique em qualquer equipe na tabela para ver o detalhamento dos{' '}
            {criterios.length} critérios e os feedbacks da banca.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#/placar"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-glow transition hover:brightness-110"
          >
            <ExternalLink className="h-4 w-4" />
            Abrir Placar no Telão
          </a>

          <button
            type="button"
            disabled={ranking.length === 0}
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            Exportar Resultado (CSV)
          </button>

          <button
            type="button"
            disabled={ranking.length === 0}
            onClick={handlePrintMinutes}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Printer className="h-4 w-4" />
            Imprimir Ata Oficial (PDF)
          </button>
        </div>
      </div>

      {/* Pódio (1º, 2º e 3º Lugares) */}
      {podiumEntries.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {podiumEntries.map((entry, idx) => {
            const style = PODIUM_STYLES[idx];
            return (
              <button
                key={entry.equipe.id}
                type="button"
                onClick={() => setSelectedEntry(entry)}
                className={`group flex flex-col justify-between rounded-3xl border p-5 text-left transition hover:-translate-y-0.5 ${style.ring}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${style.badge}`}
                    >
                      {idx === 0 ? (
                        <Trophy className="h-3.5 w-3.5" />
                      ) : idx === 1 ? (
                        <Medal className="h-3.5 w-3.5" />
                      ) : (
                        <Award className="h-3.5 w-3.5" />
                      )}
                      {style.label}
                    </span>

                    <span className="font-mono text-xs text-slate-400">
                      {entry.totalVotos}/{entry.totalJurados} votos
                    </span>
                  </div>

                  <h4 className="mt-4 text-xl font-extrabold text-white group-hover:text-emerald-300">
                    {entry.equipe.nome}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {entry.equipe.projeto}
                  </p>
                </div>

                <div className="mt-5 flex items-end justify-between border-t border-slate-800/80 pt-4">
                  <div>
                    <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Média Final
                    </div>
                    <div className="font-mono text-3xl font-extrabold text-emerald-400">
                      {formatScore(entry.mediaFinal)}
                    </div>
                  </div>

                  {entry.usouDesempate && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2 py-1 text-[10px] font-semibold text-sky-300">
                      <Scale className="h-3 w-3" />
                      Desempate{' '}
                      {entry.usouDesempate === 'crit1' ? 'C1' : 'C6'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Matriz Dinâmica de Notas */}
      {ranking.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-10 text-center">
          <Trophy className="mx-auto mb-3 h-10 w-10 text-slate-600" />
          <p className="text-sm font-medium text-slate-300">
            Nenhuma equipe cadastrada para exibição no placar.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cadastre equipes e jurados nas abas ao lado ou carregue os Dados de
            Demonstração em Configurações.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/90 text-xs text-slate-400">
                  <th className="px-4 py-3.5 font-semibold">Pos.</th>
                  <th className="px-4 py-3.5 font-semibold">Equipe</th>
                  {jurados.map((j) => (
                    <th
                      key={j.id}
                      className="px-3 py-3.5 text-center font-semibold"
                      title={`${j.nome} (${j.instituicao})`}
                    >
                      <div className="mx-auto max-w-[100px] truncate">
                        {j.nome.split(' ')[0]}
                      </div>
                    </th>
                  ))}
                  <th className="px-4 py-3.5 font-semibold">Progresso</th>
                  <th className="px-4 py-3.5 text-right font-bold text-emerald-400">
                    Média Final
                  </th>
                  <th className="px-3 py-3.5 text-center font-semibold">
                    Detalhes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ranking.map((entry) => {
                  const pct =
                    entry.totalJurados > 0
                      ? Math.round((entry.totalVotos / entry.totalJurados) * 100)
                      : 0;
                  const isPodium = entry.posicao <= 3 && entry.mediaFinal !== null;

                  return (
                    <tr
                      key={entry.equipe.id}
                      onClick={() => setSelectedEntry(entry)}
                      className="cursor-pointer transition hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                            entry.posicao === 1 && isPodium
                              ? 'bg-amber-400 text-slate-950'
                              : entry.posicao === 2 && isPodium
                                ? 'bg-slate-300 text-slate-950'
                                : entry.posicao === 3 && isPodium
                                  ? 'bg-orange-400 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {entry.posicao}º
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">
                            {entry.equipe.nome}
                          </span>
                          {entry.usouDesempate && (
                            <span
                              title={
                                entry.usouDesempate === 'crit1'
                                  ? 'Desempatado pelo Critério 1 (Aderência ao desafio)'
                                  : 'Desempatado pelo Critério 6 (Viabilidade técnica)'
                              }
                              className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300"
                            >
                              <Scale className="h-3 w-3" />
                              {entry.usouDesempate === 'crit1' ? 'C1' : 'C6'}
                            </span>
                          )}
                        </div>
                        <div className="max-w-xs truncate text-xs text-slate-400">
                          {entry.equipe.projeto}
                        </div>
                      </td>

                      {jurados.map((j) => {
                        const nota = entry.notasPorJurado[j.id];
                        return (
                          <td
                            key={j.id}
                            className="px-3 py-3.5 text-center font-mono text-xs"
                          >
                            {nota !== null ? (
                              <span className="rounded-lg bg-slate-800/90 px-2 py-1 font-semibold text-slate-200">
                                {formatScore(nota)}
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                        );
                      })}

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full transition-all ${
                                pct === 100
                                  ? 'bg-emerald-400'
                                  : pct > 0
                                    ? 'bg-sky-400'
                                    : 'bg-slate-700'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-slate-400">
                            {entry.totalVotos}/{entry.totalJurados}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono text-lg font-extrabold text-emerald-400">
                        {formatScore(entry.mediaFinal)}
                      </td>

                      <td className="px-3 py-3.5 text-center">
                        <span className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300">
                          <Eye className="h-4 w-4" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-800 bg-slate-950/60 px-4 py-2.5 text-[11px] text-slate-500">
            Regras de desempate automático: 1º maior média em{' '}
            <strong className="text-slate-300">1. Aderência ao desafio</strong>;
            2º maior média em{' '}
            <strong className="text-slate-300">6. Viabilidade técnica</strong>.
          </div>
        </div>
      )}

      <TeamDetailModal
        entry={selectedEntry}
        jurados={jurados}
        criterios={criterios}
        onClose={() => setSelectedEntry(null)}
      />
    </div>
  );
};
