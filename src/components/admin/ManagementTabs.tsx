import React, { useState } from 'react';
import {
  Check,
  Dices,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useHackathon } from '../../context/HackathonContext';
import { Criterio, Equipe, Jurado } from '../../types';

// =============================================================================
// GESTÃO DE EQUIPES
// =============================================================================
export const TeamsManager: React.FC = () => {
  const { equipes, saveEquipe, deleteEquipe } = useHackathon();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [projeto, setProjeto] = useState('');
  const [integrantes, setIntegrantes] = useState('');
  const [ordem, setOrdem] = useState<number>(equipes.length + 1);
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setNome('');
    setProjeto('');
    setIntegrantes('');
    setOrdem(equipes.length + 1);
  };

  const handleEdit = (eq: Equipe) => {
    setEditingId(eq.id);
    setNome(eq.nome);
    setProjeto(eq.projeto);
    setIntegrantes(eq.integrantes);
    setOrdem(eq.ordem);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setBusy(true);
    try {
      await saveEquipe({
        id: editingId ?? undefined,
        nome,
        projeto,
        integrantes,
        ordem: Number(ordem) || equipes.length + 1,
      });
      resetForm();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (eq: Equipe) => {
    if (!window.confirm(`Remover a equipe "${eq.nome}" e todas as suas notas?`)) {
      return;
    }
    await deleteEquipe(eq.id);
    if (editingId === eq.id) resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Formulário */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Editar Equipe' : 'Nova Equipe'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Nome da Equipe *
          </label>
          <input
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: AgroVision AI"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Projeto / Tema da Solução *
          </label>
          <input
            type="text"
            required
            value={projeto}
            onChange={(e) => setProjeto(e.target.value)}
            placeholder="Ex.: Detecção de pragas via drone e visão computacional"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Integrantes
          </label>
          <textarea
            rows={2}
            value={integrantes}
            onChange={(e) => setIntegrantes(e.target.value)}
            placeholder="Nomes separados por vírgula..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Ordem de Apresentação
          </label>
          <input
            type="number"
            min={1}
            value={ordem}
            onChange={(e) => setOrdem(parseInt(e.target.value, 10) || 1)}
            className="w-28 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Salvar Alterações' : 'Cadastrar Equipe'}
        </button>
      </form>

      {/* Lista */}
      <div className="space-y-3 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Equipes Cadastradas ({equipes.length})
          </h3>
        </div>

        {equipes.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
            Nenhuma equipe cadastrada ainda.
          </div>
        ) : (
          <div className="space-y-3">
            {equipes.map((eq) => (
              <div
                key={eq.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                      #{eq.ordem}
                    </span>
                    <h4 className="truncate font-bold text-white">{eq.nome}</h4>
                  </div>
                  <p className="mt-1 text-xs text-emerald-300/90">{eq.projeto}</p>
                  {eq.integrantes && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      <span className="truncate">{eq.integrantes}</span>
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEdit(eq)}
                    aria-label={`Editar ${eq.nome}`}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-sky-500/60 hover:text-sky-300"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(eq)}
                    aria-label={`Excluir ${eq.nome}`}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-rose-500/60 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// GESTÃO DE JURADOS
// =============================================================================
export const JudgesManager: React.FC = () => {
  const { jurados, saveJurado, deleteJurado } = useHackathon();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [instituicao, setInstituicao] = useState('');
  const [pin, setPin] = useState('');
  const [showPins, setShowPins] = useState(false);
  const [busy, setBusy] = useState(false);

  const generateRandomPin = () => {
    const val = Math.floor(1000 + Math.random() * 9000).toString();
    setPin(val);
  };

  const resetForm = () => {
    setEditingId(null);
    setNome('');
    setInstituicao('');
    setPin('');
  };

  const handleEdit = (j: Jurado) => {
    setEditingId(j.id);
    setNome(j.nome);
    setInstituicao(j.instituicao);
    setPin(j.pin);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || pin.trim().length !== 4) return;
    setBusy(true);
    try {
      await saveJurado({
        id: editingId ?? undefined,
        nome,
        instituicao: instituicao || 'Banca Avaliadora',
        pin: pin.trim(),
      });
      resetForm();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (j: Jurado) => {
    if (!window.confirm(`Remover o jurado "${j.nome}" e todas as suas avaliações?`)) {
      return;
    }
    await deleteJurado(j.id);
    if (editingId === j.id) resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Formulário */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Editar Jurado' : 'Novo Jurado'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Nome Completo *
          </label>
          <input
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Eng. Ricardo Góes"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Instituição / Empresa *
          </label>
          <input
            type="text"
            required
            value={instituicao}
            onChange={(e) => setInstituicao(e.target.value)}
            placeholder="Ex.: Góes Agricultura ou Fatec Capão Bonito"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            PIN de Acesso (4 dígitos) *
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              required
              value={pin}
              onChange={(e) =>
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4))
              }
              placeholder="1234"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-base tracking-widest text-white focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={generateRandomPin}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
            >
              <Dices className="h-4 w-4" />
              Gerar
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy || pin.length !== 4}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Salvar Alterações' : 'Cadastrar Jurado'}
        </button>
      </form>

      {/* Lista */}
      <div className="space-y-3 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Banca Avaliadora ({jurados.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowPins((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
          >
            {showPins ? (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Ocultar PINs
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Exibir PINs
              </>
            )}
          </button>
        </div>

        {jurados.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
            Nenhum jurado cadastrado ainda.
          </div>
        ) : (
          <div className="space-y-3">
            {jurados.map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="truncate font-bold text-white">{j.nome}</h4>
                  <p className="text-xs text-slate-400">{j.instituicao}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-xs text-emerald-300">
                    PIN: {showPins ? j.pin : '••••'}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEdit(j)}
                    aria-label={`Editar ${j.nome}`}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-sky-500/60 hover:text-sky-300"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(j)}
                    aria-label={`Excluir ${j.nome}`}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-rose-500/60 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// GESTÃO DE CRITÉRIOS
// =============================================================================
export const CriteriaManager: React.FC = () => {
  const { criterios, saveCriterio, deleteCriterio, resetCriteriosPadrao } =
    useHackathon();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [peso, setPeso] = useState<number>(1);
  const [ordem, setOrdem] = useState<number>(criterios.length + 1);
  const [busy, setBusy] = useState(false);

  const sorted = [...criterios].sort((a, b) => a.ordem - b.ordem);

  const resetForm = () => {
    setEditingId(null);
    setTitulo('');
    setDescricao('');
    setPeso(1);
    setOrdem(criterios.length + 1);
  };

  const handleEdit = (c: Criterio) => {
    setEditingId(c.id);
    setTitulo(c.titulo);
    setDescricao(c.descricao);
    setPeso(c.peso);
    setOrdem(c.ordem);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    setBusy(true);
    try {
      await saveCriterio({
        id: editingId ?? undefined,
        titulo,
        descricao,
        peso: peso > 0 ? peso : 1,
        ordem: ordem || criterios.length + 1,
      });
      resetForm();
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        'Restaurar os 8 critérios oficiais padrão do Hackathon? Critérios extras serão removidos.'
      )
    ) {
      return;
    }
    await resetCriteriosPadrao();
    resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Editar Critério' : 'Adicionar Critério Extra'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Título do Critério *
          </label>
          <input
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Sustentabilidade Ambiental"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-300">
            Descrição Detalhada *
          </label>
          <textarea
            rows={3}
            required
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Explique o que a banca deve observar neste critério..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Peso (Padrão: 1)
            </label>
            <input
              type="number"
              min={0.5}
              max={5}
              step={0.5}
              value={peso}
              onChange={(e) => setPeso(parseFloat(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Ordem
            </label>
            <input
              type="number"
              min={1}
              value={ordem}
              onChange={(e) => setOrdem(parseInt(e.target.value, 10) || 1)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>

        <p className="text-[11px] text-slate-500">
          Com todos os pesos em <strong>1</strong>, a nota do jurado é a média
          aritmética simples dos critérios.
        </p>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Salvar Critério' : 'Adicionar Critério'}
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">
            Critérios Ativos ({sorted.length})
          </h3>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-500/50 hover:text-amber-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar 8 Oficiais
          </button>
        </div>

        <div className="space-y-2.5">
          {sorted.map((c, idx) => (
            <div
              key={c.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800 font-mono text-xs font-bold text-emerald-400">
                    {idx + 1}
                  </span>
                  <h4 className="font-bold text-white">{c.titulo}</h4>
                  <span className="rounded-md border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Peso {c.peso}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{c.descricao}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(c)}
                  aria-label={`Editar critério ${c.titulo}`}
                  className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-sky-500/60 hover:text-sky-300"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={sorted.length <= 1}
                  onClick={() => deleteCriterio(c.id)}
                  aria-label={`Remover critério ${c.titulo}`}
                  className="rounded-xl border border-slate-700 bg-slate-950 p-2 text-slate-300 hover:border-rose-500/60 hover:text-rose-300 disabled:opacity-35"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
