import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login.component';
import { EsqueciSenhaComponent } from './pages/esqueci-senha.component';
import { TermoLgpdComponent } from './pages/termo-lgpd.component';
import { MenuComponent } from './pages/menu.component';
import { ArquivosComponent } from './pages/arquivos.component';
import { ValidacaoComponent } from './pages/validacao.component';
import { TransferenciaComponent } from './pages/transferencia.component';
import { RelatoriosComponent, DocumentoDetalheComponent } from './pages/relatorios.component';
import { UsuariosComponent } from './pages/usuarios.component';
import { ConfiguracoesComponent } from './pages/configuracoes.component';
import { FaqComponent, SemPermissaoComponent } from './pages/faq.component';
import { authGuard } from './auth/auth.guard';

/**
 * Estrutura de rotas hierárquica, pensada para voltar sem erro.
 * - Cada sub-tela declara data.voltarPara (rota pai, para referência da hierarquia).
 * - A rota coringa cai em /menu; sem sessão, o guard do Menu manda
 *   para /login guardando o destino — nunca tela em branco.
 * - Aliases antigos (/arquivos, /faq) redirecionam para os nomes atuais.
 * - Rotas legadas de módulos que não existem na v2 (Documentos, Pesquisa,
 *   Dashboard, Notificações) redirecionam para /menu para todos os perfis —
 *   não há dashboard para ninguém nesta versão, então ninguém cai em 404
 *   nem em tela em branco por um link antigo.
 */
export const routes: Routes = [
  { path: '', redirectTo: '/menu', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, data: { titulo: 'Login' } },
  { path: 'esqueci-minha-senha', component: EsqueciSenhaComponent, data: { titulo: 'Recuperar senha', voltarPara: '/login' } },
  { path: 'termo-lgpd', component: TermoLgpdComponent, canActivate: [authGuard('lgpd')], data: { titulo: 'Termo de Ciência e Aceite — LGPD' } },
  { path: 'menu', component: MenuComponent, canActivate: [authGuard('menu')], data: { titulo: 'Início' } },

  { path: 'selecao', component: ArquivosComponent, canActivate: [authGuard('arquivos')], data: { titulo: 'Seleção de Arquivos', voltarPara: '/menu' } },
  { path: 'arquivos', redirectTo: '/selecao', pathMatch: 'full' },
  { path: 'validacao', component: ValidacaoComponent, canActivate: [authGuard('validacao')], data: { titulo: 'Validação de IA', voltarPara: '/selecao' } },
  { path: 'transferencia', component: TransferenciaComponent, canActivate: [authGuard('transferencia')], data: { titulo: 'Transferência ABCD', voltarPara: '/validacao' } },

  { path: 'relatorios', component: RelatoriosComponent, canActivate: [authGuard('relatorios')], data: { titulo: 'Relatórios', voltarPara: '/menu' } },
  { path: 'relatorios/:id', component: DocumentoDetalheComponent, canActivate: [authGuard('relatorios')], data: { titulo: 'Detalhe do documento', voltarPara: '/relatorios' } },

  { path: 'usuarios', component: UsuariosComponent, canActivate: [authGuard('usuarios')], data: { titulo: 'Gestão de Usuários', voltarPara: '/menu' } },
  { path: 'usuarios/novo', component: UsuariosComponent, canActivate: [authGuard('usuarios')], data: { titulo: 'Novo usuário', voltarPara: '/usuarios' } },
  { path: 'usuarios/:id/editar', component: UsuariosComponent, canActivate: [authGuard('usuarios')], data: { titulo: 'Editar usuário', voltarPara: '/usuarios' } },

  { path: 'configuracoes', component: ConfiguracoesComponent, canActivate: [authGuard('configuracoes')], data: { titulo: 'Configurações', voltarPara: '/menu' } },
  { path: 'configuracoes/:secao', component: ConfiguracoesComponent, canActivate: [authGuard('configuracoes')], data: { titulo: 'Configurações', voltarPara: '/configuracoes' } },

  { path: 'sobre-faq', component: FaqComponent, canActivate: [authGuard('faq')], data: { titulo: 'Sobre o Hermes — FAQ', voltarPara: '/menu' } },
  { path: 'faq', redirectTo: '/sobre-faq', pathMatch: 'full' },
  { path: 'sem-permissao', component: SemPermissaoComponent, canActivate: [authGuard('menu')], data: { titulo: 'Sem permissão', voltarPara: '/menu' } },

  // Legado: módulos removidos/inexistentes na v2 → Início.
  { path: 'documentos', redirectTo: '/menu', pathMatch: 'full' },
  { path: 'documentos/:id', redirectTo: '/menu', pathMatch: 'full' },
  { path: 'pesquisa', redirectTo: '/menu', pathMatch: 'full' },
  { path: 'pesquisa-documental', redirectTo: '/menu', pathMatch: 'full' },
  { path: 'dashboard', redirectTo: '/menu', pathMatch: 'full' },
  { path: 'notificacoes', redirectTo: '/menu', pathMatch: 'full' },

  { path: '**', redirectTo: '/menu' },
];
