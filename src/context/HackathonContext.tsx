import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Avaliacao,
  BackupPayload,
  ConfigEvento,
  Criterio,
  Equipe,
  FirebaseConfig,
  Jurado,
  StorageMode,
  TeamRankingEntry,
} from '../types';
import {
  buildDemoData,
  DEFAULT_CONFIG,
  DEFAULT_CRITERIOS,
} from '../data/defaults';
import {
  clearSavedFirebaseConfig,
  ingestFirebaseConfigFromUrl,
  initializeFirebaseConnection,
  saveFirebaseConfig,
  teardownFirebaseConnection,
} from '../services/firebase';
import { calcularMediaJurado, calcularRanking, clampScore } from '../utils/scoring';

const LS_KEYS = {
  config: 'hackathon_fatec_config',
  criterios: 'hackathon_fatec_criterios',
  equipes: 'hackathon_fatec_equipes',
  jurados: 'hackathon_fatec_jurados',
  avaliacoes: 'hackathon_fatec_avaliacoes',
} as const;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface HackathonContextValue {
  config: ConfigEvento;
  criterios: Criterio[];
  equipes: Equipe[];
  jurados: Jurado[];
  avaliacoes: Avaliacao[];
  ranking: TeamRankingEntry[];
  storageMode: StorageMode;
  firebaseProjectId: string | null;
  firebaseSource: 'env' | 'localStorage' | 'none';
  isLoading: boolean;
  syncError: string | null;

  // Admin & Event Actions
  toggleVotacao: (aberta: boolean) => Promise<void>;
  updateConfig: (partial: Partial<ConfigEvento>) => Promise<void>;

  // CRUD Equipes
  saveEquipe: (equipe: Omit<Equipe, 'id' | 'criadoEm'> & { id?: string }) => Promise<void>;
  deleteEquipe: (equipeId: string) => Promise<void>;

  // CRUD Jurados
  saveJurado: (jurado: Omit<Jurado, 'id' | 'criadoEm'> & { id?: string }) => Promise<void>;
  deleteJurado: (juradoId: string) => Promise<void>;

  // CRUD Critérios
  saveCriterio: (criterio: Omit<Criterio, 'id'> & { id?: string }) => Promise<void>;
  deleteCriterio: (criterioId: string) => Promise<void>;
  resetCriteriosPadrao: () => Promise<void>;

  // Avaliação do Jurado
  submitAvaliacao: (params: {
    juradoId: string;
    equipeId: string;
    notas: Record<string, number>;
    observacoes: string;
  }) => Promise<Avaliacao>;

  // Utilitários
  loadDemoData: () => Promise<void>;
  clearOnlyVotes: () => Promise<void>;
  clearAllData: () => Promise<void>;
  exportBackupJSON: () => void;
  importBackupJSON: (rawJson: string) => Promise<void>;
  configureFirebase: (cfg: FirebaseConfig) => Promise<void>;
  disconnectFirebase: () => Promise<void>;
}

const HackathonContext = createContext<HackathonContextValue | null>(null);

