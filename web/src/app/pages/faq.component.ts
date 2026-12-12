import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { VoltarComponent } from '../shared/voltar.component';

@Component({
  selector: 'app-faq', standalone: true, imports: [CommonModule, RouterLink, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="faq">
    <app-voltar fallback="/menu"></app-voltar>
    <h1 class="page-title">Sobre o Hermes — FAQ</h1>
    <p class="page-sub">Perguntas frequentes sobre o fluxo, NOBRADE, ABCD e perfis.</p>
    <div class="faq-item" *ngFor="let item of itens; let i = index">
      <button type="button" (click)="aberta = aberta === i ? -1 : i" [attr.aria-expanded]="aberta === i">{{ item.q }} <span>{{ aberta === i ? '−' : '+' }}</span></button>
      <p *ngIf="aberta === i">{{ item.a }}</p>
    </div>
    <div class="actions" style="margin-top:20px">
      <a class="btn-primary" routerLink="/menu">Voltar ao Menu Principal</a>
      <a class="btn-secondary" routerLink="/configuracoes/sobre">Sobre o Hermes nas Configurações</a>
    </div>
  </app-shell>`,
})
export class FaqComponent {
  aberta = 0;
  itens = [
    { q: 'Como funciona o fluxo do Hermes?', a: 'Você seleciona arquivos JPEG/PDF, a IA extrai descrição, autores e participantes, um humano valida e corrige os campos, e só então os dados aprovados são enviados ao Sistema ABCD em lotes de até 10 arquivos.' },
    { q: 'O que é NOBRADE?', a: 'É a Norma Brasileira de Descrição Arquivística. No Hermes ela orienta campos como código de referência, título, data, nível de descrição, dimensão e suporte, produtor, âmbito e conteúdo e condições de acesso.' },
    { q: 'Como o Hermes vai se integrar ao ABCD?', a: 'A leitura pode usar a API pública do ABCD. A escrita futura deve passar por uma ponte no servidor (plugin), gravando o registro já validado e guardando o código de referência retornado. Nesta entrega o envio é simulado.' },
    { q: 'Por que OCR local antes da IA?', a: 'PDF de foto/scan e JPEG primeiro passam por OCR gratuito e local (Tesseract/OCRmyPDF em português). A IA trabalha sobre o texto extraído, e a visão só entra nas páginas de confiança baixa — isso reduz custo e não manda o acervo inteiro para fora.' },
    { q: 'Quais são os perfis e o que cada um pode fazer?', a: 'Admin gerencia tudo; Gestor do Acervo valida, envia e gerencia catalogadores/leitores; Catalogador seleciona, valida e transfere; Leitor/Analista consulta relatórios e a validação em modo somente leitura.' },
    { q: 'Por que .xlsx é recusado na Seleção?', a: 'A extração foi desenhada para JPEG e PDF (texto ou imagem). Planilhas .xlsx não entram no fluxo de OCR/IA e são recusadas com erro visível.' },
    { q: 'Como a LGPD é tratada no Hermes?', a: 'No primeiro acesso, depois do login, o sistema mostra o Termo de Ciência e Aceite (LGPD, segurança e cibersegurança) antes de liberar as telas. O aceite fica registrado por usuário, com data e versão do termo, e aparece na auditoria. Recusar o termo encerra a sessão e volta para o login. Os documentos do acervo do CHCM/Mackenzie devem ser tratados conforme a Lei nº 13.709/2018 e as diretrizes institucionais, sempre com curadoria humana antes do envio ao Sistema ABCD.' },
    { q: 'O login desta entrega é real?', a: 'Não. É um login mock do front estático, com 4 usuários de demonstração listados na tela de login e no README. A autenticação real entra com a API.' },
  ];
}

@Component({
  selector: 'app-sem-permissao', standalone: true, imports: [RouterLink, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="">
    <app-voltar fallback="/menu"></app-voltar>
    <div class="card empty-state">
      <h1 class="page-title">Sem permissão</h1>
      <p>Seu perfil não tem acesso a esta área do Hermes.</p>
      <div class="actions" style="justify-content:center"><a class="btn-primary" routerLink="/menu">Voltar ao Menu Principal</a><a class="btn-secondary" routerLink="/sobre-faq">Ver FAQ de perfis</a></div>
    </div>
  </app-shell>`,
})
export class SemPermissaoComponent {}
