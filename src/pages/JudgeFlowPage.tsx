import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Minus,
  Plus,
  Send,
  UserCheck,
  Users,
} from 'lucide-react';
import { InstitutionalHeader } from '../components/InstitutionalHeader';
import { useHackathon } from '../context/HackathonContext';
import { Equipe } from '../types';
import { calcularMediaJurado, clampScore, formatScore } from '../utils/scoring';

const SESSION_JURADO_KEY = 'hackathon_fatec_logged_jurado_id';

function scoreBadgeTone(score: number): string {
  if (score >= 8.5) return 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300';
  if (score >= 7) return 'border-sky-500/50 bg-sky-500/15 text-sky-300';
  if (score >= 5) return 'border-amber-500/50 bg-amber-500/15 text-amber-300';
  return 'border-rose-500/50 bg-rose-500/15 text-rose-300';
}

export const JudgeFlowPage: React.FC = () => {
  const navigate = useNavigate();
  const { config, criterios, equipes, jurados, avaliacoes, submitAvaliacao } =
    useHackathon();

  const [loggedJuradoId, setLoggedJuradoId] = useState<string | null>(() =>
    sessionStorage.getItem(SESSION_JURADO_KEY)
  );
  const [selectedLoginId, setSelectedLoginId] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Equipe selecionada para votação
  const [activeEquipeId, setActiveEquipeId] = useState<string | null>(null);
  const [notasForm, setNotasForm] = useState<Record<string, number>>({});
  const [observacoesForm, setObservacoesForm] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [feedbackToast, setFeedbackToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const sortedCriterios = useMemo(
    () => [...criterios].sort((a, b) => a.ordem - b.ordem),
    [criterios]
  );

  const loggedJurado = useMemo(
    () => jurados.find((j) => j.id === loggedJuradoId) ?? null,
    [jurados, loggedJuradoId]
  );

  // Se o jurado logado foi removido pelo admin, encerra a sessão
  useEffect(() => {
    if (loggedJuradoId && jurados.length > 0 && !loggedJurado) {
      sessionStorage.removeItem(SESSION_JURADO_KEY);
      setLoggedJuradoId(null);
    }
  }, [loggedJuradoId, jurados, loggedJurado]);

  // Limpa toast automaticamente
  useEffect(() => {
    if (!feedbackToast) return;
    const t = setTimeout(() => setFeedbackToast(null), 4000);
    return () => clearTimeout(t);
  }, [feedbackToast]);

  const activeEquipe: Equipe | null = useMemo(
    () => equipes.find((e) => e.id === activeEquipeId) ?? null,
    [equipes, activeEquipeId]
  );

  const existingAvaliacaoForActive = useMemo(() => {
    if (!loggedJurado || !activeEquipe) return null;
    return (
      avaliacoes.find(
        (a) => a.juradoId === loggedJurado.id && a.equipeId === activeEquipe.id
      ) ?? null
    );
  }, [avaliacoes, loggedJurado, activeEquipe]);

  const openEvaluationForm = (equipe: Equipe) => {
    if (!loggedJurado) return;
    const existing = avaliacoes.find(
      (a) => a.juradoId === loggedJurado.id && a.equipeId === equipe.id
    );
    const initialNotas: Record<string, number> = {};
    for (const c of sortedCriterios) {
      initialNotas[c.id] = existing?.notas[c.id] ?? 7.0;
    }
    setNotasForm(initialNotas);
    setObservacoesForm(existing?.observacoes ?? '');
    setActiveEquipeId(equipe.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const jurado = jurados.find((j) => j.id === selectedLoginId);
    if (!jurado) {
      setLoginError('Selecione seu nome na lista de jurados.');
      return;
    }
    if (pinInput.trim() !== jurado.pin.trim()) {
      setLoginError('PIN incorreto. Verifique com a organização do evento.');
      return;
    }

    sessionStorage.setItem(SESSION_JURADO_KEY, jurado.id);
    setLoggedJuradoId(jurado.id);
    setPinInput('');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_JURADO_KEY);
    setLoggedJuradoId(null);
    setActiveEquipeId(null);
    setSelectedLoginId('');
    setPinInput('');
  };

  const updateCriterionScore = (criterioId: string, nextValue: number) => {
    if (!config.votacaoAberta) return;
    setNotasForm((prev) => ({
      ...prev,
      [criterioId]: clampScore(nextValue),
    }));
  };

  const mediaParcial = useMemo(
    () => calcularMediaJurado(notasForm, sortedCriterios),
    [notasForm, sortedCriterios]
  );

  const handleConfirmVote = async () => {
    if (!loggedJurado || !activeEquipe) return;
    if (!config.votacaoAberta) {
      setFeedbackToast({
        type: 'error',
        message: 'A votação foi encerrada pela organização.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const saved = await submitAvaliacao({
        juradoId: loggedJurado.id,
        equipeId: activeEquipe.id,
        notas: notasForm,
        observacoes: observacoesForm,
      });
      setActiveEquipeId(null);
      setFeedbackToast({
        type: 'success',
        message: `Nota ${formatScore(saved.mediaJurado)} registrada para ${activeEquipe.nome}!`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFeedbackToast({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Erro ao salvar avaliação. Tente novamente.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const avaliacoesDoJurado = useMemo(() => {
    if (!loggedJurado) return new Map<string, number>();
    const map = new Map<string, number>();
    for (const av of avaliacoes) {
      if (av.juradoId === loggedJurado.id) {
        map.set(av.equipeId, calcularMediaJurado(av.notas, sortedCriterios));
      }
    }
    return map;
  }, [avaliacoes, loggedJurado, sortedCriterios]);

  // =========================================================================
  // TELA 1: LOGIN DO JURADO
  // =========================================================================
  if (!loggedJurado) {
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

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/85 p-6 shadow-xl sm:p-8">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                <UserCheck className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-white">Acesso do Jurado</h2>
              <p className="mt-1 text-sm text-slate-400">
                Selecione seu nome e informe o PIN de 4 dígitos fornecido pela
                organização.
              </p>
            </div>

            {jurados.length === 0 ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-sm text-amber-200">
                <AlertCircle className="mx-auto mb-2 h-6 w-6 text-amber-400" />
                Nenhum jurado cadastrado ainda. Solicite à organização o
                cadastro da banca no Painel Admin.
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label
                    htmlFor="jurado-select"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
                  >
                    Seu Nome na Banca
                  </label>
                  <select
                    id="jurado-select"
                    value={selectedLoginId}
                    onChange={(e) => {
                      setSelectedLoginId(e.target.value);
                      setLoginError(null);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3.5 text-sm text-white focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    required
                  >
                    <option value="">Selecione seu nome...</option>
                    {jurados.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.nome} — {j.instituicao}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="jurado-pin"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
                  >
                    PIN de 4 Dígitos
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="jurado-pin"
                      type="password"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4}
                      placeholder="••••"
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setLoginError(null);
                      }}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3.5 pl-10 pr-4 text-center font-mono text-2xl tracking-[0.6em] text-white placeholder:tracking-widest placeholder:text-slate-600 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      required
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3.5 text-sm font-bold text-slate-950 shadow-glow transition hover:brightness-110 active:scale-[0.99]"
                >
                  Acessar Cédula de Votação
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // TELA 3: FORMULÁRIO DE VOTAÇÃO DA EQUIPE
  // =========================================================================
  if (activeEquipe) {
    const isEditing = Boolean(existingAvaliacaoForActive);
    const isLocked = !config.votacaoAberta;

    return (
      <div className="flex min-h-screen flex-col pb-44 sm:pb-32">
        <InstitutionalHeader
          compact
          rightSlot={
            <button
              type="button"
              onClick={() => setActiveEquipeId(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Equipes
            </button>
          }
        />

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-5">
          {/* Cabeçalho da Equipe */}
          <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                Avaliando como {loggedJurado.nome}
              </span>
              {isEditing && (
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                  Editando avaliação enviada
                </span>
              )}
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-white sm:text-2xl">
              {activeEquipe.nome}
            </h2>
            <p className="mt-1 text-sm text-emerald-300/90">
              {activeEquipe.projeto}
            </p>
            {activeEquipe.integrantes && (
              <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-400">
                <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>{activeEquipe.integrantes}</span>
              </p>
            )}
          </div>

          {isLocked && (
            <div className="mb-5 flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
              <Lock className="h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <strong className="font-semibold">Votação encerrada.</strong>{' '}
                Não é mais possível enviar ou alterar notas.
              </div>
            </div>
          )}

          {/* Lista dos Critérios */}
          <div className="space-y-4">
            {sortedCriterios.map((crit, idx) => {
              const score = notasForm[crit.id] ?? 0;
              return (
                <div
                  key={crit.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800 font-mono text-xs font-bold text-emerald-400">
                          {idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-white">
                          {crit.titulo}
                        </h3>
                        {crit.peso !== 1 && (
                          <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                            Peso {crit.peso}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        {crit.descricao}
                      </p>
                    </div>

                    {/* Badge numérico grande */}
                    <div
                      className={`flex min-w-[68px] flex-col items-center justify-center rounded-2xl border px-3 py-2 ${scoreBadgeTone(
                        score
                      )}`}
                    >
                      <span className="font-mono text-2xl font-extrabold leading-none">
                        {score.toFixed(1)}
                      </span>
                      <span className="mt-0.5 text-[10px] opacity-75">/ 10</span>
                    </div>
                  </div>

                  {/* Controles táteis: -0.5 | Slider | +0.5 */}
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      disabled={isLocked || score <= 0}
                      onClick={() => updateCriterionScore(crit.id, score - 0.5)}
                      aria-label={`Diminuir 0.5 em ${crit.titulo}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-200 transition hover:border-emerald-500/60 hover:text-emerald-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-5 w-5" />
                    </button>

                    <div className="flex-1">
                      <input
                        type="range"
                        min={0}
                        max={10}
                        step={0.5}
                        disabled={isLocked}
                        value={score}
                        onChange={(e) =>
                          updateCriterionScore(crit.id, parseFloat(e.target.value))
                        }
                        aria-label={`Nota para ${crit.titulo}`}
                        className="agro-slider"
                      />
                      <div className="mt-1 flex justify-between px-0.5 font-mono text-[10px] text-slate-500">
                        <span>0</span>
                        <span>2.5</span>
                        <span>5.0</span>
                        <span>7.5</span>
                        <span>10</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isLocked || score >= 10}
                      onClick={() => updateCriterionScore(crit.id, score + 0.5)}
                      aria-label={`Aumentar 0.5 em ${crit.titulo}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-200 transition hover:border-emerald-500/60 hover:text-emerald-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Campo Opcional de Observações */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
              <label
                htmlFor="observacoes-equipe"
                className="mb-2 flex items-center gap-2 text-sm font-bold text-white"
              >
                <MessageSquare className="h-4 w-4 text-sky-400" />
                Observações / Feedback para a equipe
                <span className="text-xs font-normal text-slate-500">
                  (opcional)
                </span>
              </label>
              <textarea
                id="observacoes-equipe"
                rows={3}
                disabled={isLocked}
                value={observacoesForm}
                onChange={(e) => setObservacoesForm(e.target.value)}
                placeholder="Pontos fortes, sugestões técnicas ou comentários para a ata..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:opacity-50"
              />
            </div>
          </div>
        </main>

        {/* Barra Fixa Inferior: Média Parcial + Botão Enviar (com margem inferior no mobile para não sobrepor badges flutuantes) */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-950/95 px-4 pt-3.5 pb-14 backdrop-blur-lg sm:py-3.5">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 sm:gap-4">
            <div className="shrink-0">
              <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Sua Média Parcial
              </div>
              <div className="flex items-baseline gap-1 whitespace-nowrap">
                <span className="font-mono text-2xl font-extrabold text-emerald-400 sm:text-3xl">
                  {formatScore(mediaParcial)}
                </span>
                <span className="font-mono text-xs text-slate-500">/ 10</span>
              </div>
            </div>

            <button
              type="button"
              disabled={isLocked || isSaving}
              onClick={handleConfirmVote}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-glow transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-7"
            >
              {isLocked ? (
                <>
                  <Lock className="h-4 w-4 shrink-0" />
                  Encerrada
                </>
              ) : isSaving ? (
                'Enviando...'
              ) : (
                <>
                  <Send className="h-4 w-4 shrink-0" />
                  <span className="sm:hidden">
                    {isEditing ? 'Atualizar Nota' : 'Enviar Nota'}
                  </span>
                  <span className="hidden sm:inline">
                    {isEditing ? 'Atualizar Nota' : 'Confirmar e Enviar Nota'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TELA 2: LISTA DE EQUIPES DO JURADO
  // =========================================================================
  const totalAvaliadas = equipes.filter((e) =>
    avaliacoesDoJurado.has(e.id)
  ).length;

  return (
    <div className="flex min-h-screen flex-col">
      <InstitutionalHeader
        rightSlot={
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-rose-500/50 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Trocar Jurado
          </button>
        }
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
        {/* Toast de confirmação */}
        {feedbackToast && (
          <div
            className={`mb-5 flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
              feedbackToast.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {feedbackToast.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            )}
            <span>{feedbackToast.message}</span>
          </div>
        )}

        {/* Banner do Jurado */}
        <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wide text-emerald-400 uppercase">
                Jurado Conectado
              </p>
              <h2 className="mt-0.5 text-xl font-bold text-white">
                {loggedJurado.nome}
              </h2>
              <p className="text-xs text-slate-400">
                {loggedJurado.instituicao}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-left sm:text-right">
              <div className="text-[11px] text-slate-400">Seu Progresso</div>
              <div className="font-mono text-lg font-bold text-white">
                <span className="text-emerald-400">{totalAvaliadas}</span> /{' '}
                {equipes.length}{' '}
                <span className="font-sans text-xs font-normal text-slate-400">
                  equipes
                </span>
              </div>
            </div>
          </div>

          {/* Barra de progresso */}
          {equipes.length > 0 && (
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-300"
                style={{
                  width: `${Math.round((totalAvaliadas / equipes.length) * 100)}%`,
                }}
              />
            </div>
          )}
        </div>

        {!config.votacaoAberta && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <Lock className="h-5 w-5 shrink-0 text-rose-400" />
            <span>
              A votação foi encerrada pela organização. Você ainda pode
              consultar as notas enviadas.
            </span>
          </div>
        )}

        {/* Lista de Equipes */}
        <h3 className="mb-3 text-sm font-bold tracking-wide text-slate-300 uppercase">
          Equipes Participantes
        </h3>

        {equipes.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
            Nenhuma equipe cadastrada até o momento. Aguarde a organização
            liberar a lista.
          </div>
        ) : (
          <div className="space-y-3">
            {equipes.map((equipe, index) => {
              const notaEnviada = avaliacoesDoJurado.get(equipe.id);
              const isAvaliada = notaEnviada !== undefined;

              return (
                <button
                  key={equipe.id}
                  type="button"
                  onClick={() => openEvaluationForm(equipe)}
                  className={`group flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                    isAvaliada
                      ? 'border-emerald-500/35 bg-slate-900/90 hover:border-emerald-400/70'
                      : 'border-slate-800 bg-slate-900/75 hover:border-amber-400/60 hover:bg-slate-900'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        #{index + 1}
                      </span>
                      <h4 className="truncate text-base font-bold text-white sm:text-lg">
                        {equipe.nome}
                      </h4>
                    </div>

                    <p className="mt-1 line-clamp-2 text-xs text-slate-400 sm:text-sm">
                      {equipe.projeto}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {isAvaliada ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Avaliada — Nota: {formatScore(notaEnviada)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                          <Clock className="h-3.5 w-3.5" />
                          Pendente
                        </span>
                      )}

                      {isAvaliada && config.votacaoAberta && (
                        <span className="text-[11px] text-slate-500">
                          Toque para revisar ou editar
                        </span>
                      )}
                    </div>
                  </div>

                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-emerald-400" />
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
