import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cloud, Cpu, HardDrive, Lock, Radio, Sprout } from 'lucide-react';
import { useHackathon } from '../context/HackathonContext';

interface InstitutionalHeaderProps {
  rightSlot?: React.ReactNode;
  compact?: boolean;
}

const LogoBadge: React.FC<{
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
  accent: 'emerald' | 'sky';
}> = ({ src, alt, fallbackTitle, fallbackSubtitle, accent }) => {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <div className="flex h-11 items-center rounded-xl border border-slate-800/90 bg-slate-900/90 px-3 py-1.5 shadow-sm">
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="max-h-8 w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 ${
        accent === 'emerald'
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-sky-500/30 bg-sky-500/10 text-sky-300'
      }`}
    >
      {accent === 'emerald' ? (
        <Sprout className="h-4 w-4 shrink-0" />
      ) : (
        <Cpu className="h-4 w-4 shrink-0" />
      )}
      <div className="leading-tight">
        <div className="text-xs font-bold tracking-wide uppercase">
          {fallbackTitle}
        </div>
        <div className="text-[10px] text-slate-400">{fallbackSubtitle}</div>
      </div>
    </div>
  );
};

export const InstitutionalHeader: React.FC<InstitutionalHeaderProps> = ({
  rightSlot,
  compact = false,
}) => {
  const { config, storageMode, firebaseProjectId } = useHackathon();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Logos + Título Institucional */}
          <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-start">
            <Link
              to="/"
              className="group flex flex-wrap items-center gap-3 focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <LogoBadge
                  src="./logos/goes.png"
                  alt="Góes Agricultura"
                  fallbackTitle="Góes"
                  fallbackSubtitle="Agricultura"
                  accent="emerald"
                />
                <LogoBadge
                  src="./logos/fatec.png"
                  alt="Fatec Capão Bonito"
                  fallbackTitle="Fatec"
                  fallbackSubtitle="Capão Bonito"
                  accent="sky"
                />
              </div>

              {!compact && (
                <div className="hidden border-l border-slate-800 pl-3 sm:block">
                  <h1 className="text-sm font-extrabold tracking-tight text-white group-hover:text-emerald-300 transition-colors sm:text-base">
                    {config.titulo}
                  </h1>
                  <p className="text-xs font-medium text-slate-400">
                    {config.subtitulo}
                  </p>
                </div>
              )}
            </Link>

            {/* Right slot em mobile */}
            {rightSlot && <div className="lg:hidden">{rightSlot}</div>}
          </div>

          {/* Título em telas muito pequenas */}
          {!compact && (
            <div className="sm:hidden">
              <h1 className="text-sm font-extrabold tracking-tight text-white">
                {config.titulo} —{' '}
                <span className="text-emerald-400">{config.subtitulo}</span>
              </h1>
            </div>
          )}

          {/* Badges de Status + Ações Desktop */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status da Votação */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                config.votacaoAberta
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
              }`}
            >
              {config.votacaoAberta ? (
                <>
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  Votação Aberta
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Votação Encerrada
                </>
              )}
            </span>

            {/* Status da Sincronização */}
            <span
              title={
                storageMode === 'firebase'
                  ? `Conectado ao Firestore (${firebaseProjectId})`
                  : 'Operando localmente via localStorage (sem nuvem)'
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                storageMode === 'firebase'
                  ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                  : 'border-slate-700 bg-slate-800/80 text-slate-300'
              }`}
            >
              {storageMode === 'firebase' ? (
                <>
                  <Cloud className="h-3.5 w-3.5" />
                  Tempo Real
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5" />
                  Modo Local
                </>
              )}
            </span>

            {rightSlot && <div className="hidden lg:block">{rightSlot}</div>}
          </div>
        </div>
      </div>
    </header>
  );
};
