import { Component, HostListener, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { podeAcessar } from '../auth/mock-users';

interface Item { area: string; label: string; route: string; }

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="layout">
      <header class="mobile-topbar">
        <button type="button" class="hamburger" (click)="alternarMenu()"
          [attr.aria-expanded]="menuAberto" aria-controls="menu-lateral"
          [attr.aria-label]="menuAberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação'">
          <span aria-hidden="true">{{ menuAberto ? '✕' : '☰' }}</span>
        </button>
        <a class="mobile-brand" routerLink="/menu" aria-label="Hermes — Análise Documental — voltar ao Início" (click)="fecharMenu()">
          <img src="assets/logo-hermes.svg" alt="" />
          <strong>Hermes</strong>
        </a>
        <span class="mobile-page">{{ tituloPagina }}</span>
      </header>

      <div class="drawer-overlay" *ngIf="menuAberto" (click)="fecharMenu()" aria-hidden="true"></div>

      <aside id="menu-lateral" class="sidebar" [class.open]="menuAberto" aria-label="Menu de navegação">
        <div class="sidebar-head">
          <a class="brand" routerLink="/menu" aria-label="Hermes — Análise Documental — voltar ao Início" (click)="fecharMenu()">
            <img src="assets/logo-hermes.svg" alt="" />
            <span><strong>Hermes</strong><small>Análise Documental</small></span>
          </a>
          <button type="button" class="drawer-close" (click)="fecharMenu()" aria-label="Fechar menu de navegação">
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div class="drawer-user" *ngIf="user">
          <span class="avatar" aria-hidden="true">{{ iniciais }}</span>
          <span class="drawer-user-text"><strong>{{ user.nome }}</strong><small>{{ user.perfilLabel }}</small></span>
        </div>
        <p class="nav-title">NAVEGAÇÃO</p>
        <nav>
          <a *ngFor="let item of itensVisiveis" [routerLink]="item.route"
             [class.active]="active === item.area" (click)="fecharMenu()">{{ item.label }}</a>
        </nav>
        <div class="sidebar-footer">
          <a routerLink="/configuracoes" [class.active]="active === 'configuracoes'" (click)="fecharMenu()">Configurações</a>
          <button type="button" class="logout" (click)="sair()">Sair</button>
        </div>
      </aside>
      <main class="content">
        <ng-content></ng-content>
      </main>
    </div>
  `,
})
export class ShellComponent {
  @Input() active = '';
  user = this.auth.current();
  menuAberto = false;
  private itens: Item[] = [
    { area: 'menu', label: 'Início', route: '/menu' },
    { area: 'arquivos', label: 'Seleção de Arquivos', route: '/selecao' },
    { area: 'validacao', label: 'Validação de IA', route: '/validacao' },
    { area: 'transferencia', label: 'Transferência', route: '/transferencia' },
    { area: 'relatorios', label: 'Relatórios', route: '/relatorios' },
    { area: 'usuarios', label: 'Gestão de Usuários', route: '/usuarios' },
    { area: 'faq', label: 'Sobre o Hermes — FAQ', route: '/sobre-faq' },
  ];
  constructor(private auth: AuthService, private router: Router) {
    // Estado ativo derivado da rota atual (não depende de quem chamou).
    this.atualizarAtivo(this.router.url);
    // Navegar para outra tela sempre fecha o drawer mobile.
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      this.atualizarAtivo((e as NavigationEnd).urlAfterRedirects);
      this.fecharMenu();
    });
  }
  private atualizarAtivo(url: string): void {
    const seg = url.split('?')[0].split('/').filter(Boolean)[0] || 'menu';
    const mapa: Record<string,string> = { selecao:'arquivos', 'sobre-faq':'faq', configuracoes:'configuracoes' };
    this.active = mapa[seg] || seg;
  }
  get itensVisiveis(): Item[] {
    return this.itens.filter((i) => podeAcessar(this.user?.perfil, i.area));
  }
  get iniciais(): string {
    return (this.user?.nome || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }
  get tituloPagina(): string {
    if (this.active === 'configuracoes') return 'Configurações';
    return this.itens.find((i) => i.area === this.active)?.label || 'Início';
  }
  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
    this.travarRolagem();
  }
  fecharMenu(): void {
    if (!this.menuAberto) return;
    this.menuAberto = false;
    this.travarRolagem();
  }
  private travarRolagem(): void {
    document.body.style.overflow = this.menuAberto ? 'hidden' : '';
  }
  @HostListener('document:keydown.escape')
  aoPressionarEsc(): void { this.fecharMenu(); }
  sair(): void {
    this.fecharMenu();
    this.auth.logout();
    void this.router.navigate(['/login'], { replaceUrl: true });
  }
}
