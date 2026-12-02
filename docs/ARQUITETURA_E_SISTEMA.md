# Documentação do Sistema, Arquitetura e Stack Tecnológica

**Projeto:** Sistema Oficial de Avaliação e Votação — *Hackathon Sistemas Inteligentes com a Góes Agricultura*  
**Instituições:** Góes Agricultura & Fatec Capão Bonito  
**Tipo de Aplicação:** Single Page Application (SPA) Responsiva em Tempo Real  

---

## 1. Visão Geral do Sistema

O sistema foi projetado para digitalizar, auditar e acelerar todo o processo de avaliação de projetos durante o **Hackathon Sistemas Inteligentes**, atendendo simultaneamente a três perfis de uso no dia do evento:

1. **Banca de Jurados (Mobile-First — `/#/jurado`):** Interface otimizada para smartphones, permitindo login rápido por nome + PIN de 4 dígitos, atribuição de notas táteis de `0` a `10` (incrementos de `0.5`) nos 8 critérios oficiais, envio de observações e edição do próprio voto enquanto a votação estiver aberta.
2. **Organização / Administração (`/#/admin`):** Painel protegido por PIN administrativo para gestão de equipes, jurados e critérios, controle instantâneo de abertura/encerramento da votação, acompanhamento da matriz de notas ao vivo, auditoria por critério/feedback, carga de dados de demonstração, backup/restore JSON, exportação em CSV e emissão da **Ata Oficial em PDF**.
3. **Projeção em Telão (`/#/placar`):** Página dedicada em tela cheia para projetores e TVs, exibindo pódio olímpico (2º | 1º | 3º), tabela ampliada em tempo real e animação de celebração (confetes, troféu flutuante e destaque dourado) para a equipe campeã.

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Versão | Papel na Arquitetura |
| :--- | :--- | :--- | :--- |
| **Interface (UI)** | **React** | `^18.3.1` | Construção reativa baseada em componentes funcionais e Hooks. |
| **Linguagem** | **TypeScript** | `^5.7.2` | Tipagem estrita (`strict: true`) garantindo integridade das entidades de domínio e dos cálculos matemáticos. |
| **Build & Bundler** | **Vite** | `^6.0.5` | Empacotamento ultrarrápido com suporte a `base: './'` para deploy estático portável. |
| **Estilização** | **Tailwind CSS** | `^3.4.17` | Design system utilitário High-Tech / AgroTech (tema escuro slate/esmeralda/azul), responsividade mobile-first e regras `@media print` para Ata PDF. |
| **Roteamento** | **React Router DOM** | `^6.28.0` | Navegação SPA via `HashRouter`, eliminando erros `404` em hospedagens estáticas ao recarregar rotas. |
| **Banco de Dados Real-Time** | **Firebase Cloud Firestore** | `^11.1.0` | Persistência NoSQL na nuvem com sincronização push em tempo real (`onSnapshot`) entre todos os dispositivos. |
| **Fallback Offline** | **Web Storage API (`localStorage`)** | Nativo | Operação local autônoma com sincronização entre abas (`storage` event) e contingência via Backup JSON. |
| **Ícones** | **Lucide React** | `^0.468.0` | Biblioteca vetorial leve e consistente para interface mobile, admin e telão. |
| **CI/CD & Hospedagem** | **Netlify / GitHub Pages + GitHub Actions** | Cloud | Build remoto automatizado (sem dependência de Node.js local) e entrega global via CDN com HTTPS. |

---

## 3. Arquitetura da Aplicação

### 3.1. Diagrama de Arquitetura Geral

```mermaid
flowchart TB
    subgraph Clientes["Dispositivos no Evento"]
        J["Smartphones dos Jurados<br/>(/#/jurado)"]
        A["Notebook da Organização<br/>(/#/admin)"]
        T["Telão / Projetor<br/>(/#/placar)"]
    end

    subgraph Hosting["Hospedagem Estática (CDN + HTTPS)"]
        SPA["SPA React + Vite + Tailwind<br/>(Netlify / GitHub Pages)"]
    end

    subgraph AppCore["Camada de Aplicação (Frontend)"]
        CTX["HackathonContext<br/>(Estado Unificado em Tempo Real)"]
        SCORE["Motor Matemático<br/>(src/utils/scoring.ts)"]
        FB["Serviço Firebase<br/>(src/services/firebase.ts)"]
    end

    subgraph Persistencia["Camada de Persistência"]
        FS["Firebase Cloud Firestore<br/>(onSnapshot + firestore.rules)"]
        LS["Fallback Local<br/>(localStorage + Backup JSON)"]
    end

    J --> SPA
    A --> SPA
    T --> SPA

    SPA --> CTX
    CTX --> SCORE
    CTX --> FB

    FB -- "Modo Tempo Real" --> FS
    FB -- "Modo Offline / Contingência" --> LS
```

### 3.2. Fluxo de Votação em Tempo Real

