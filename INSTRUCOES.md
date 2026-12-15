# Hermes — instruções rápidas

## Rodar com Docker (recomendado)

Na pasta do projeto (onde está o `docker-compose.yml`):

```bash
docker compose up --build
```

Depois abra:

- Front: http://localhost:4200
- API (saúde): http://localhost:8000/health
- Postgres: localhost:5432

Para parar: `docker compose down` (mantém os dados) ou
`docker compose down -v` (apaga o volume e recria o banco do zero).

O arquivo `.env` é opcional: os valores padrão já funcionam. Só copie
`.env.example` para `.env` se quiser mudar usuário/senha do banco.

## Logins de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@hermes.local | Admin123! |
| Catalogador | catalogador@hermes.local | Catalogador123! |

Ata CHCM de 14/12/2026: apenas 2 perfis. O Administrador acumula as
funções do antigo Gestor do Acervo e o Catalogador as do antigo Analista.

A tela de login é leve e minimalista: logo, e-mail e senha com a mesma largura (olho dentro do campo
de senha para mostrar/ocultar) e botão Entrar. Abaixo, os 2 acessos de demonstração discretos preenchem as
credenciais e entram com um clique. Senha errada mostra o erro de login de
verdade. **Esqueci minha senha** abre a tela de recuperação: informe o
e-mail e clique em enviar — a confirmação é simulada nesta demonstração
(em produção, um link seria enviado para o e-mail informado).

**Fechar a aba/site faz logout** (para teste): recarregar a página (F5)
mantém logado, mas fechar e abrir de novo cai na tela de login. Os dados
do teste — documentos, filas, aprovações, rejeições, auditoria, tema e
aceite do termo — continuam guardados no navegador, então depois de
logar de novo você continua de onde parou.

No **primeiro acesso** de cada usuário, depois do login aparece o **Termo
de Ciência e Aceite — LGPD**: marque “Li e aceito…” e clique em
**Aceitar e Continuar**. O aceite fica guardado neste navegador (com data
e versão) e não é pedido de novo ao recarregar; recusar volta ao login.

Fluxo principal: na Seleção, envie **1 arquivo por vez** para a IA pelo
botão único **Selecionar arquivo** (o sistema identifica JPEG ou PDF;
mandar vários de uma vez entra só o primeiro). **Sem limite de tamanho
de arquivo.** Processado, ele entra na **fila de validação, que acumula
até 5 documentos** — clique num item da fila para trocar de documento.
Com a fila cheia (5 de 5), a Seleção bloqueia novo envio até validar ou
rejeitar algum. Na Validação, confira resumo, código de referência, data,
autores e participantes (formato Sobrenome, Nome), 5 palavras-chave e
Fundo/Coleção, e **marque a condição de acesso** (Livre, Limitado ou
Restrito — decisão sua, a IA não gera; reprodução sempre restrita).
**Aprovar e Salvar** leva direto para a **Transferência**; **Rejeitar**
exige o motivo, que fica registrado no histórico do próprio usuário e na
auditoria (Administrador). Na Transferência, a fila de aprovados pode passar de
10: **selecione até 10** (ou clique em “Selecionar os 10 primeiros”) e
envie o lote; o restante fica para o próximo lote.

A navegação é só pela **sidebar + Início** (sem barra superior).
O Início tem a saudação e os 3 cards do perfil. Não há módulos de Documentos, Pesquisa, Dashboard
nem Notificações nesta versão — links antigos dessas rotas caem no Menu.
Em Configurações, o Catalogador vê só os **próprios dados**
(Histórico de atividades próprio); a Auditoria geral é só do Administrador.

## Sem Docker (desenvolvimento)

```bash
cd web && npm install && npm start        # front em http://localhost:4200
cd api && pip install -r requirements.txt && uvicorn main:app --reload --port 8000
```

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

## Deploy da demo na Vercel (só o front)

Importe o repositório/projeto na Vercel com estes valores exatos:

- **Root Directory:** `web`
- **Framework Preset:** Angular
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Output Directory:** `dist/hermes/browser`

O `web/vercel.json` já traz o rewrite de todas as rotas para
`/index.html`, então atualizar a página em qualquer rota não dá 404.
A demo mock roda inteira na Vercel; só o “Checar /health da API” em
Configurações → Sobre mostra indisponível, porque FastAPI e PostgreSQL
não vão para a Vercel.

Detalhes, mapa de permissões e tabela de rotas: veja o `README.md`.
