import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { MOCK_USERS } from '../auth/mock-users';

@Component({
  selector: 'app-login', standalone: true, imports: [CommonModule, FormsModule],
  template: `
  <div class="login-page">
    <main class="login-box">
      <img class="login-logo" src="assets/logo-hermes.svg" alt="Logo oficial do Hermes">
      <h1>Hermes</h1>
      <p class="login-sub">Gestão Documental</p>

      <p *ngIf="erro" class="login-error" role="alert">E-mail ou senha inválidos. Verifique os dados.</p>

      <form (ngSubmit)="entrar()">
        <label for="email">E-mail</label>
        <input id="email" name="email" type="email" [(ngModel)]="email" placeholder="voce@empresa.com" autocomplete="username">
        <label for="senha">Senha</label>
        <div class="password-field">
          <input id="senha" name="senha" [type]="mostrar ? 'text' : 'password'" [(ngModel)]="senha" placeholder="••••••••" autocomplete="current-password">
          <button class="password-toggle" type="button" (click)="mostrar=!mostrar"
                  [attr.aria-label]="mostrar ? 'Ocultar senha' : 'Mostrar senha'"
                  [attr.aria-pressed]="mostrar"
                  [title]="mostrar ? 'Ocultar senha' : 'Mostrar senha'">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/>
              <circle cx="12" cy="12" r="3.2"/>
              <path *ngIf="mostrar" d="M4 4l16 16"/>
            </svg>
          </button>
        </div>
        <button class="btn-primary" style="width:100%;margin-top:24px" type="submit" [disabled]="carregando">{{ carregando ? 'Entrando…' : 'Entrar' }}</button>
      </form>

      <button class="login-forgot" type="button" (click)="esqueci()">Esqueci minha senha</button>
      <p *ngIf="msg" class="login-msg">{{ msg }}</p>

      <section class="login-demo" aria-label="Acessos de demonstração">
        <p class="login-demo-title">Acessos de demonstração — clique para entrar</p>
        <div class="login-demo-list">
          <button type="button" *ngFor="let u of demos" (click)="entrarDemo(u.email,u.senha)">
            <span>{{ u.perfilLabel }}</span><small>{{ u.email }}</small>
          </button>
        </div>
      </section>
    </main>
  </div>`,
})
export class LoginComponent {
  email = ''; senha = ''; mostrar = false; erro = false; carregando = false; msg = '';
  demos = MOCK_USERS;
  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {}
  entrar(): void {
    this.erro = false; this.msg = ''; this.carregando = true;
    setTimeout(() => {
      this.carregando = false;
      const user = this.auth.login(this.email, this.senha);
      if (!user) { this.erro = true; return; }
      const destino = this.route.snapshot.queryParamMap.get('returnUrl');
      void this.router.navigateByUrl(destino && destino.startsWith('/') && !destino.startsWith('//') ? destino : '/menu');
    }, 350);
  }
  entrarDemo(email: string, senha: string): void { this.email = email; this.senha = senha; this.entrar(); }
  esqueci(): void { this.msg = 'Recuperação de senha simulada: em produção, um link seria enviado para o e-mail informado.'; }
}
