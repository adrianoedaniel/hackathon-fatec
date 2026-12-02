import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Users,
  ClipboardCheck,
} from 'lucide-react';
import { InstitutionalHeader } from '../components/InstitutionalHeader';
import { useHackathon } from '../context/HackathonContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { config, equipes, jurados, avaliacoes, criterios, syncError } =
    useHackathon();

  return (
    <div className="flex min-h-screen flex-col">
      <InstitutionalHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:py-14">
        {syncError && (
          <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <strong className="font-semibold">Atenção na sincronização:</strong>{' '}
            {syncError}
          </div>
        )}

        {/* Hero Institucional */}
        <section className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Sistema Oficial de Avaliação da Banca
          </div>

          <h2 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {config.titulo}
            <span className="mt-2 block bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
              {config.subtitulo}
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-400 sm:text-base">
            Plataforma de votação em tempo real para a banca avaliadora.
            Selecione seu perfil abaixo para iniciar a avaliação das equipes ou
            acompanhar o placar oficial.
          </p>
        </section>

        {/* Seleção de Perfil */}
        <section className="grid gap-5 md:grid-cols-2">
          {/* Card Jurado */}
          <button
            type="button"
            onClick={() => navigate('/jurado')}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-900/80 p-7 text-left shadow-lg transition-all duration-200 hover:-translate-y-1 hover:border-emerald-400/70 hover:bg-slate-900 hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-2xl transition-opacity group-hover:opacity-100" />

            <div>
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                <Award className="h-7 w-7" />
              </div>

              <h3 className="text-2xl font-bold text-white">Sou Jurado</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Acesse com seu nome e PIN de 4 dígitos para avaliar as equipes
                nos {criterios.length} critérios oficiais diretamente pelo
                celular.
              </p>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-slate-800/80 pt-5">
              <span className="text-xs font-semibold text-emerald-400">
                Interface Mobile-First
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition-transform group-hover:translate-x-1">
                Entrar
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* Card Admin */}
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-sky-500/30 bg-slate-900/80 p-7 text-left shadow-lg transition-all duration-200 hover:-translate-y-1 hover:border-sky-400/70 hover:bg-slate-900 hover:shadow-glow-blue focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sky-500/10 blur-2xl transition-opacity group-hover:opacity-100" />

            <div>
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-500/40 bg-sky-500/15 text-sky-400">
                <ShieldCheck className="h-7 w-7" />
              </div>

              <h3 className="text-2xl font-bold text-white">
                Painel da Organização (Admin)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Gerencie equipes, jurados e critérios, controle a abertura da
                votação, projete o placar ao vivo e emita a Ata Oficial em PDF.
              </p>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-slate-800/80 pt-5">
              <span className="text-xs font-semibold text-sky-400">
                Acesso Restrito por PIN
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-4 py-2 text-sm font-bold text-slate-950 transition-transform group-hover:translate-x-1">
                Acessar
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>
        </section>

        {/* Resumo Rápido do Evento */}
        <section className="mt-10 grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 text-center">
            <Users className="mx-auto mb-1.5 h-5 w-5 text-emerald-400" />
            <div className="font-mono text-2xl font-bold text-white">
              {equipes.length}
            </div>
            <div className="text-xs text-slate-400">Equipes</div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 text-center">
            <CheckCircle2 className="mx-auto mb-1.5 h-5 w-5 text-sky-400" />
            <div className="font-mono text-2xl font-bold text-white">
              {jurados.length}
            </div>
            <div className="text-xs text-slate-400">Jurados na Banca</div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 text-center">
            <ClipboardCheck className="mx-auto mb-1.5 h-5 w-5 text-teal-400" />
            <div className="font-mono text-2xl font-bold text-white">
              {avaliacoes.length}
            </div>
            <div className="text-xs text-slate-400">Avaliações Enviadas</div>
          </div>
        </section>

        {equipes.length === 0 && jurados.length === 0 && (
          <p className="mt-6 text-center text-xs text-slate-500">
            Dica para primeira execução: acesse o{' '}
            <strong className="text-slate-300">Painel da Organização</strong>{' '}
            (PIN padrão <code className="text-emerald-400">2026</code>) para
            cadastrar equipes/jurados ou carregar os{' '}
            <strong className="text-slate-300">Dados de Demonstração</strong>.
          </p>
        )}
      </main>

      <footer className="no-print border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        Hackathon Sistemas Inteligentes • Góes Agricultura & Fatec Capão Bonito
      </footer>
    </div>
  );
};