```mermaid
sequenceDiagram
    actor Jurado as Jurado (Celular)
    participant UI as JudgeFlowPage
    participant Ctx as HackathonContext
    participant DB as Cloud Firestore
    participant Admin as Admin / Telão

    Jurado->>UI: Seleciona nome + PIN (4 dígitos)
    Jurado->>UI: Ajusta sliders dos 8 critérios (0 a 10)
    UI->>UI: Calcula Média Parcial em tempo real (barra fixa)
    Jurado->>UI: Clica em "Confirmar e Enviar Nota"
    UI->>Ctx: submitAvaliacao(juradoId, equipeId, notas, obs)
    Ctx->>DB: setDoc("avaliacoes/{juradoId}_{equipeId}")
    Note over DB: firestore.rules valida:<br/>1. votacaoAberta == true<br/>2. Notas entre 0 e 10<br/>3. ID composto válido
    DB-->>Ctx: Confirma gravação
    DB-->>Admin: Push automático via onSnapshot
    Admin->>Admin: Recalcula ranking, desempate e atualiza Pódio/Telão
```

### 3.3. Organização de Diretórios

```text
hackathon-votacao-fatec/
├── .github/workflows/
│   └── deploy.yml                  # Pipeline CI/CD automático para GitHub Pages
├── docs/
│   └── ARQUITETURA_E_SISTEMA.md    # Esta documentação técnica
├── public/
│   └── logos/                      # Logotipos institucionais (goes.png e fatec.png)
├── src/
│   ├── components/
│   │   ├── InstitutionalHeader.tsx # Cabeçalho institucional com fallback de logos e status
│   │   └── admin/
│   │       ├── ManagementTabs.tsx  # CRUD de Equipes, Jurados e Critérios
│   │       ├── OfficialMinutesPrint.tsx # Layout @media print da Ata Oficial (PDF)
│   │       ├── ScoreboardTab.tsx   # Pódio, matriz dinâmica de notas e exportações
│   │       ├── SettingsTab.tsx     # Firebase config, link compartilhável, demo, backup e reset
│   │       └── TeamDetailModal.tsx # Modal de auditoria por critério e feedbacks
│   ├── context/
│   │   └── HackathonContext.tsx    # Provedor global (Firestore real-time + fallback localStorage)
│   ├── data/
│   │   └── defaults.ts             # 8 critérios oficiais, config padrão e dados de demonstração
│   ├── pages/
│   │   ├── HomePage.tsx            # Seleção de perfil e resumo do evento
│   │   ├── JudgeFlowPage.tsx       # Login PIN, lista de equipes e cédula mobile-first
│   │   ├── AdminDashboardPage.tsx  # Painel da organização protegido por PIN
│   │   └── LiveScoreboardPage.tsx  # Placar ampliado para telão + animação de campeã
│   ├── services/
│   │   └── firebase.ts             # Inicialização Firebase, parser flexível e Base64 URL-safe
│   ├── types/
│   │   └── index.ts                # Interfaces TypeScript do domínio
│   ├── utils/
│   │   └── scoring.ts              # Cálculo de médias, ranking, desempate e exportação CSV
│   ├── App.tsx                     # Roteamento HashRouter (/, /jurado, /admin, /placar)
│   ├── index.css                   # Tailwind, sliders customizados, animações e @media print
│   └── main.tsx                    # Ponto de entrada React
├── firestore.rules                 # Regras de segurança do Cloud Firestore
├── vite.config.ts                  # Configuração Vite (base: './')
├── tailwind.config.js              # Tema customizado High-Tech / AgroTech
└── package.json                    # Dependências e scripts
```

---

## 4. Modelo de Dados

O banco no **Cloud Firestore** é composto por **5 coleções** (espelhadas identicamente no `localStorage` em modo offline):

```mermaid
erDiagram
    CONFIG_EVENTO {
        string id "principal"
        string titulo
        string subtitulo
        boolean votacaoAberta
        string adminPin
        string atualizadoEm
    }

    EQUIPES {
        string id PK
        string nome
        string projeto
        string integrantes
        number ordem
        string criadoEm
    }

    JURADOS {
        string id PK
        string nome
        string instituicao
        string pin
        string criadoEm
    }

    CRITERIOS {
        string id PK
        number ordem
        string titulo
        string descricao
        number peso
    }

    AVALIACOES {
        string id PK "juradoId_equipeId"
        string juradoId FK
        string equipeId FK
        map notas "criterioId -> 0..10"
        number mediaJurado
        string observacoes
        string atualizadoEm
    }

    JURADOS ||--o{ AVALIACOES : "registra"
    EQUIPES ||--o{ AVALIACOES : "recebe"
```

### Decisões-Chave de Persistência
- **Chave Composta (`${juradoId}_${equipeId}`):** Garante idempotência nativa no Firestore — cada jurado possui no máximo 1 documento de avaliação por equipe, eliminando votos duplicados por clique duplo e permitindo edição limpa antes do encerramento.
- **Injeção Flexível de Credenciais Firebase (`src/services/firebase.ts`):**
  1. Variáveis de ambiente em tempo de build (`VITE_FIREBASE_*` — ex.: configuradas na Netlify ou GitHub Secrets);
  2. Configuração colada via interface Admin → **Configurações** (persistida em `localStorage`);
  3. **Link Compartilhável (`#/?fb=<base64url>`):** Permite provisionar celulares automaticamente sem redeploy.

