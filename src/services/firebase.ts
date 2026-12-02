import { getApps, initializeApp, deleteApp } from 'firebase/app';
import { Firestore, getFirestore } from 'firebase/firestore';
import { FirebaseConfig } from '../types';

const LS_FIREBASE_CONFIG_KEY = 'hackathon_fatec_firebase_config';

let firestoreDb: Firestore | null = null;
let activeConfigSource: 'env' | 'localStorage' | 'none' = 'none';

export function isValidFirebaseConfig(
  cfg: Partial<FirebaseConfig> | null | undefined
): cfg is FirebaseConfig {
  return Boolean(
    cfg &&
      typeof cfg.apiKey === 'string' &&
      cfg.apiKey.trim().length > 5 &&
      typeof cfg.projectId === 'string' &&
      cfg.projectId.trim().length > 1 &&
      typeof cfg.appId === 'string' &&
      cfg.appId.trim().length > 5
  );
}

/**
 * Lê credenciais definidas nas variáveis de ambiente Vite (.env / GitHub Actions).
 */
export function getEnvFirebaseConfig(): FirebaseConfig | null {
  const cfg: Partial<FirebaseConfig> = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  return isValidFirebaseConfig(cfg) ? cfg : null;
}

/**
 * Verifica se há configuração do Firebase codificada na URL (?fb=<base64url>)
 * e, se válida, salva automaticamente no localStorage do navegador.
 */
export function ingestFirebaseConfigFromUrl(): boolean {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    let encoded = searchParams.get('fb');

    if (!encoded && window.location.hash.includes('?')) {
      const hashQuery = window.location.hash.split('?')[1];
      const hashParams = new URLSearchParams(hashQuery);
      encoded = hashParams.get('fb');
    }

    if (!encoded) return false;

    // Restaura Base64 URL-safe (e corrige '+' convertido em espaço por URLSearchParams)
    const normalized = encoded
      .trim()
      .replace(/ /g, '+')
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const pad = normalized.length % 4;
    const padded = pad ? normalized + '='.repeat(4 - pad) : normalized;

    const decodedStr = decodeURIComponent(atob(padded));
    const parsed = JSON.parse(decodedStr) as Partial<FirebaseConfig>;
    if (isValidFirebaseConfig(parsed)) {
      localStorage.setItem(LS_FIREBASE_CONFIG_KEY, JSON.stringify(parsed));
      return true;
    }
  } catch {
    // Ignora silenciosamente parâmetro malformado
  }
  return false;
}

export function getSavedFirebaseConfig(): FirebaseConfig | null {
  try {
    const raw = localStorage.getItem(LS_FIREBASE_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FirebaseConfig>;
    return isValidFirebaseConfig(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function getEffectiveFirebaseConfig(): {
  config: FirebaseConfig | null;
  source: 'env' | 'localStorage' | 'none';
} {
  const saved = getSavedFirebaseConfig();
  if (saved) return { config: saved, source: 'localStorage' };

  const envCfg = getEnvFirebaseConfig();
  if (envCfg) return { config: envCfg, source: 'env' };

  return { config: null, source: 'none' };
}

/**
 * Faz o parse flexível tanto de JSON puro quanto do trecho JS copiado
 * diretamente do Console do Firebase (const firebaseConfig = { ... };).
 */
export function parseFirebaseConfigInput(input: string): FirebaseConfig {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Cole o objeto de configuração do Firebase.');
  }

  // Tentativa 1: JSON válido direto
  try {
    const parsed = JSON.parse(trimmed) as Partial<FirebaseConfig>;
    if (isValidFirebaseConfig(parsed)) return parsed;
  } catch {
    // Continua para extração flexível de objeto JS
  }

  // Tentativa 2: Extrair propriedades de um trecho JS (apiKey: "...", etc.)
  const extract = (key: keyof FirebaseConfig): string => {
    const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`);
    const match = trimmed.match(regex);
    return match ? match[1].trim() : '';
  };

  const extracted: FirebaseConfig = {
    apiKey: extract('apiKey'),
    authDomain: extract('authDomain'),
    projectId: extract('projectId'),
    storageBucket: extract('storageBucket'),
    messagingSenderId: extract('messagingSenderId'),
    appId: extract('appId'),
  };

  if (!isValidFirebaseConfig(extracted)) {
    throw new Error(
      'Configuração inválida. Certifique-se de incluir apiKey, projectId e appId.'
    );
  }

  return extracted;
}

export function saveFirebaseConfig(config: FirebaseConfig): void {
  localStorage.setItem(LS_FIREBASE_CONFIG_KEY, JSON.stringify(config));
}

export function clearSavedFirebaseConfig(): void {
  localStorage.removeItem(LS_FIREBASE_CONFIG_KEY);
}

export function buildShareableFirebaseUrl(config: FirebaseConfig): string {
  const json = JSON.stringify(config);
  const base64Url = btoa(encodeURIComponent(json))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#/?fb=${base64Url}`;
}

export async function initializeFirebaseConnection(): Promise<{
  db: Firestore | null;
  source: 'env' | 'localStorage' | 'none';
  projectId: string | null;
}> {
  ingestFirebaseConfigFromUrl();

  const { config, source } = getEffectiveFirebaseConfig();
  if (!config) {
    await teardownFirebaseConnection();
    return { db: null, source: 'none', projectId: null };
  }

  try {
    if (getApps().length > 0) {
      await teardownFirebaseConnection();
    }
    const app = initializeApp(config);
    firestoreDb = getFirestore(app);
    activeConfigSource = source;
    return { db: firestoreDb, source, projectId: config.projectId };
  } catch (err) {
    console.error('Erro ao inicializar Firebase:', err);
    await teardownFirebaseConnection();
    return { db: null, source: 'none', projectId: null };
  }
}

export async function teardownFirebaseConnection(): Promise<void> {
  const apps = getApps();
  for (const app of apps) {
    try {
      await deleteApp(app);
    } catch {
      // ignora erro de cleanup
    }
  }
  firestoreDb = null;
  activeConfigSource = 'none';
}

export function getFirestoreInstance(): Firestore | null {
  return firestoreDb;
}

export function getActiveConfigSource(): 'env' | 'localStorage' | 'none' {
  return activeConfigSource;
}
