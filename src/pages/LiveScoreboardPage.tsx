import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Crown,
  Maximize,
  Minimize,
  Medal,
  PartyPopper,
  Radio,
  Lock,
  Scale,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useHackathon } from '../context/HackathonContext';
import { formatScore } from '../utils/scoring';

interface ConfettiPiece {
  id: number;
  left: string;
  delay: string;
  duration: string;
  color: string;
  size: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = [
  '#fbbf24', // gold
  '#34d399', // emerald
  '#38bdf8', // sky
  '#facc15', // yellow
  '#a7f3d0', // mint
  '#ffffff', // white
];

function generateConfetti(count = 70): ConfettiPiece[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: idx,
    left: `${(idx * 37) % 100}%`,
    delay: `${((idx * 0.19) % 3.2).toFixed(2)}s`,
    duration: `${(3.2 + ((idx * 0.27) % 2.8)).toFixed(2)}s`,
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    size: 8 + (idx % 7),
    shape: idx % 3 === 0 ? 'circle' : 'rect',
  }));
}

export const LiveScoreboardPage: React.FC = () => {
  const { config, ranking, jurados, avaliacoes } = useHackathon();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [autoCelebrated, setAutoCelebrated] = useState(false);
  const [goesLogoFailed, setGoesLogoFailed] = useState(false);
  const [fatecLogoFailed, setFatecLogoFailed] = useState(false);

  const confettiPieces = useMemo(() => generateConfetti(75), []);

  const rankedWithVotes = useMemo(
    () => ranking.filter((r) => r.mediaFinal !== null),
    [ranking]
  );

  const winner = rankedWithVotes[0] ?? null;
  const second = rankedWithVotes[1] ?? null;
  const third = rankedWithVotes[2] ?? null;

  // Dispara celebração automática quando a votação é encerrada e há campeã definida
  useEffect(() => {
    if (!config.votacaoAberta && winner && !autoCelebrated) {
      setShowCelebration(true);
      setAutoCelebrated(true);
    }
  }, [config.votacaoAberta, winner, autoCelebrated]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignora se navegador bloquear fullscreen
    }
  };

  const totalVotosPossiveis = ranking.length * jurados.length;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Fundo tecnológico radial */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_-10%,rgba(16,185,129,0.18),transparent),radial-gradient(ellipse_55%_40%_at_90%_20%,rgba(14,165,233,0.14),transparent)]" />

      {/* Chuva de Confetes (quando celebração ativa) */}
      {showCelebration && winner && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          {confettiPieces.map((piece) => (
            <span
              key={piece.id}
              className="animate-confetti absolute -top-6 block"
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
                backgroundColor: piece.color,
                width: `${piece.size}px`,
                height:
                  piece.shape === 'circle'
                    ? `${piece.size}px`
                    : `${Math.round(piece.size * 1.8)}px`,
                borderRadius: piece.shape === 'circle' ? '9999px' : '3px',
              }}
            />
          ))}
        </div>
      )}

      {/* Cabeçalho Amplo de Projeção */}
      <header className="relative z-20 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <div className="flex flex-wrap items-center gap-4">
            {/* Logos */}
            <div className="flex items-center gap-2.5">
              {!goesLogoFailed ? (
                <div className="flex h-12 items-center rounded-xl border border-slate-800 bg-slate-900 px-3">
                  <img
                    src="./logos/goes.png"
                    alt="Góes Agricultura"
                    onError={() => setGoesLogoFailed(true)}
                    className="max-h-9 w-auto object-contain"
                  />
                </div>
              ) : (
                <span className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-extrabold tracking-wider text-emerald-300 uppercase">
                  Góes Agricultura
                </span>
              )}

              {!fatecLogoFailed ? (
                <div className="flex h-12 items-center rounded-xl border border-slate-800 bg-slate-900 px-3">
                  <img
                    src="./logos/fatec.png"
                    alt="Fatec Capão Bonito"
                    onError={() => setFatecLogoFailed(true)}
                    className="max-h-9 w-auto object-contain"
                  />
                </div>
              ) : (
                <span className="rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs font-extrabold tracking-wider text-sky-300 uppercase">
                  Fatec Capão Bonito
                </span>
              )}
            </div>

            <div className="border-l border-slate-800 pl-4">
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
                {config.titulo}
              </h1>
              <p className="text-xs font-medium text-emerald-400 sm:text-sm">
                Placar Oficial ao Vivo • {config.subtitulo}
              </p>
            </div>
          </div>

          {/* Controles do Telão */}
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold sm:text-sm ${
                config.votacaoAberta
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-400/50 bg-amber-400/15 text-amber-300'
              }`}
            >
              {config.votacaoAberta ? (
                <>
                  <Radio className="h-4 w-4 animate-pulse" />
                  Votação ao Vivo ({avaliacoes.length}/{totalVotosPossiveis})
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Resultado Oficial Encerrado
                </>
              )}
            </span>

            {winner && (
              <button
                type="button"
                onClick={() => setShowCelebration((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition sm:text-sm ${
                  showCelebration
                    ? 'border border-amber-400/60 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30'
                    : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 text-slate-950 shadow-glow hover:brightness-110'
                }`}
              >
                <PartyPopper className="h-4 w-4" />
                {showCelebration ? 'Ocultar Celebração' : 'Celebrar Campeã'}
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              title="Alternar tela cheia"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-sky-300 sm:text-sm"
            >
              {isFullscreen ? (
                <>
                  <Minimize className="h-4 w-4" />
                  Sair Tela Cheia
                </>
              ) : (
                <>
                  <Maximize className="h-4 w-4" />
                  Tela Cheia
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal do Telão */}
      <main className="relative z-10 mx-auto max-w-[1600px] space-y-8 px-6 py-8 lg:px-10">
        {/* Banner Animado de Destaque da Equipe Vencedora */}
        {showCelebration && winner && (
          <section className="animate-winner-pop animate-winner-glow relative overflow-hidden rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-amber-500/20 via-slate-900/95 to-emerald-500/20 p-6 sm:p-10">
            <button
              type="button"
              onClick={() => setShowCelebration(false)}
              aria-label="Fechar destaque da campeã"
              className="absolute right-4 top-4 rounded-xl border border-amber-400/30 bg-slate-950/70 p-2 text-amber-200 hover:bg-slate-900"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/20 px-4 py-1.5 text-xs font-extrabold tracking-widest text-amber-300 uppercase sm:text-sm">
                <Sparkles className="h-4 w-4" />
                Equipe Campeã • 1º Lugar
                <Sparkles className="h-4 w-4" />
              </div>

              <div className="animate-float-trophy my-3 inline-flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-amber-300/70 bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 shadow-2xl sm:h-24 sm:w-24">
                <Trophy className="h-11 w-11 sm:h-14 sm:w-14" />
              </div>

              <h2 className="mt-2 bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-6xl">
                {winner.equipe.nome}
              </h2>

              <p className="mt-3 max-w-3xl text-base font-medium text-slate-200 sm:text-2xl">
                {winner.equipe.projeto}
              </p>

              {winner.equipe.integrantes && (
                <p className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-300 sm:text-base">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>{winner.equipe.integrantes}</span>
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                <div className="rounded-2xl border border-amber-400/50 bg-slate-950/85 px-8 py-4">
                  <div className="text-xs font-bold tracking-widest text-amber-300 uppercase">
                    Nota Final Oficial
                  </div>
                  <div className="font-mono text-5xl font-black text-emerald-400 sm:text-6xl">
                    {formatScore(winner.mediaFinal)}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Pódio Olímpico (2º | 1º | 3º) */}
        {rankedWithVotes.length > 0 && (
          <section className="grid items-end gap-5 md:grid-cols-3">
            {/* 2º Lugar */}
            <div className="order-2 md:order-1">
              {second && (
                <div className="rounded-3xl border border-slate-400/45 bg-gradient-to-b from-slate-400/15 via-slate-900/95 to-slate-900 p-6 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-300 px-3.5 py-1 text-sm font-extrabold text-slate-950">
                      <Medal className="h-4 w-4" />
                      2º Lugar
                    </span>
                    <span className="font-mono text-sm text-slate-400">
                      {second.totalVotos}/{second.totalJurados} votos
                    </span>
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold text-white lg:text-3xl">
                    {second.equipe.nome}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-300 lg:text-base">
                    {second.equipe.projeto}
                  </p>
                  <div className="mt-6 flex items-baseline justify-between border-t border-slate-800 pt-4">
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Média Final
                    </span>
                    <span className="font-mono text-4xl font-black text-sky-300 lg:text-5xl">
                      {formatScore(second.mediaFinal)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 1º Lugar (Destaque Central Elevado) */}
            <div className="order-1 md:order-2">
              {winner && (
                <div className="animate-winner-glow relative rounded-3xl border-2 border-amber-400/75 bg-gradient-to-b from-amber-500/20 via-slate-900/95 to-slate-900 p-7 shadow-2xl md:-translate-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-black text-slate-950">
                      <Crown className="h-4 w-4" />
                      1º Lugar
                    </span>
                    <span className="font-mono text-sm font-semibold text-amber-200/80">
                      {winner.totalVotos}/{winner.totalJurados} votos
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="animate-float-trophy flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                      <Trophy className="h-8 w-8" />
                    </div>
                    <h3 className="text-3xl font-black text-white lg:text-4xl">
                      {winner.equipe.nome}
                    </h3>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-amber-100/85 lg:text-base">
                    {winner.equipe.projeto}
                  </p>

                  <div className="mt-6 flex items-baseline justify-between border-t border-amber-500/25 pt-5">
                    <span className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                      Média Final
                    </span>
                    <span className="font-mono text-5xl font-black text-emerald-400 lg:text-6xl">
                      {formatScore(winner.mediaFinal)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 3º Lugar */}
            <div className="order-3">
              {third && (
                <div className="rounded-3xl border border-orange-500/45 bg-gradient-to-b from-orange-500/15 via-slate-900/95 to-slate-900 p-6 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-400 px-3.5 py-1 text-sm font-extrabold text-slate-950">
                      <Award className="h-4 w-4" />
                      3º Lugar
                    </span>
                    <span className="font-mono text-sm text-slate-400">
                      {third.totalVotos}/{third.totalJurados} votos
                    </span>
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold text-white lg:text-3xl">
                    {third.equipe.nome}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-300 lg:text-base">
                    {third.equipe.projeto}
                  </p>
                  <div className="mt-6 flex items-baseline justify-between border-t border-slate-800 pt-4">
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Média Final
                    </span>
                    <span className="font-mono text-4xl font-black text-orange-300 lg:text-5xl">
                      {formatScore(third.mediaFinal)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tabela Ampliada de Classificação Geral */}
        <section className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/85 shadow-2xl">
          <div className="border-b border-slate-800 bg-slate-950/70 px-6 py-4">
            <h2 className="text-lg font-extrabold tracking-wide text-white uppercase sm:text-xl">
              Classificação Geral em Tempo Real
            </h2>
          </div>

          {ranking.length === 0 ? (
            <div className="p-12 text-center text-lg text-slate-400">
              Aguardando cadastro de equipes e envio das primeiras avaliações...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-xs font-bold tracking-wider text-slate-400 uppercase sm:text-sm">
                    <th className="px-6 py-4">Posição</th>
                    <th className="px-6 py-4">Equipe &amp; Projeto</th>
                    <th className="px-6 py-4">Avaliações</th>
                    <th className="px-6 py-4 text-right text-emerald-400">
                      Média Final
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {ranking.map((entry) => {
                    const pct =
                      entry.totalJurados > 0
                        ? Math.round((entry.totalVotos / entry.totalJurados) * 100)
                        : 0;
                    const isFirst =
                      entry.posicao === 1 && entry.mediaFinal !== null;

                    return (
                      <tr
                        key={entry.equipe.id}
                        className={`transition ${
                          isFirst
                            ? 'bg-amber-500/10'
                            : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl font-mono text-lg font-black ${
                              entry.posicao === 1 && entry.mediaFinal !== null
                                ? 'bg-amber-400 text-slate-950'
                                : entry.posicao === 2 && entry.mediaFinal !== null
                                  ? 'bg-slate-300 text-slate-950'
                                  : entry.posicao === 3 && entry.mediaFinal !== null
                                    ? 'bg-orange-400 text-slate-950'
                                    : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {entry.posicao}º
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xl font-extrabold text-white lg:text-2xl">
                              {entry.equipe.nome}
                            </span>
                            {isFirst && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                                <Trophy className="h-3.5 w-3.5" />
                                Líder
                              </span>
                            )}
                            {entry.usouDesempate && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
                                <Scale className="h-3.5 w-3.5" />
                                Desempate{' '}
                                {entry.usouDesempate === 'crit1' ? 'C1' : 'C6'}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm text-slate-400 lg:text-base">
                            {entry.equipe.projeto}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-3 w-28 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  pct === 100
                                    ? 'bg-emerald-400'
                                    : pct > 0
                                      ? 'bg-sky-400'
                                      : 'bg-slate-700'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="font-mono text-base font-bold text-slate-300">
                              {entry.totalVotos}/{entry.totalJurados}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5 text-right">
                          <span
                            className={`font-mono text-3xl font-black lg:text-4xl ${
                              isFirst ? 'text-amber-300' : 'text-emerald-400'
                            }`}
                          >
                            {formatScore(entry.mediaFinal)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