---

## 5. Motor Matemático e Regras de Negócio

Toda a apuração é centralizada em funções puras em [`src/utils/scoring.ts`](../src/utils/scoring.ts):

### 5.1. Os 8 Critérios Oficiais Pré-Cadastrados

| # | Critério | Descrição | Peso Padrão |
| :-: | :--- | :--- | :-: |
| **1** | **Aderência ao desafio** | Atendimento ao problema e aos objetivos propostos pela empresa. | `1` |
| **2** | **Criatividade e inovação** | Originalidade, diferenciação e criatividade na solução. | `1` |
| **3** | **Impacto e relevância** | Potencial de benefício, valor gerado e importância da proposta. | `1` |
| **4** | **Qualidade dos protótipos** | Coerência entre protótipo de baixa e alta fidelidade e evolução da ideia. | `1` |
| **5** | **UX/UI** | Usabilidade, organização, estética, clareza e experiência do usuário. | `1` |
| **6** | **Viabilidade técnica** | Potencial de desenvolvimento, implementação e aplicação prática. | `1` |
| **7** | **Trabalho em equipe** | Colaboração, participação, organização e envolvimento dos integrantes. | `1` |
| **8** | **Pitch e demonstração** | Clareza, comunicação, domínio da proposta e qualidade da demonstração. | `1` |

### 5.2. Fórmulas de Cálculo
1. **Nota do Jurado para a Equipe:**
   - Com pesos padrão iguais a `1`, equivale exatamente à **média aritmética simples**:
     $$\text{Média}_{\text{jurado}} = \frac{\sum_{i=1}^{N} \text{Nota}_i}{N}$$
   - Caso a organização personalize pesos nos critérios, o motor aplica automaticamente a média ponderada $\frac{\sum (\text{Nota}_i \times \text{Peso}_i)}{\sum \text{Peso}_i}$.
2. **Nota Final da Equipe:**
   - Média aritmética simples das notas finais individuais de cada jurado votante:
     $$\text{Nota Final}_{\text{equipe}} = \frac{\sum_{j=1}^{M} \text{Média}_{\text{jurado } j}}{M}$$
3. **Ordenação e Critérios de Desempate Automático:**
   - Ordenação decrescente pela **Nota Final** (tolerância de precisão `0.0001`).
   - **1º Critério de Desempate:** Maior média no critério **1. Aderência ao desafio** (`crit-1`).
   - **2º Critério de Desempate:** Maior média no critério **6. Viabilidade técnica** (`crit-6`).
   - Quando um desempate é acionado, o sistema exibe automaticamente o selo indicador (`Desempate C1` ou `Desempate C6`) no placar e no telão.

---

## 6. Segurança e Governança

As regras de segurança em [`firestore.rules`](../firestore.rules) operam diretamente no servidor do Google Cloud Firestore:

- **Validação de Domínio e Faixa:** Toda nota enviada em `avaliacoes` passa por validação estrita (`(v is int || v is float) && v >= 0 && v <= 10`).
- **Bloqueio de Encerramento no Servidor:** Quando `config_evento/principal.votacaoAberta == false`, o Firestore rejeita criações e edições de votos provenientes de jurados mesmo que alguém tente manipular o frontend.
- **Integridade de Identidade do Voto:** Exige que o ID do documento corresponda exatamente a `juradoId + '_' + equipeId`.
- **Proteção Administrativa:** Alterações em `config_evento`, `equipes`, `criterios` e `jurados` exigem correspondência com o `adminPin` cadastrado na organização.

### Boas Práticas Operacionais no Dia do Evento
1. Alterar o **PIN administrativo padrão (`2026`)** antes do início do evento em **Admin → Configurações**.
2. Realizar um ensaio com **Carregar Dados de Demonstração** e, em seguida, limpar tudo usando o modal de confirmação dupla (**Zerar Votação / Limpar Tudo**).
3. Ao encerrar a votação, clicar em **Exportar Backup JSON**, **Exportar Resultado (CSV)** e **Imprimir Ata Oficial (PDF)** para arquivamento e assinatura da banca.

---

## 7. Build, Deploy e Operação em Nuvem

O projeto é 100% compatível com deploy estático remoto (sem exigir Node.js instalado localmente):

- **Netlify (Produção recomendada — ex.: `https://votacaofatec.netlify.app`):**
  - Build command: `npm run build` | Publish directory: `dist`
  - Variáveis de ambiente (`VITE_FIREBASE_*`) configuradas no painel da Netlify para inicialização direta em modo **Tempo Real**.
  - Visibilidade definida como **Public** em *Project configuration → General → Visitor access → Project visibility*.
- **GitHub Pages (Alternativa via GitHub Actions):**
  - Workflow automatizado em [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) com `Node.js 22`, suporte a `Secrets` `VITE_FIREBASE_*` e `enablement: true`.
