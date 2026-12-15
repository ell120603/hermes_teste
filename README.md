# Hermes — Front-End v2 (Angular 18 + FastAPI + PostgreSQL)

Front estático navegável do Hermes, fiel ao Figma **“Hermes — Front-End”**
(página única “Protótipos”), com todas as opções clicáveis, dados mockados
coerentes com **NOBRADE/ABCD**, logo oficial laranja extraída do PDF
vetorial enviado, API Python mínima (só `GET /health`) e PostgreSQL mínimo,
tudo dockerizado.

> **O mais importante nesta entrega é o front.** Autenticação real, OCR,
> OpenAI e integração de escrita com o ABCD entram nas próximas etapas —
> aqui o login e os dados são mock, marcados como exemplo onde o Figma marcava.

## Como rodar

### Com Docker (recomendado, teste padronizado)

Pré-requisito: Docker com Docker Compose v2. Nada mais — Node, Python e
Postgres rodam dentro dos containers.

```bash
docker compose up --build
```

| Serviço | URL / porta |
|---|---|
| Front (Angular servido por nginx) | http://localhost:4200 |
| API (FastAPI) | http://localhost:8000/health |
| PostgreSQL | localhost:5432 (usuário/senha/banco padrão: `hermes` / `hermes_dev` / `hermes`) |

Para parar: `docker compose down` (o volume `hermes-db-data` mantém os
dados) ou `docker compose down -v` (apaga tudo e recria o banco do zero).

O `.env` é **opcional**: os valores padrão do `docker-compose.yml` já
funcionam. Só copie `.env.example` para `.env` se quiser mudar
usuário/senha do banco — e não versione o `.env`.

### Sem Docker (desenvolvimento)

```bash
cd web && npm install && npm start        # front em http://localhost:4200
cd api && pip install -r requirements.txt && uvicorn main:app --reload --port 8000
```

No `ng serve`, o `web/proxy.conf.json` encaminha `/api` para a API local;
no Docker, quem faz esse proxy é o nginx (`web/nginx.conf`).

### Responsividade e menu hambúrguer

No desktop (acima de 900px) a sidebar de 232px fica fixa. Em telas de até
900px (tablet/celular) aparece uma barra superior mínima com botão
hambúrguer (☰), logo e título da página; o menu lateral vira drawer
deslizante com fundo escurecido, fechando ao clicar fora, com Esc, no botão
fechar ou ao navegar, com logo, nome e perfil de quem está logado no topo.
Cards, filtros e formulários empilham em uma coluna. Em telas de até 820px
as tabelas (Auditoria, Gestão de Usuários, Transferência, Relatórios,
Histórico e permissões) viram cartões empilhados — informação principal em
cima, dados rotulados embaixo, tag de situação sem quebra e ações com toque
de 44px — sem tabela espremida nem rolagem horizontal escondida; no desktop
continuam tabelas densas estilo planilha. Datas aparecem curtas no celular
(ex.: 12/12 · 12:43) e os campos usam fonte de 16px para não dar zoom
automático no iOS.

### Deploy da demo na Vercel (só o front)

O front Angular tem `web/vercel.json` pronto, com rewrite de todas as
rotas para `/index.html` — assim atualizar a página em `/relatorios`,
`/validacao` etc. não dá 404, quem resolve a rota é o Angular Router.

Valores exatos ao importar o projeto na Vercel:

| Configuração | Valor |
|---|---|
| Root Directory | `web` |
| Framework Preset | Angular |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist/hermes/browser` |

Limitação: a Vercel hospeda **só a demo mock do front** (login, telas e
dados de demonstração funcionam, incluindo o termo LGPD). FastAPI e
PostgreSQL **não** vão para a Vercel, então Configurações → Sobre o
Hermes → “Checar /health da API” mostra a API como indisponível nesse
deploy — é o comportamento esperado, já tratado na tela.

## Logins de demonstração (2 perfis)

Salvos em `web/src/app/auth/mock-users.ts` e semeados (sem senha) na tabela
`users` do Postgres. Na tela de login, os botões de demonstração preenchem
e entram com um clique.

| Perfil | Nome | E-mail | Senha |
|---|---|---|---|
| Administrador | Eliel Câmara | `admin@hermes.local` | `Admin123!` |
| Catalogador | Catalogador do CHCM | `catalogador@hermes.local` | `Catalogador123!` |

Ata de reunião CHCM de 14/12/2026: são **apenas 2 perfis**. O
Administrador acumula as funções do antigo Gestor do Acervo (usuários,
permissões, relatórios) e o Catalogador acumula as do antigo Analista
(carregar, analisar, validar/recusar, marcar a condição de acesso e
enviar). Login individual e nominal para cada pessoa da equipe.

E-mail ou senha errados mostram “E-mail ou senha inválidos. Verifique os
dados.” e mantêm o que foi digitado. Usuário inativo não entra.

**Termo LGPD pós-login:** no primeiro acesso de cada usuário, depois do
login e antes de qualquer tela, aparece o **Termo de Ciência e Aceite —
LGPD, Segurança e Cibersegurança** (rota `/termo-lgpd`). É preciso marcar
“Li e aceito…” para habilitar **Aceitar e Continuar**; **Recusar e Sair**
encerra a sessão e volta ao login. O aceite fica persistido por usuário
neste navegador (`localStorage`, chave `hermes-lgpd-aceites-v1`), com
**data e versão do termo** (versão atual: `1.0`), não é pedido de novo a
cada recarga e é registrado na **Auditoria** (Configurações → Auditoria,
Administrador). Se a versão do termo subir no código, o aceite é pedido de novo.
Para testar de novo do zero, apague essa chave no navegador. **Em produção estas credenciais devem
sumir**: a autenticação passa a ser feita pela API, com hash de senha e
sessão/token no servidor.

## Mapa de permissões por perfil

| Área | Administrador | Catalogador |
|---|:---:|:---:|
| Início (3 cards do perfil) | ✅ | ✅ |
| Seleção de Arquivos | ✅ | ✅ |
| Validação de IA (editar/aprovar/rejeitar) | ✅ | ✅ |
| Transferência | ✅ | ✅ |
| Relatórios + detalhe + exportar | ✅ | ✅ |
| Gestão de Usuários | ✅ | — |
| Configurações: Minha conta, Segurança, Sobre, Aparência | ✅ | ✅ |
| Configurações: Usuários e permissões, IA, Sistema, Auditoria | ✅ | — |
| Configurações: Histórico de atividades (só as próprias) | — | ✅ |
| Sobre o Hermes — FAQ | ✅ | ✅ |

Navegação só pela **sidebar + Início** — não há barra superior
(topbar) nas páginas internas, nem módulos de **Documentos**, **Pesquisa**,
**Dashboard** ou **Notificações** nesta versão (rotas legadas dessas telas
redirecionam para `/menu`, ver tabela de rotas).

Início de cada perfil: saudação e 3 cards, sem fileira de KPI e sem
bloco de documento recente.

- **Administrador:** Seleção de Arquivos, Gestão de Usuários, Relatórios.
- **Catalogador:** Seleção de Arquivos, Validação de IA, Relatórios.

A sidebar mostra só os itens permitidos do perfil. Rota proibida aberta
direto pela URL cai na tela **Sem permissão**, com volta ao Menu.

## Tabela de rotas (voltar sem erro)

Estrutura hierárquica pensada para voltar sem erro: botão **Voltar** em
toda sub-tela usando o histórico do navegador, com fallback para a rota
pai (`data.voltarPara`) quando a tela foi aberta direto pela URL — sem
breadcrumb/caminho textual com barras no topo, só título limpo e Voltar;
links internos sempre com
`routerLink`; estado ativo da sidebar derivado da rota atual.

| Rota | Tela | Voltar (fallback) |
|---|---|---|
| `/login` | Login (2 perfis mock) | — |
| `/esqueci-minha-senha` | Recuperar senha (informa o e-mail; envio simulado) | `/login` |
| `/termo-lgpd` | Termo de Ciência e Aceite — LGPD (1º acesso pós-login) | — (recusar volta ao `/login`) |
| `/menu` | Início do perfil | — |
| `/selecao` | Seleção de Arquivos | `/menu` |
| `/validacao` | Validação de IA | `/selecao` |
| `/transferencia` | Transferência | `/validacao` |
| `/relatorios` | Relatórios | `/menu` |
| `/relatorios/:id` | Detalhe do documento | `/relatorios` |
| `/usuarios` | Gestão de Usuários | `/menu` |
| `/usuarios/novo` | Novo usuário | `/usuarios` |
| `/usuarios/:id/editar` | Editar usuário | `/usuarios` |
| `/configuracoes` | Configurações (lista do perfil + Aparência) | `/menu` |
| `/configuracoes/minha-conta` | Minha conta | `/configuracoes` |
| `/configuracoes/seguranca` | Segurança | `/configuracoes` |
| `/configuracoes/sobre` | Sobre o Hermes (+ status da API) | `/configuracoes` |
| `/configuracoes/permissoes` | Usuários e permissões (Administrador) | `/configuracoes` |
| `/configuracoes/ia` | Inteligência Artificial (Administrador) | `/configuracoes` |
| `/configuracoes/sistema` | Sistema (Administrador) | `/configuracoes` |
| `/configuracoes/auditoria` | Auditoria (Administrador) | `/configuracoes` |
| `/configuracoes/historico` | Histórico de atividades próprias (Catalogador) | `/configuracoes` |
| `/sobre-faq` | Sobre o Hermes — FAQ | `/menu` |
| `/sem-permissao` | Sem permissão | `/menu` |
| `/arquivos`, `/faq` | Aliases antigos → `/selecao`, `/sobre-faq` | — |
| `/documentos`, `/documentos/:id`, `/pesquisa`, `/pesquisa-documental`, `/dashboard`, `/notificacoes` | Legado: módulos que não existem na v2 → `/menu` (todos os perfis; não há dashboard para ninguém) | — |
| `**` (qualquer outra) | Redireciona para `/menu` (sem sessão, o guard manda para `/login`) | — |

Regras de navegação:

- **Sem sessão** em rota protegida → `/login`; depois do login, abre
  sempre no **Início** (`/menu`), ignorando a última tela visitada. No
  primeiro acesso, o termo LGPD vem antes e, após o aceite, também cai
  no Início.
- **Sem permissão** → `/sem-permissao`, com Voltar e botão para o Menu.
- **Sair** limpa a sessão mock e navega para `/login` com `replaceUrl`,
  para o botão voltar do navegador não reabrir tela logada.
- Nenhuma rota cai em tela em branco: a coringa sempre resolve para
  `/menu` ou `/login`.

## Telas e o que funciona (mock)

- **Login** — **fechar a aba/site faz logout** (comportamento de teste):
  a sessão fica em `sessionStorage`, então recarregar (F5) mantém logado,
  mas fechar e reabrir cai no Login. Os **dados do teste continuam
  guardados** (documentos, filas de validação/transferência, aprovações,
  rejeições, auditoria, tema e aceite LGPD em `localStorage`) — depois de
  logar de novo, continua de onde parou. Tela leve e minimalista: logo oficial em destaque moderado,
  título curto, e-mail e senha com a mesma largura (olho dentro do campo de senha para mostrar/ocultar), botão Entrar laranja e
  os 2 acessos de demonstração discretos abaixo (lista simples, sem cards
  pesados), com respiro, foco visível e erro claro. 2 perfis e erro real de
  credencial. **Esqueci minha senha** abre a tela `/esqueci-minha-senha`:
  a pessoa informa o e-mail (com validação) e só depois do envio aparece a
  confirmação — simulada nesta demonstração, mostrando o e-mail digitado;
  em produção, um link de redefinição seria enviado para esse e-mail.
  **Primeiro acesso** de cada
  usuário cai no termo LGPD pós-login (aceite persistido com data/versão,
  registrado na auditoria; recusar volta ao login).
- **Início** — saudação e 3 cards por perfil, todos navegando, sem
  fileira de KPI, sem barra superior e sem documento recente.
  Rótulos de situação padronizados (Pendente de revisão, Pronto para
  envio, Enviado ao acervo, Falha no envio) e formato do arquivo
  (JPEG/PDF) exibido de forma consistente em todas as telas. Tema
  escuro com contraste reforçado (texto, sidebar, tabelas, chips e
  botões legíveis nos dois temas).
- **Seleção de Arquivos** — **1 arquivo por vez para a IA**, com um
  único botão **Selecionar arquivo** (o sistema identifica JPEG ou PDF
  internamente) e **sem limite de tamanho** — arquivo grande, com muitas
  páginas ou em grande formato, é aceito. Drag-and-drop e seletor real
  sem seleção múltipla; tentar mandar vários de uma vez entra só o
  primeiro e os demais são listados como não enviados, com a explicação.
  **Prévia real do JPEG** (miniatura e imagem na Validação), arquivo
  recusado (`.xlsx` ou formato não aceito) **listado com o motivo**,
  **duplicado barrado**, contador
  da fila de validação (x/5) e bloqueio de novo envio quando a fila está
  cheia. “Processar com IA” coloca o documento na fila de validação.
  *(OCR de verdade não entra nesta entrega — é simulado no front.)*
- **Validação de IA** — **fila de até 5 documentos** aguardando revisão
  (o upload é 1 a 1, mas acumula aqui), clicável para trocar de documento
  sem perder edições em andamento, com nome, formato e situação de cada
  um e destaque do aberto. Split-pane com zoom e prévia real do JPEG,
  **resumo** editável, autores/participantes (formato **Sobrenome, Nome**)
  e palavras-chave (5) em chips editáveis (**adicionar com Enter** ou
  botão, remover no × de 44px), aviso de que os nomes precisam existir
  na **base de autoridades do ABCD** (nome fora da lista mock aparece
  como “a cadastrar”), e os campos NOBRADE da ata de 14/12/2026: código
  de referência, data e **Fundo/Coleção** (acervo arquivístico, nível
  item documental). História administrativa e Âmbito e conteúdo saíram.
  A **condição de acesso** (Livre/Limitado/Restrito) é marcada pelo
  catalogador, documento a documento — a IA não gera — e segue junto no
  envio; reprodução sempre restrita. **Aprovar e Salvar** exige resumo,
  pelo menos um autor e a condição de acesso marcada, alimenta a fila
  da **Transferência** e navega
  direto para lá, com confirmação no topo da tela. **Rejeitar** abre o
  painel “Rejeitar documento?” com **Motivo da rejeição \*** obrigatório
  (Confirmar rejeição vermelho, desabilitado sem motivo); o motivo fica
  guardado e aparece no **Histórico de atividades do próprio usuário** e
  na **Auditoria** geral (Administrador).
- **Transferência** — a fila de aprovados **acumula mais de 10**
  (mock inicial com 15); selecione **até 10** com checkboxes, botão
  “Selecionar os 10 primeiros”, contador “x de 10 selecionados” e
  bloqueio do 11º com aviso. Enviar manda só o lote selecionado; os
  enviados saem da fila, o restante fica para o próximo lote (já
  pré-selecionado), com progresso por item e geral e falha simulada com
  **Reenviar** por item. No mobile, cada documento é um cartão com a
  caixa de seleção em largura total.
- **Relatórios** — filtros de período/status/busca sobre os dados mock,
  paginação, clique abre o detalhe, botão único **Exportar ▾** com
  **CSV de verdade** gerado no navegador e **PDF** gerado no navegador,
  estados vazio/carregando/erro demonstráveis.
- **Gestão de Usuários** — busca e filtro ao vivo, novo/editar/excluir
  (modal de confirmação), **e-mail duplicado barrado**, **não dá para
  excluir o próprio usuário**, guardado em `localStorage`. Só o
  Administrador entra nesta tela; perfis possíveis: Administrador e
  Catalogador.
- **Configurações por perfil** — Aparência Claro/Escuro funcionando e
  guardada em `localStorage`, e **cada item abre sua própria página**
  (Minha conta, Segurança, Sobre, Usuários e permissões, IA com API key
  mascarada, Sistema, Auditoria e Histórico), com salvar mock em
  `localStorage`. O Catalogador só vê os **próprios dados**: o Histórico
  de atividades dele mostra só registros do usuário logado (auditoria
  local, rejeições e mock filtrados por usuário), a Auditoria geral
  continua só do Administrador, e abrir direto pela URL uma seção de
  outro perfil (`/configuracoes/auditoria`, `/permissoes`, `/ia`,
  `/sistema`) cai na tela “Configuração não encontrada
  para o seu perfil”, sem renderizar a seção.
- **Sobre o Hermes — FAQ** — acordeão navegável com 8 perguntas: fluxo,
  NOBRADE, integração ao acervo, OCR, perfis, `.xlsx`, LGPD e login mock.
- **Estados** — vazio, carregando e erro implementados nas telas (busca
  sem resultado, processando, `.xlsx`, falha de envio, login errado),
  não só num quadro.

Visual fiel ao Figma: fundo `#EEF2F5`, painéis brancos, Inter, laranja
`#E1590B` só para ação primária, azul `#2563EB` só informação, vermelho
`#DC2626` só destrutivo, sidebar de 232px sem textos “/rota”, tabelas
densas, toque mínimo de 44px, rótulos visíveis e foco com borda laranja.

