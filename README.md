# Hackathon Sistemas Inteligentes — Sistema Oficial de Avaliação e Votação

Sistema web SPA (**React + TypeScript + Vite + Tailwind CSS**) desenvolvido para a banca de jurados do evento **"Hackathon Sistemas Inteligentes com a Góes Agricultura" (Fatec Capão Bonito)**, pronto para publicação gratuita na **Netlify** ou **GitHub Pages** com sincronização em tempo real via **Firebase Firestore** (e fallback automático offline via `localStorage`).

> 📘 **Documentação Técnica Completa (Arquitetura, Diagramas Mermaid, Stack e Modelo de Dados):** consulte [`docs/ARQUITETURA_E_SISTEMA.md`](./docs/ARQUITETURA_E_SISTEMA.md).

---

## Principais Funcionalidades

- **Interface High-Tech / AgroTech (Mobile-First):** Votação ágil no celular com sliders táteis (`0` a `10`, incremento `0.5`), botões `-0.5` / `+0.5`, barra fixa com **Média Parcial em tempo real** e campo de feedback.
- **8 Critérios Oficiais Pré-Cadastrados:** Aderência ao desafio, Criatividade e inovação, Impacto e relevância, Qualidade dos protótipos, UX/UI, Viabilidade técnica, Trabalho em equipe e Pitch e demonstração (editáveis no painel Admin).
- **Ranking e Desempate Automático:**
  - Média individual do jurado = média dos critérios avaliados.
  - Nota Final da equipe = média aritmética das notas finais dos jurados votantes.
  - 1º desempate: maior média no critério **1. Aderência ao desafio**.
  - 2º desempate: maior média no critério **6. Viabilidade técnica**.
- **Painel da Organização (Admin — PIN inicial `2026`):**
  - Interruptor **Abrir / Encerrar Votação** com bloqueio imediato.
  - Pódio (1º, 2º e 3º lugares), Matriz de Notas ao vivo e Modal de detalhamento por critério + feedbacks.
  - CRUD completo de **Equipes**, **Jurados (com PIN de 4 dígitos)** e **Critérios**.
  - **Carregar Dados de Demonstração**, **Zerar Votação / Limpar Tudo** (confirmação dupla), **Exportar/Importar Backup JSON**, **Exportar Resultado (CSV)** e **Imprimir Ata Oficial (PDF)**.

---

## 1. Instalação e Execução Local

Pré-requisito: **Node.js 18+** instalado.

```bash
npm install
npm run dev
```

---

## 2. Logotipos Institucionais

Para exibir os logotipos oficiais no cabeçalho, adicione as imagens na pasta `public/logos/`:

- `public/logos/goes.png` (Góes Agricultura)
- `public/logos/fatec.png` (Fatec Capão Bonito)

> Enquanto os arquivos não forem adicionados, o sistema renderiza automaticamente badges institucionais estilizados.

---

## 3. Configuração do Firebase Firestore (Tempo Real)

1. Acesse o [Firebase Console](https://console.firebase.google.com/) e crie um projeto.
2. No menu lateral, vá em **Build > Firestore Database** e clique em **Criar banco de dados** (modo de produção).
3. Em **Configurações do Projeto > Seus aplicativos**, registre um **App Web (`</>`)** e copie o objeto `firebaseConfig`.

Você pode conectar o sistema de **duas formas**:

### Opção A — Pela Interface (Recomendado para o dia do evento)
1. Acesse o **Painel da Organização (Admin)** (PIN inicial: `2026`) e abra a aba **Configurações**.
2. Cole o objeto `firebaseConfig` (JSON ou trecho JS copiado do console) e clique em **Salvar e Conectar ao Firestore**.
3. Clique em **Copiar Link** para gerar o link compartilhável (`#/?fb=...`) e enviar aos jurados (WhatsApp ou QR Code) — os celulares se conectam automaticamente ao mesmo banco em tempo real!

### Opção B — Via Variáveis de Ambiente (`.env.local`)
Copie o arquivo `.env.example` para `.env.local` e preencha as chaves:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> **Modo Offline / Contingência:** Se nenhum Firebase estiver configurado, o sistema opera integralmente em `localStorage` com suporte a **Exportar/Importar Backup JSON**.

---

## 4. Aplicando as Regras de Segurança (`firestore.rules`)

1. No Firebase Console, acesse **Firestore Database > Regras (Rules)**.
2. Copie todo o conteúdo do arquivo [`firestore.rules`](./firestore.rules) localizado na raiz deste projeto.
3. Cole no editor do console e clique em **Publicar**.

As regras garantem que:
- Todas as notas estejam estritamente entre `0` e `10`.
- O ID da avaliação siga o formato composto `${juradoId}_${equipeId}` (evitando votos duplicados).
- Jurados não consigam criar ou alterar votos quando `votacaoAberta == false`.
- Alterações administrativas sejam validadas pelo `adminPin` da organização.

---

## 5. Deploy no GitHub Pages

O projeto já está configurado com `HashRouter`, `base: './'` no `vite.config.ts`, **GitHub Actions** (build automático na nuvem, sem precisar de Node local) e o pacote `gh-pages`.

### Opção 1 — Deploy Automático via GitHub Actions (Não precisa de Node.js local)
1. Crie um repositório no GitHub e envie os arquivos:
   ```bash
   git init
   git add .
   git commit -m "feat: sistema oficial de votacao hackathon fatec"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
   git push -u origin main
   ```
2. No GitHub, acesse **Settings > Pages > Build and deployment > Source** e selecione **GitHub Actions**.
3. O workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) será executado automaticamente a cada `push` na branch `main` (e pode ser acionado manualmente na aba **Actions**).
   - *(Opcional)* Se quiser embutir as chaves do Firebase no build, cadastre `VITE_FIREBASE_*` em **Settings > Secrets and variables > Actions**.

### Opção 2 — Deploy Manual Local (`gh-pages`)
Com Node.js instalado localmente:
```bash
npm install
npm run deploy
```
Em **Settings > Pages**, selecione a branch **`gh-pages`** (pasta `/ (root)`).

Seu sistema estará disponível em `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/`.
