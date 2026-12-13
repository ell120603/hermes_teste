import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';

/**
 * Recuperação de senha (demonstração): tela própria, no mesmo padrão
 * visual minimalista do login. A pessoa informa o e-mail primeiro;
 * só depois do envio aparece a confirmação simulada, mostrando o
 * e-mail digitado. Em produção, um link de redefinição seria enviado
 * para esse e-mail pela API.
 */
@Component({
  selector: 'app-esqueci-senha', standalone: true, imports: [CommonModule, FormsModule, RouterModule],
  template: `
  <div class="login-page">
    <main class="login-box">
      <img class="login-logo" src="assets/logo-hermes.svg" alt="Logo oficial do Hermes">
      <h1>Recuperar senha</h1>
      <p class="login-sub">Análise Documental</p>

      <ng-container *ngIf="!enviado">
        <p class="login-intro">Informe o e-mail da sua conta e enviaremos um link para você criar uma nova senha.</p>

        <form (ngSubmit)="enviar()" novalidate>
          <label for="email-recuperacao">E-mail</label>
          <input id="email-recuperacao" name="email" type="email" [(ngModel)]="email"
                 placeholder="voce@empresa.com" autocomplete="email" inputmode="email"
                 [attr.aria-invalid]="erro ? 'true' : null"
                 [attr.aria-describedby]="erro ? 'email-recuperacao-erro' : null"
                 (ngModelChange)="erro = ''">
          <p *ngIf="erro" id="email-recuperacao-erro" class="field-error" role="alert">{{ erro }}</p>
          <button class="btn-primary" style="width:100%;margin-top:24px" type="submit" [disabled]="enviando">
            {{ enviando ? 'Enviando…' : 'Enviar link de recuperação' }}
          </button>
        </form>
      </ng-container>

      <ng-container *ngIf="enviado">
        <p class="login-success" role="status">
          Recuperação de senha simulada: em produção, um link seria enviado para
          <strong>{{ email.trim() }}</strong>. Verifique sua caixa de entrada e a pasta de spam.
        </p>
        <button class="btn-link login-back" type="button" (click)="usarOutroEmail()">Usar outro e-mail</button>
      </ng-container>

      <a class="login-back" routerLink="/login">Voltar para o login</a>
    </main>
  </div>`,
})
export class EsqueciSenhaComponent {
  email = '';
  erro = '';
  enviando = false;
  enviado = false;

  constructor(private route: ActivatedRoute) {
    // Se a pessoa já tinha digitado o e-mail no login, ele vem preenchido.
    const informado = this.route.snapshot.queryParamMap.get('email');
    if (informado) this.email = informado;
  }

  enviar(): void {
    const email = this.email.trim();
    if (!email) {
      this.erro = 'Informe o e-mail da sua conta para receber o link de recuperação.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      this.erro = 'Esse e-mail não parece válido. Confira e tente de novo.';
      return;
    }
    this.erro = '';
    this.enviando = true;
    setTimeout(() => {
      this.enviando = false;
      this.enviado = true;
    }, 500);
  }

  usarOutroEmail(): void {
    this.enviado = false;
    this.erro = '';
  }
}
