import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Database,
  Download,
  KeyRound,
  Link2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useHackathon } from '../../context/HackathonContext';
import {
  buildShareableFirebaseUrl,
  getEffectiveFirebaseConfig,
  parseFirebaseConfigInput,
} from '../../services/firebase';

export const SettingsTab: React.FC = () => {
  const {
    config,
    storageMode,
    firebaseProjectId,
    firebaseSource,
    updateConfig,
    loadDemoData,
    clearOnlyVotes,
    clearAllData,
    exportBackupJSON,
    importBackupJSON,
    configureFirebase,
    disconnectFirebase,
  } = useHackathon();

  // Firebase input state
  const [fbInput, setFbInput] = useState('');
  const [fbStatus, setFbStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Event config state
  const [titulo, setTitulo] = useState(config.titulo);
  const [subtitulo, setSubtitulo] = useState(config.subtitulo);
  const [newAdminPin, setNewAdminPin] = useState(config.adminPin);
  const [savedConfigMsg, setSavedConfigMsg] = useState<string | null>(null);

  // Demo & Reset state
  const [busyAction, setBusyAction] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetScope, setResetScope] = useState<'votes' | 'all'>('votes');
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetConfirmText, setResetConfirmText] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveFb = getEffectiveFirebaseConfig();
  const shareableUrl = effectiveFb.config
    ? buildShareableFirebaseUrl(effectiveFb.config)
    : null;

  const handleConnectFirebase = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbStatus(null);
    try {
      const parsed = parseFirebaseConfigInput(fbInput);
      await configureFirebase(parsed);
      setFbInput('');
      setFbStatus({
        type: 'success',
        message: `Conectado ao projeto Firebase "${parsed.projectId}" em tempo real!`,
      });
    } catch (err) {
      setFbStatus({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Erro ao interpretar a configuração do Firebase.',
      });
    }
  };

  const handleCopyShareableUrl = async () => {
    if (!shareableUrl) return;
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch {
      window.prompt('Copie o link abaixo para enviar aos jurados:', shareableUrl);
    }
  };

  const handleSaveEventConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newAdminPin.trim().length < 4) return;
    await updateConfig({
      titulo: titulo.trim() || config.titulo,
      subtitulo: subtitulo.trim() || config.subtitulo,
      adminPin: newAdminPin.trim(),
    });
    setSavedConfigMsg('Configurações do evento salvas com sucesso!');
    setTimeout(() => setSavedConfigMsg(null), 3500);
  };

  const handleLoadDemo = async () => {
    setBusyAction(true);
    try {
      await loadDemoData();
      setFbStatus({
        type: 'success',
        message:
          'Dados de demonstração carregados (4 equipes, 5 jurados com PINs 1001–1005 e votos simulados).',
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackupJSON(text);
      setFbStatus({
        type: 'success',
        message: 'Backup JSON importado e restaurado com sucesso!',
      });
    } catch (err) {
      setFbStatus({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Falha ao importar backup JSON.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const openResetModal = () => {
    setResetScope('votes');
    setResetStep(1);
    setResetConfirmText('');
    setResetModalOpen(true);
  };

  const executeReset = async () => {
    if (resetConfirmText.trim().toUpperCase() !== 'ZERAR') return;
    setBusyAction(true);
    try {
      if (resetScope === 'votes') {
        await clearOnlyVotes();
      } else {
        await clearAllData();
      }
      setResetModalOpen(false);
      setFbStatus({
        type: 'success',
        message:
          resetScope === 'votes'
            ? 'Todas as avaliações foram zeradas. Equipes e jurados foram mantidos.'
            : 'Todos os dados de teste foram limpos e os 8 critérios oficiais foram restaurados.',
      });
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="space-y-6">
      {fbStatus && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
            fbStatus.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
          }`}
        >
          {fbStatus.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
          )}
          <span>{fbStatus.message}</span>
        </div>
      )}

      {/* 1. Firebase Firestore Real-Time */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`rounded-2xl border p-3 ${
                storageMode === 'firebase'
                  ? 'border-sky-500/40 bg-sky-500/15 text-sky-400'
                  : 'border-slate-700 bg-slate-800 text-slate-400'
              }`}
            >
              {storageMode === 'firebase' ? (
                <Cloud className="h-6 w-6" />
              ) : (
                <CloudOff className="h-6 w-6" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Sincronização em Tempo Real (Firebase Firestore)
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                {storageMode === 'firebase'
                  ? `Conectado ao projeto "${firebaseProjectId}" (origem: ${
                      firebaseSource === 'env'
                        ? 'variáveis de ambiente'
                        : 'configuração local'
                    }).`
                  : 'Modo Local Offline ativo (localStorage). Cole abaixo o objeto firebaseConfig para sincronizar todos os celulares dos jurados em tempo real.'}
              </p>
            </div>
          </div>

          {storageMode === 'firebase' && firebaseSource === 'localStorage' && (
            <button
              type="button"
              onClick={disconnectFirebase}
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              Desconectar e Voltar ao Modo Local
            </button>
          )}
        </div>

        {/* Link Compartilhável para Jurados */}
        {shareableUrl && (
          <div className="mt-5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <Link2 className="h-4 w-4" />
                  Link Pronto para Enviar aos Jurados (WhatsApp / QR Code)
                </div>
                <p className="mt-1 truncate font-mono text-[11px] text-slate-300">
                  {shareableUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyShareableUrl}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedLink ? 'Link Copiado!' : 'Copiar Link'}
              </button>
            </div>
          </div>
        )}

        {/* Formulário de Colar Config */}
        <form onSubmit={handleConnectFirebase} className="mt-5 space-y-3">
          <label className="block text-xs font-semibold text-slate-300">
            Colar configuração do Firebase (JSON ou trecho{' '}
            <code className="text-sky-300">const firebaseConfig = {'{...}'}</code>
            )
          </label>
          <textarea
            rows={4}
            value={fbInput}
            onChange={(e) => setFbInput(e.target.value)}
            placeholder={`{\n  "apiKey": "...",\n  "authDomain": "...firebaseapp.com",\n  "projectId": "...",\n  "storageBucket": "...",\n  "messagingSenderId": "...",\n  "appId": "..."\n}`}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!fbInput.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:opacity-45"
          >
            <Cloud className="h-4 w-4" />
            Salvar e Conectar ao Firestore
          </button>
        </form>
      </section>

      {/* 2. Utilitários de Dados, Demonstração, Backup e Reset */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Database className="h-5 w-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white">
            Dados de Demonstração, Backup e Contingência
          </h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            disabled={busyAction}
            onClick={handleLoadDemo}
            className="flex flex-col items-start gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-left transition hover:border-emerald-400 hover:bg-emerald-500/15 disabled:opacity-50"
          >
            <Sparkles className="h-5 w-5 text-emerald-400" />
            <div>
              <div className="text-sm font-bold text-white">
                Carregar Dados de Demonstração
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                4 equipes, 5 jurados (PINs 1001–1005) e votos simulados.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={exportBackupJSON}
            className="flex flex-col items-start gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 p-4 text-left transition hover:border-sky-500/60"
          >
            <Download className="h-5 w-5 text-sky-400" />
            <div>
              <div className="text-sm font-bold text-white">
                Exportar Backup JSON
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Salva equipes, jurados, critérios e votos em arquivo local.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-start gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 p-4 text-left transition hover:border-sky-500/60"
          >
            <Upload className="h-5 w-5 text-teal-400" />
            <div>
              <div className="text-sm font-bold text-white">
                Importar Backup JSON
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Restaura os dados a partir de um arquivo de contingência.
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </button>

          <button
            type="button"
            onClick={openResetModal}
            className="flex flex-col items-start gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-left transition hover:border-rose-400 hover:bg-rose-500/15"
          >
            <Trash2 className="h-5 w-5 text-rose-400" />
            <div>
              <div className="text-sm font-bold text-rose-200">
                Zerar Votação / Limpar Tudo
              </div>
              <div className="mt-0.5 text-[11px] text-rose-300/70">
                Limpa testes antes do início oficial (confirmação dupla).
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Identidade do Evento e PIN Admin */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-sky-400" />
          <h3 className="text-base font-bold text-white">
            Identidade do Evento e PIN do Administrador
          </h3>
        </div>

        <form
          onSubmit={handleSaveEventConfig}
          className="grid gap-4 sm:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Título do Evento
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Subtítulo Institucional
            </label>
            <input
              type="text"
              value={subtitulo}
              onChange={(e) => setSubtitulo(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              PIN da Organização (mín. 4 caracteres)
            </label>
            <input
              type="text"
              minLength={4}
              value={newAdminPin}
              onChange={(e) => setNewAdminPin(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Salvar Configurações
            </button>
            {savedConfigMsg && (
              <span className="text-xs font-medium text-emerald-300">
                {savedConfigMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Modal de Confirmação Dupla para Zerar Dados */}
      {resetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h4 className="text-lg font-extrabold text-white">
                Confirmação de Limpeza ({resetStep}/2)
              </h4>
            </div>

            {resetStep === 1 ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-slate-300">
                  Escolha o que deseja apagar. Esta ação não pode ser desfeita
                  (recomendamos exportar um Backup JSON antes).
                </p>

                <div className="space-y-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-700 bg-slate-950 p-3.5">
                    <input
                      type="radio"
                      name="resetScope"
                      checked={resetScope === 'votes'}
                      onChange={() => setResetScope('votes')}
                      className="mt-1 accent-rose-500"
                    />
                    <div>
                      <div className="text-sm font-bold text-white">
                        Zerar apenas as notas/votos
                      </div>
                      <div className="text-xs text-slate-400">
                        Mantém equipes, jurados e critérios cadastrados.
                      </div>
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-700 bg-slate-950 p-3.5">
                    <input
                      type="radio"
                      name="resetScope"
                      checked={resetScope === 'all'}
                      onChange={() => setResetScope('all')}
                      className="mt-1 accent-rose-500"
                    />
                    <div>
                      <div className="text-sm font-bold text-rose-300">
                        Limpar TUDO (equipes, jurados e votos)
                      </div>
                      <div className="text-xs text-slate-400">
                        Zera o sistema completamente e restaura os 8 critérios
                        oficiais.
                      </div>
                    </div>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(false)}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStep(2)}
                    className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400"
                  >
                    Continuar para Etapa 2
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-slate-300">
                  Para confirmar que deseja{' '}
                  <strong className="text-rose-300">
                    {resetScope === 'votes'
                      ? 'apagar todos os votos'
                      : 'limpar todas as equipes, jurados e votos'}
                  </strong>
                  , digite <code className="font-bold text-rose-400">ZERAR</code>{' '}
                  no campo abaixo:
                </p>

                <input
                  type="text"
                  autoFocus
                  value={resetConfirmText}
                  onChange={(e) => setResetConfirmText(e.target.value)}
                  placeholder="Digite ZERAR"
                  className="w-full rounded-xl border border-rose-500/50 bg-slate-950 px-3.5 py-2.5 text-center font-mono text-base font-bold tracking-widest text-white uppercase focus:outline-none"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetStep(1)}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    disabled={
                      busyAction ||
                      resetConfirmText.trim().toUpperCase() !== 'ZERAR'
                    }
                    onClick={executeReset}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {busyAction ? 'Limpando...' : 'Confirmar Exclusão'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
