import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService, TERMO_LGPD_VERSAO } from '../auth/auth.service';

/**
 * Termo de Ciência e Aceite — LGPD, Segurança e Cibersegurança.
 * Aparece após o login, no primeiro acesso de cada usuário (ou quando a
 * versão do termo muda). O aceite é persistido por usuário, com data e
 * versão, e registrado na auditoria. Recusar encerra a sessão.
 */
@Component({
  selector: 'app-termo-lgpd', standalone: true, imports: [CommonModule, FormsModule],
  template: `
  <div class="login-wrap">
    <header class="login-header"><img src="assets/logo-hermes.svg" alt="Logo oficial do Hermes"><span><strong>Hermes</strong><br><small class="note">Primeiro acesso de {{ user?.nome }}</small></span></header>
    <main class="login-main">
      <section class="login-card" style="max-width:680px" role="dialog" aria-modal="true" aria-labelledby="termo-titulo">
        <h1 id="termo-titulo" style="font-size:22px;margin:0 0 6px">Termo de Ciência e Aceite — LGPD, Segurança e Cibersegurança</h1>
        <p class="note">Versão {{ versao }} do termo · CHCM / Universidade Presbiteriana Mackenzie</p>
        <p>Ao acessar o Hermes pela primeira vez, você declara que leu e concorda com as seguintes condições para utilização do sistema:</p>
        <p><strong>Finalidade e LGPD (Lei nº 13.709/2018):</strong> o uso da plataforma destina-se à leitura de obras e documentos, geração de resumos, extração de autores e participantes e organização de acervos, devendo o tratamento de dados pessoais ou sensíveis eventualmente presentes nos materiais respeitar a legislação vigente e as diretrizes institucionais.</p>
        <p><strong>Segurança e Cibersegurança:</strong> você se compromete a manter sua conta e senha sob sigilo, não compartilhar credenciais, utilizar o sistema de forma ética e segura e comunicar imediatamente qualquer suspeita de incidente, acesso indevido ou falha de segurança.</p>
        <p><strong>Curadoria Humana e Responsabilidade:</strong> os conteúdos, resumos, autores e participantes gerados por inteligência artificial são sugestões que passam por validação humana antes do envio ou transferência aos sistemas de destino, sendo de responsabilidade do usuário conferir a exatidão e a adequação dos dados.</p>
        <label style="display:flex;gap:10px;align-items:flex-start;font-weight:500">
          <input type="checkbox" [(ngModel)]="aceito" style="width:auto;margin-top:4px">
          <span>Li e aceito os termos da Lei Geral de Proteção de Dados (LGPD), de segurança da informação e de cibersegurança para utilizar o sistema Hermes.</span>
        </label>
        <div class="actions" style="margin-top:22px">
          <button class="btn-primary" type="button" style="flex:1" [disabled]="!aceito" (click)="aceitar()">Aceitar e Continuar</button>
          <button class="btn-secondary" type="button" (click)="recusar()">Recusar e Sair</button>
        </div>
        <p class="note">O aceite fica registrado neste navegador, por usuário, com data e versão do termo, e aparece na auditoria. Recusar encerra a sessão e volta para o login.</p>
      </section>
    </main>
  </div>`,
})
export class TermoLgpdComponent {
  user = this.auth.current();
  versao = TERMO_LGPD_VERSAO;
  aceito = false;
  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {}
  aceitar(): void {
    if (!this.aceito) return;
    this.auth.registrarAceiteLgpd();
    const destino = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(
      destino && destino.startsWith('/') && !destino.startsWith('//') && destino !== '/termo-lgpd' ? destino : '/menu',
      { replaceUrl: true },
    );
  }
  recusar(): void {
    this.auth.logout();
    void this.router.navigate(['/login'], { replaceUrl: true });
  }
}