## Backend e banco (mínimos)

- **API FastAPI** (`api/main.py`): somente `GET /health` →
  `{"status": "ok", "service": "hermes-api"}`. Sem `/ocr` e sem outras
  rotas nesta entrega, como pedido. O front chama `/api/health` (proxy do
  nginx no Docker, `proxy.conf.json` no `ng serve`) e mostra o status em
  Configurações → Sobre o Hermes.
- **PostgreSQL 16** (`db/init.sql`): tabela `users` mínima
  (`id, nome, email único, perfil, ativo, criado_em`) com seed dos 2
  usuários mock **sem senha** — o login é mock no front. Quando a
  autenticação real entrar, adicione `password_hash` (bcrypt/argon2);
  nunca guarde senha em texto puro. Volume nomeado `hermes-db-data` e
  healthcheck no Compose.

## Estrutura de pastas

```text
hermes-frontend-v2/
  INSTRUCOES.md          passo a passo rápido
  README.md              este arquivo
  docker-compose.yml     web (4200) + api (8000) + db (5432)
  .env.example           valores padrão (opcional copiar para .env)
  api/                   FastAPI: main.py (só /health), requirements.txt, Dockerfile
  db/init.sql            tabela users + seed dos 4 perfis (sem senha)
  web/                   Angular 18 (standalone components, routing)
    src/assets/logo-hermes.svg   logo oficial laranja (do PDF vetorial)
    src/app/auth/        mock-users.ts (4 logins), auth.service, auth.guard
    src/app/data/        dados mock NOBRADE/ABCD, fluxo (filas), usuários, auditoria
    src/app/shared/      sidebar/shell (drawer no mobile) e formatos
    src/app/pages/       login, menu, seleção, validação, transferência,
                         relatórios + detalhe, usuários, configurações, FAQ
    src/app/app.routes.ts  tabela de rotas hierárquica
```

## O que falta para integrar de verdade

1. **Autenticação real** na API (hash de senha, sessão/token, guards no
   servidor) e remoção dos usuários/senhas mock do front.
2. **Upload + OCR local** (Tesseract/OCRmyPDF em português) no backend,
   ligando a tela de Seleção ao endpoint real, com confiança por página
   e flag de revisão visual.
3. **Extração com IA** (OpenAI) sobre o texto do OCR: descrição, autores,
   participantes e as 5 palavras-chave, sempre com validação humana.
4. **Integração ABCD**: leitura pela API pública e escrita por uma ponte
   no servidor (plugin), gravando o registro NOBRADE validado e guardando
   o código de referência/MFN retornado; lote de 10 só para o envio.
5. **Persistência real** de documentos, lotes, usuários, configurações e
   auditoria no PostgreSQL, substituindo os mocks e o `localStorage`.
