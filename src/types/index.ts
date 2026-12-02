export interface Criterio {
  id: string;
  ordem: number;
  titulo: string;
  descricao: string;
  peso: number;
}

export interface Equipe {
  id: string;
  nome: string;
  projeto: string;
  integrantes: string;
  ordem: number;
  criadoEm: string;
}

export interface Jurado {
  id: string;
  nome: string;
  instituicao: string;
  pin: string;
  criadoEm: string;
}

export interface Avaliacao {
  id: string; // `${juradoId}_${equipeId}`
  juradoId: string;
  equipeId: string;
  notas: Record<string, number>;
  mediaJurado: number;
  observacoes: string;
  atualizadoEm: string;
}

export interface ConfigEvento {
  titulo: string;
  subtitulo: string;
  votacaoAberta: boolean;
  adminPin: string;
  atualizadoEm: string;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface TeamRankingEntry {
  posicao: number;
  equipe: Equipe;
  mediaFinal: number | null;
  totalVotos: number;
  totalJurados: number;
  desempateCrit1: number | null;
  desempateCrit6: number | null;
  usouDesempate: 'crit1' | 'crit6' | null;
  notasPorJurado: Record<string, number | null>;
  mediasPorCriterio: Record<string, number | null>;
  avaliacoes: Avaliacao[];
}

export interface BackupPayload {
  versao: string;
  exportadoEm: string;
  config: ConfigEvento;
  criterios: Criterio[];
  equipes: Equipe[];
  jurados: Jurado[];
  avaliacoes: Avaliacao[];
}

export type StorageMode = 'firebase' | 'local';
