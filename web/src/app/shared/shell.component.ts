import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { podeAcessar } from '../auth/mock-users';

interface Item { area: string; label: string; route: string; }

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <a class="brand" routerLink="/menu" aria-label="Hermes — ir para o Menu Principal">
          <img src="assets/logo-hermes.svg" alt="Logo oficial do Hermes" />
          <span><strong>Hermes</strong><small>Gestão Documental</small></span>
        </a>
        <p class="nav-title">NAVEGAÇÃO</p>
        <nav>
          <a *ngFor="let item of itensVisiveis" [routerLink]="item.route" [class.active]="active === item.area">{{ item.label }}</a>
        </nav>
        <div class="sidebar-footer">
          <a routerLink="/configuracoes" [class.active]="active === 'configuracoes'">Configurações</a>
          <button type="button" class="logout" (click)="sair()">Sair</button>
          <p class="user-line">{{ user?.nome }} — {{ user?.perfilLabel }}</p>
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
  private itens: Item[] = [
    { area: 'menu', label: 'Início / Menu Principal', route: '/menu' },
    { area: 'arquivos', label: 'Seleção de Arquivos', route: '/selecao' },
    { area: 'validacao', label: 'Validação de IA', route: '/validacao' },
    { area: 'transferencia', label: 'Transferência ABCD', route: '/transferencia' },
    { area: 'relatorios', label: 'Relatórios', route: '/relatorios' },
    { area: 'usuarios', label: 'Gestão de Usuários', route: '/usuarios' },
    { area: 'faq', label: 'Sobre o Hermes — FAQ', route: '/sobre-faq' },
  ];
  constructor(private auth: AuthService, private router: Router) {
    // Estado ativo derivado da rota atual (não depende de quem chamou).
    const seg = this.router.url.split('?')[0].split('/').filter(Boolean)[0] || 'menu';
    const mapa: Record<string,string> = { selecao:'arquivos', 'sobre-faq':'faq', configuracoes:'configuracoes' };
    this.active = mapa[seg] || seg;
  }
  get itensVisiveis(): Item[] {
    return this.itens.filter((i) => podeAcessar(this.user?.perfil, i.area));
  }
  sair(): void {
    this.auth.logout();
    void this.router.navigate(['/login'], { replaceUrl: true });
  }
}