export const HackathonProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<ConfigEvento>(() =>
    readLocal(LS_KEYS.config, DEFAULT_CONFIG)
  );
  const [criterios, setCriterios] = useState<Criterio[]>(() =>
    readLocal(LS_KEYS.criterios, DEFAULT_CRITERIOS)
  );
  const [equipes, setEquipes] = useState<Equipe[]>(() =>
    readLocal(LS_KEYS.equipes, [])
  );
  const [jurados, setJurados] = useState<Jurado[]>(() =>
    readLocal(LS_KEYS.jurados, [])
  );
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>(() =>
    readLocal(LS_KEYS.avaliacoes, [])
  );

  const [storageMode, setStorageMode] = useState<StorageMode>('local');
  const [firebaseProjectId, setFirebaseProjectId] = useState<string | null>(null);
  const [firebaseSource, setFirebaseSource] = useState<'env' | 'localStorage' | 'none'>('none');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const dbRef = useRef<Firestore | null>(null);
  const unsubsRef = useRef<Array<() => void>>([]);
  const configRef = useRef<ConfigEvento>(config);
  configRef.current = config;

  const cleanupListeners = useCallback(() => {
    unsubsRef.current.forEach((unsub) => {
      try {
        unsub();
      } catch {
        // ignora
      }
    });
    unsubsRef.current = [];
  }, []);

  const hydrateFromLocal = useCallback(() => {
    setConfig(readLocal(LS_KEYS.config, DEFAULT_CONFIG));
    setCriterios(readLocal(LS_KEYS.criterios, DEFAULT_CRITERIOS));
    setEquipes(readLocal(LS_KEYS.equipes, []));
    setJurados(readLocal(LS_KEYS.jurados, []));
    setAvaliacoes(readLocal(LS_KEYS.avaliacoes, []));
  }, []);

  const attachFirestoreListeners = useCallback(
    (db: Firestore) => {
      cleanupListeners();
      setSyncError(null);

      // 1. config_evento/principal
      const unsubConfig = onSnapshot(
        doc(db, 'config_evento', 'principal'),
        async (snap) => {
          if (snap.exists()) {
            const data = snap.data() as ConfigEvento;
            setConfig({
              titulo: data.titulo ?? DEFAULT_CONFIG.titulo,
              subtitulo: data.subtitulo ?? DEFAULT_CONFIG.subtitulo,
              votacaoAberta:
                typeof data.votacaoAberta === 'boolean'
                  ? data.votacaoAberta
                  : true,
              adminPin: data.adminPin ?? DEFAULT_CONFIG.adminPin,
              atualizadoEm: data.atualizadoEm ?? new Date().toISOString(),
            });
          } else {
            // Inicializa documento padrão na primeira execução
            try {
              await setDoc(doc(db, 'config_evento', 'principal'), {
                ...DEFAULT_CONFIG,
                adminAuthPin: DEFAULT_CONFIG.adminPin,
              });
            } catch {
              // Pode falhar se regras exigirem criação manual; mantém padrão local
            }
          }
        },
        (err) => {
          console.error('Erro listener config_evento:', err);
          setSyncError(
            'Não foi possível ler o Firestore. Verifique as credenciais e as regras de segurança (firestore.rules).'
          );
        }
      );

      // 2. criterios
      const unsubCriterios = onSnapshot(
        collection(db, 'criterios'),
        async (snap) => {
          if (snap.empty) {
            setCriterios(DEFAULT_CRITERIOS);
            try {
              const batch = writeBatch(db);
              DEFAULT_CRITERIOS.forEach((c) => {
                batch.set(doc(db, 'criterios', c.id), {
                  ...c,
                  adminAuthPin: configRef.current.adminPin,
                });
              });
              await batch.commit();
            } catch {
              // Mantém os 8 critérios padrão em memória
            }
          } else {
            const list = snap.docs
              .map((d) => d.data() as Criterio)
              .sort((a, b) => a.ordem - b.ordem);
            setCriterios(list);
          }
        },
        (err) => console.error('Erro listener criterios:', err)
      );

      // 3. equipes
      const unsubEquipes = onSnapshot(
        collection(db, 'equipes'),
        (snap) => {
          const list = snap.docs
            .map((d) => d.data() as Equipe)
            .sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome));
          setEquipes(list);
        },
        (err) => console.error('Erro listener equipes:', err)
      );

      // 4. jurados
      const unsubJurados = onSnapshot(
        collection(db, 'jurados'),
        (snap) => {
          const list = snap.docs
            .map((d) => d.data() as Jurado)
            .sort((a, b) => a.nome.localeCompare(b.nome));
          setJurados(list);
        },
        (err) => console.error('Erro listener jurados:', err)
      );

      // 5. avaliacoes
      const unsubAvaliacoes = onSnapshot(
        collection(db, 'avaliacoes'),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as Avaliacao);
          setAvaliacoes(list);
        },
        (err) => console.error('Erro listener avaliacoes:', err)
      );

      unsubsRef.current = [
        unsubConfig,
        unsubCriterios,
        unsubEquipes,
        unsubJurados,
        unsubAvaliacoes,
      ];
    },
    [cleanupListeners]
  );

  const bootStorage = useCallback(async () => {
    setIsLoading(true);
    const { db, source, projectId } = await initializeFirebaseConnection();
    if (db) {
      dbRef.current = db;
      setStorageMode('firebase');
      setFirebaseProjectId(projectId);
      setFirebaseSource(source);
      attachFirestoreListeners(db);
    } else {
      cleanupListeners();
      dbRef.current = null;
      setStorageMode('local');
      setFirebaseProjectId(null);
      setFirebaseSource('none');
      hydrateFromLocal();
    }
    setIsLoading(false);
  }, [attachFirestoreListeners, cleanupListeners, hydrateFromLocal]);

  useEffect(() => {
    void bootStorage();
    const handleHashChange = () => {
      if (ingestFirebaseConfigFromUrl()) {
        void bootStorage();
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      cleanupListeners();
    };
  }, [bootStorage, cleanupListeners]);

  // Sincronização entre abas no modo local (localStorage)
  useEffect(() => {
    if (storageMode !== 'local') return;
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || Object.values(LS_KEYS).includes(e.key as (typeof LS_KEYS)[keyof typeof LS_KEYS])) {
        hydrateFromLocal();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageMode, hydrateFromLocal]);

  const adminPinPayload = () => ({ adminAuthPin: configRef.current.adminPin });

  const updateConfig = useCallback(async (partial: Partial<ConfigEvento>) => {
    const next: ConfigEvento = {
      ...configRef.current,
      ...partial,
      atualizadoEm: new Date().toISOString(),
    };

    if (dbRef.current) {
      await setDoc(doc(dbRef.current, 'config_evento', 'principal'), {
        ...next,
        ...adminPinPayload(),
      });
    } else {
      setConfig(next);
      writeLocal(LS_KEYS.config, next);
    }
  }, []);

  const toggleVotacao = useCallback(
    async (aberta: boolean) => {
      await updateConfig({ votacaoAberta: aberta });
    },
    [updateConfig]
  );

  const saveEquipe = useCallback(
    async (input: Omit<Equipe, 'id' | 'criadoEm'> & { id?: string }) => {
      const existing = input.id ? equipes.find((e) => e.id === input.id) : undefined;
      const item: Equipe = {
        id: existing?.id ?? generateId('eq'),
        nome: input.nome.trim(),
        projeto: input.projeto.trim(),
        integrantes: input.integrantes.trim(),
        ordem: input.ordem || equipes.length + 1,
        criadoEm: existing?.criadoEm ?? new Date().toISOString(),
      };

      if (dbRef.current) {
        await setDoc(doc(dbRef.current, 'equipes', item.id), {
          ...item,
          ...adminPinPayload(),
        });
      } else {
        const next = existing
          ? equipes.map((e) => (e.id === item.id ? item : e))
          : [...equipes, item];
        next.sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome));
        setEquipes(next);
        writeLocal(LS_KEYS.equipes, next);
      }
    },
    [equipes]
  );

  const deleteEquipe = useCallback(
    async (equipeId: string) => {
      if (dbRef.current) {
        await deleteDoc(doc(dbRef.current, 'equipes', equipeId));
        const related = avaliacoes.filter((a) => a.equipeId === equipeId);
        if (related.length > 0) {
          const batch = writeBatch(dbRef.current);
          related.forEach((a) => {
            batch.delete(doc(dbRef.current!, 'avaliacoes', a.id));
          });
          await batch.commit();
        }
      } else {
        const nextEquipes = equipes.filter((e) => e.id !== equipeId);
        const nextAval = avaliacoes.filter((a) => a.equipeId !== equipeId);
        setEquipes(nextEquipes);
        setAvaliacoes(nextAval);
        writeLocal(LS_KEYS.equipes, nextEquipes);
        writeLocal(LS_KEYS.avaliacoes, nextAval);
      }
    },
    [equipes, avaliacoes]
  );

  const saveJurado = useCallback(
    async (input: Omit<Jurado, 'id' | 'criadoEm'> & { id?: string }) => {
      const existing = input.id ? jurados.find((j) => j.id === input.id) : undefined;
      const item: Jurado = {
        id: existing?.id ?? generateId('jur'),
        nome: input.nome.trim(),
        instituicao: input.instituicao.trim(),
        pin: input.pin.trim(),
        criadoEm: existing?.criadoEm ?? new Date().toISOString(),
      };

      if (dbRef.current) {
        await setDoc(doc(dbRef.current, 'jurados', item.id), {
          ...item,
          ...adminPinPayload(),
        });
      } else {
        const next = existing
          ? jurados.map((j) => (j.id === item.id ? item : j))
          : [...jurados, item];
        next.sort((a, b) => a.nome.localeCompare(b.nome));
        setJurados(next);
        writeLocal(LS_KEYS.jurados, next);
      }
    },
    [jurados]
  );

  const deleteJurado = useCallback(
    async (juradoId: string) => {
      if (dbRef.current) {
        await deleteDoc(doc(dbRef.current, 'jurados', juradoId));
        const related = avaliacoes.filter((a) => a.juradoId === juradoId);
        if (related.length > 0) {
          const batch = writeBatch(dbRef.current);
          related.forEach((a) => {
            batch.delete(doc(dbRef.current!, 'avaliacoes', a.id));
          });
          await batch.commit();
        }
      } else {
        const nextJurados = jurados.filter((j) => j.id !== juradoId);
        const nextAval = avaliacoes.filter((a) => a.juradoId !== juradoId);
        setJurados(nextJurados);
        setAvaliacoes(nextAval);
        writeLocal(LS_KEYS.jurados, nextJurados);
        writeLocal(LS_KEYS.avaliacoes, nextAval);
      }
    },
    [jurados, avaliacoes]
  );

  const saveCriterio = useCallback(
    async (input: Omit<Criterio, 'id'> & { id?: string }) => {
      const existing = input.id
        ? criterios.find((c) => c.id === input.id)
        : undefined;
      const item: Criterio = {
        id: existing?.id ?? generateId('crit'),
        ordem: input.ordem || criterios.length + 1,
        titulo: input.titulo.trim(),
        descricao: input.descricao.trim(),
        peso: input.peso > 0 ? input.peso : 1,
      };

      if (dbRef.current) {
        await setDoc(doc(dbRef.current, 'criterios', item.id), {
          ...item,
          ...adminPinPayload(),
        });
      } else {
        const next = existing
          ? criterios.map((c) => (c.id === item.id ? item : c))
          : [...criterios, item];
        next.sort((a, b) => a.ordem - b.ordem);
        setCriterios(next);
        writeLocal(LS_KEYS.criterios, next);
      }
    },
    [criterios]
  );

  const deleteCriterio = useCallback(
    async (criterioId: string) => {
      if (dbRef.current) {
        await deleteDoc(doc(dbRef.current, 'criterios', criterioId));
      } else {
        const next = criterios.filter((c) => c.id !== criterioId);
        setCriterios(next);
        writeLocal(LS_KEYS.criterios, next);
      }
    },
    [criterios]
  );

  const resetCriteriosPadrao = useCallback(async () => {
    if (dbRef.current) {
      const snap = await getDocs(collection(dbRef.current, 'criterios'));
      const batch = writeBatch(dbRef.current);
      snap.docs.forEach((d) => batch.delete(d.ref));
      DEFAULT_CRITERIOS.forEach((c) => {
        batch.set(doc(dbRef.current!, 'criterios', c.id), {
          ...c,
          ...adminPinPayload(),
        });
      });
      await batch.commit();
    } else {
      setCriterios(DEFAULT_CRITERIOS);
      writeLocal(LS_KEYS.criterios, DEFAULT_CRITERIOS);
    }
  }, []);

  const submitAvaliacao = useCallback(
    async ({
      juradoId,
      equipeId,
      notas,
      observacoes,
    }: {
      juradoId: string;
      equipeId: string;
      notas: Record<string, number>;
      observacoes: string;
    }): Promise<Avaliacao> => {
      if (!configRef.current.votacaoAberta) {
        throw new Error('A votação está encerrada pela organização.');
      }

      const sanitizedNotas: Record<string, number> = {};
      for (const crit of criterios) {
        sanitizedNotas[crit.id] = clampScore(notas[crit.id] ?? 0);
      }

      const mediaJurado =
        Math.round(calcularMediaJurado(sanitizedNotas, criterios) * 100) / 100;

      const id = `${juradoId}_${equipeId}`;
      const record: Avaliacao = {
        id,
        juradoId,
        equipeId,
        notas: sanitizedNotas,
        mediaJurado,
        observacoes: observacoes.trim(),
        atualizadoEm: new Date().toISOString(),
      };

      if (dbRef.current) {
        await setDoc(doc(dbRef.current, 'avaliacoes', id), record);
      } else {
        const exists = avaliacoes.some((a) => a.id === id);
        const next = exists
          ? avaliacoes.map((a) => (a.id === id ? record : a))
          : [...avaliacoes, record];
        setAvaliacoes(next);
        writeLocal(LS_KEYS.avaliacoes, next);
      }

      return record;
    },
    [criterios, avaliacoes]
  );

  const loadDemoData = useCallback(async () => {
    const demo = buildDemoData();
    if (dbRef.current) {
      const batch = writeBatch(dbRef.current);
      // Garante critérios padrão
      DEFAULT_CRITERIOS.forEach((c) => {
        batch.set(doc(dbRef.current!, 'criterios', c.id), {
          ...c,
          ...adminPinPayload(),
        });
      });
      demo.equipes.forEach((e) => {
        batch.set(doc(dbRef.current!, 'equipes', e.id), {
          ...e,
          ...adminPinPayload(),
        });
      });
      demo.jurados.forEach((j) => {
        batch.set(doc(dbRef.current!, 'jurados', j.id), {
          ...j,
          ...adminPinPayload(),
        });
      });
      demo.avaliacoes.forEach((a) => {
        batch.set(doc(dbRef.current!, 'avaliacoes', a.id), {
          ...a,
          ...adminPinPayload(),
        });
      });
      await batch.commit();
    } else {
      setCriterios(DEFAULT_CRITERIOS);
      setEquipes(demo.equipes);
      setJurados(demo.jurados);
      setAvaliacoes(demo.avaliacoes);
      writeLocal(LS_KEYS.criterios, DEFAULT_CRITERIOS);
      writeLocal(LS_KEYS.equipes, demo.equipes);
      writeLocal(LS_KEYS.jurados, demo.jurados);
      writeLocal(LS_KEYS.avaliacoes, demo.avaliacoes);
    }
  }, []);

  const clearOnlyVotes = useCallback(async () => {
    if (dbRef.current) {
      const snap = await getDocs(collection(dbRef.current, 'avaliacoes'));
      const batch = writeBatch(dbRef.current);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    } else {
      setAvaliacoes([]);
      writeLocal(LS_KEYS.avaliacoes, []);
    }
  }, []);

  const clearAllData = useCallback(async () => {
    if (dbRef.current) {
      const colNames = ['equipes', 'jurados', 'avaliacoes'] as const;
      const batch = writeBatch(dbRef.current);
      for (const name of colNames) {
        const snap = await getDocs(collection(dbRef.current, name));
        snap.docs.forEach((d) => batch.delete(d.ref));
      }
      // Restaura critérios padrão
      const critSnap = await getDocs(collection(dbRef.current, 'criterios'));
      critSnap.docs.forEach((d) => batch.delete(d.ref));
      DEFAULT_CRITERIOS.forEach((c) => {
        batch.set(doc(dbRef.current!, 'criterios', c.id), {
          ...c,
          ...adminPinPayload(),
        });
      });
      await batch.commit();
    } else {
      setEquipes([]);
      setJurados([]);
      setAvaliacoes([]);
      setCriterios(DEFAULT_CRITERIOS);
      writeLocal(LS_KEYS.equipes, []);
      writeLocal(LS_KEYS.jurados, []);
      writeLocal(LS_KEYS.avaliacoes, []);
      writeLocal(LS_KEYS.criterios, DEFAULT_CRITERIOS);
    }
  }, []);

  const exportBackupJSON = useCallback(() => {
    const payload: BackupPayload = {
      versao: '1.0.0',
      exportadoEm: new Date().toISOString(),
      config,
      criterios,
      equipes,
      jurados,
      avaliacoes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-hackathon-fatec-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [config, criterios, equipes, jurados, avaliacoes]);

  const importBackupJSON = useCallback(async (rawJson: string) => {
    const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
    if (
      !parsed ||
      !Array.isArray(parsed.equipes) ||
      !Array.isArray(parsed.jurados) ||
      !Array.isArray(parsed.avaliacoes)
    ) {
      throw new Error('Arquivo de backup JSON inválido ou incompatível.');
    }

    const nextConfig = parsed.config ?? configRef.current;
    const nextCriterios =
      Array.isArray(parsed.criterios) && parsed.criterios.length > 0
        ? parsed.criterios
        : DEFAULT_CRITERIOS;

    if (dbRef.current) {
      const batch = writeBatch(dbRef.current);
      batch.set(doc(dbRef.current, 'config_evento', 'principal'), {
        ...nextConfig,
        ...adminPinPayload(),
      });
      nextCriterios.forEach((c) => {
        batch.set(doc(dbRef.current!, 'criterios', c.id), {
          ...c,
          ...adminPinPayload(),
        });
      });
      parsed.equipes.forEach((e) => {
        batch.set(doc(dbRef.current!, 'equipes', e.id), {
          ...e,
          ...adminPinPayload(),
        });
      });
      parsed.jurados.forEach((j) => {
        batch.set(doc(dbRef.current!, 'jurados', j.id), {
          ...j,
          ...adminPinPayload(),
        });
      });
      parsed.avaliacoes.forEach((a) => {
        batch.set(doc(dbRef.current!, 'avaliacoes', a.id), {
          ...a,
          ...adminPinPayload(),
        });
      });
      await batch.commit();
    } else {
      setConfig(nextConfig);
      setCriterios(nextCriterios);
      setEquipes(parsed.equipes);
      setJurados(parsed.jurados);
      setAvaliacoes(parsed.avaliacoes);
      writeLocal(LS_KEYS.config, nextConfig);
      writeLocal(LS_KEYS.criterios, nextCriterios);
      writeLocal(LS_KEYS.equipes, parsed.equipes);
      writeLocal(LS_KEYS.jurados, parsed.jurados);
      writeLocal(LS_KEYS.avaliacoes, parsed.avaliacoes);
    }
  }, []);

  const configureFirebase = useCallback(
    async (cfg: FirebaseConfig) => {
      saveFirebaseConfig(cfg);
      await bootStorage();
    },
    [bootStorage]
  );

  const disconnectFirebase = useCallback(async () => {
    clearSavedFirebaseConfig();
    cleanupListeners();
    await teardownFirebaseConnection();
    dbRef.current = null;
    setStorageMode('local');
    setFirebaseProjectId(null);
    setFirebaseSource('none');
    setSyncError(null);
    hydrateFromLocal();
  }, [cleanupListeners, hydrateFromLocal]);

  const ranking = useMemo(
    () => calcularRanking(equipes, jurados, criterios, avaliacoes),
    [equipes, jurados, criterios, avaliacoes]
  );

  const value: HackathonContextValue = {
    config,
    criterios,
    equipes,
    jurados,
    avaliacoes,
    ranking,
    storageMode,
    firebaseProjectId,
    firebaseSource,
    isLoading,
    syncError,
    toggleVotacao,
    updateConfig,
    saveEquipe,
    deleteEquipe,
    saveJurado,
    deleteJurado,
    saveCriterio,
    deleteCriterio,
    resetCriteriosPadrao,
    submitAvaliacao,
    loadDemoData,
    clearOnlyVotes,
    clearAllData,
    exportBackupJSON,
    importBackupJSON,
    configureFirebase,
    disconnectFirebase,
  };

  return (
    <HackathonContext.Provider value={value}>
      {children}
    </HackathonContext.Provider>
  );
};

export function useHackathon(): HackathonContextValue {
  const ctx = useContext(HackathonContext);
  if (!ctx) {
    throw new Error('useHackathon deve ser utilizado dentro de HackathonProvider');
  }
  return ctx;
}
