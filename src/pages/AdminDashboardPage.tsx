import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  KeyRound,
  ListChecks,
  Lock,
  LogOut,
  Radio,
  Settings,
  ShieldCheck,
  Sliders,
  Trophy,
  Users,
} from 'lucide-react';
import { InstitutionalHeader } from '../components/InstitutionalHeader';
import {
  CriteriaManager,
  JudgesManager,
  TeamsManager,
} from '../components/admin/ManagementTabs';
import { OfficialMinutesPrint } from '../components/admin/OfficialMinutesPrint';
import { ScoreboardTab } from '../components/admin/ScoreboardTab';
import { SettingsTab } from '../components/admin/SettingsTab';
import { useHackathon } from '../context/HackathonContext';

const SESSION_ADMIN_KEY = 'hackathon_fatec_admin_auth';

type AdminTabId = 'placar' | 'equipes' | 'jurados' | 'criterios' | 'config';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    config,
    criterios,
    equipes,
    jurados,
    avaliacoes,
    ranking,
    toggleVotacao,
  } = useHackathon();

  const [isAuthed, setIsAuthed] = useState<boolean>(
    () => sessionStorage.getItem(SESSION_ADMIN_KEY) === 'true'
  );
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>('placar');
  const [togglingVote, setTogglingVote] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (pinInput.trim() === config.adminPin.trim()) {
      sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
      setIsAuthed(true);
      setPinInput('');
    } else {
      setAuthError('PIN administrativo inválido.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_ADMIN_KEY);
    setIsAuthed(false);
    navigate('/');
  };

  const handleToggleVoting = async () => {
    setTogglingVote(true);
    try {
      await toggleVotacao(!config.votacaoAberta);
    } finally {
      setTogglingVote(false);
    }
  };

  // =========================================================================
  // GATE DE AUTENTICAÇÃO ADMIN
  // =========================================================================
  if (!isAuthed) {
    return (
      <div className="flex min-h-screen flex-col">
        <InstitutionalHeader
          rightSlot={
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Início
            </button>
          }
        />

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/85 p-7 shadow-xl">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-500/40 bg-sky-500/15 text-sky-400">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Painel da Organização
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Informe o PIN administrativo para gerenciar o evento.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-pin-input"
                  className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
                >
                  PIN Administrativo
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="admin-pin-input"
                    type="password"
                    autoFocus
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setAuthError(null);
                    }}
                    placeholder="••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3.5 pl-10 pr-4 text-center font-mono text-2xl tracking-[0.45em] text-white focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                    required
                  />
                </div>
              </div>

              {authError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-emerald-400 py-3.5 text-sm font-bold text-slate-950 shadow-glow-blue transition hover:brightness-110"
              >
                Desbloquear Painel
              </button>

              <p className="text-center text-[11px] text-slate-500">
                PIN inicial padrão: <code className="text-sky-400">2026</code>{' '}
                (alterável na aba Configurações)
              </p>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // PAINEL COMPLETO DO ADMINISTRADOR
  // =========================================================================
  const totalVotosPossiveis = equipes.length * jurados.length;

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    {
      id: 'placar',
      label: 'Placar ao Vivo',
      icon: <Trophy className="h-4 w-4" />,
    },
    {
      id: 'equipes',
      label: 'Equipes',
      icon: <Users className="h-4 w-4" />,
      count: equipes.length,
    },
    {
      id: 'jurados',
      label: 'Jurados',
      icon: <Award className="h-4 w-4" />,
      count: jurados.length,
    },
    {
      id: 'criterios',
      label: 'Critérios',
      icon: <ListChecks className="h-4 w-4" />,
      count: criterios.length,
    },
    {
      id: 'config',
      label: 'Configurações',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <>
      <div className="no-print flex min-h-screen flex-col">
        <InstitutionalHeader
          rightSlot={
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-rose-500/50 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair do Admin
            </button>
          }
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          {/* Barra Superior de Controle do Evento */}
          <section className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-900/85 p-5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5">
                <div className="rounded-2xl border border-sky-500/40 bg-sky-500/15 p-2.5 text-sky-400">
                  <Sliders className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Centro de Controle da Organização
                  </h2>
                  <p className="text-xs text-slate-400">
                    {avaliacoes.length} de {totalVotosPossiveis} avaliações
                    totais recebidas
                  </p>
                </div>
              </div>
            </div>

            {/* Interruptor Abrir / Encerrar Votação */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 ${
                  config.votacaoAberta
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="text-left">
                  <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                    Status da Votação
                  </div>
                  <div
                    className={`flex items-center gap-1.5 text-sm font-extrabold ${
                      config.votacaoAberta
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {config.votacaoAberta ? (
                      <>
                        <Radio className="h-4 w-4 animate-pulse" />
                        Aberta para Jurados
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        Encerrada (Bloqueada)
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={togglingVote}
                  onClick={handleToggleVoting}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                    config.votacaoAberta
                      ? 'bg-rose-500 text-white hover:bg-rose-400'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  {config.votacaoAberta ? 'Encerrar Votação' : 'Abrir Votação'}
                </button>
              </div>
            </div>
          </section>

          {/* Navegação por Abas */}
          <nav
            aria-label="Abas do Painel Administrativo"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                    isActive
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 shadow-sm'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                        isActive
                          ? 'bg-emerald-500/25 text-emerald-200'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Conteúdo da Aba Ativa */}
          <section>
            {activeTab === 'placar' && <ScoreboardTab />}
            {activeTab === 'equipes' && <TeamsManager />}
            {activeTab === 'jurados' && <JudgesManager />}
            {activeTab === 'criterios' && <CriteriaManager />}
            {activeTab === 'config' && <SettingsTab />}
          </section>
        </main>
      </div>

      {/* Layout Exclusivo para Impressão da Ata Oficial (PDF) */}
      <OfficialMinutesPrint
        config={config}
        ranking={ranking}
        jurados={jurados}
        criterios={criterios}
      />
    </>
  );
};
