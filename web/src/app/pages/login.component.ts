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
        <div style="display:flex;gap:4px;align-items:center">
          <input id="senha" name="senha" [type]="mostrar ? 'text' : 'password'" [(ngModel)]="senha" placeholder="••••••••" autocomplete="current-password">
          <button class="login-show" type="button" (click)="mostrar=!mostrar">{{ mostrar ? 'Ocultar' : 'Mostrar' }}</button>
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
