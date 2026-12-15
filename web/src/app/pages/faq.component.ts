import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';

@Component({
  selector: 'app-faq', standalone: true, imports: [CommonModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="faq">
    <h1 class="page-title">Sobre o Hermes — FAQ</h1>
    <p class="page-sub">Perguntas frequentes sobre o fluxo, NOBRADE, acervo e perfis.</p>
    <div class="faq-item" *ngFor="let item of itens; let i = index">
      <button type="button" (click)="aberta = aberta === i ? -1 : i" [attr.aria-expanded]="aberta === i">{{ item.q }} <span>{{ aberta === i ? '−' : '+' }}</span></button>
      <p *ngIf="aberta === i">{{ item.a }}</p>
    </div>
    <div class="actions" style="margin-top:20px">
      <a class="btn-primary" routerLink="/menu">Voltar ao Início</a>
      <a class="btn-secondary" routerLink="/configuracoes/sobre">Sobre o Hermes nas Configurações</a>
    </div>
  </app-shell>`,
})
export class FaqComponent {
  aberta = 0;
  itens = [
    { q: 'Como funciona o fluxo do Hermes?', a: 'Você seleciona 1 arquivo por vez (o sistema identifica se é JPEG ou PDF) para a IA gerar a proposta de descrição. Os documentos acumulam numa fila de validação de até 5, onde um humano confere, corrige os campos e marca a condição de acesso. Depois de aprovados, eles ficam numa fila de transferência e são enviados ao acervo em lotes selecionados de até 10 arquivos.' },
    { q: 'O que é NOBRADE?', a: 'É a Norma Brasileira de Descrição Arquivística. Nesta versão o Hermes atende somente ao acervo arquivístico, no nível de item documental, com os campos: resumo, código de referência, data, autores e participantes, palavras-chave e Fundo/Coleção.' },
    { q: 'Como o Hermes vai se integrar ao acervo?', a: 'A leitura pode usar a API pública do sistema do acervo. A escrita futura deve passar por uma ponte no servidor (plugin), gravando o registro já validado e guardando o código de referência retornado. Autores e participantes precisam existir antes na base de autoridades do ABCD (pessoa física ou jurídica) para serem vinculados. Nesta entrega o envio é simulado.' },
    { q: 'Por que OCR local antes da IA?', a: 'PDF de foto/scan e JPEG primeiro passam por OCR gratuito e local (Tesseract/OCRmyPDF em português). A IA trabalha sobre o texto extraído, e a visão só entra nas páginas de confiança baixa — isso reduz custo e não manda o acervo inteiro para fora.' },
    { q: 'Quais são os perfis e o que cada um pode fazer?', a: 'São 2 perfis, com login individual e nominal. O Administrador faz a gestão do ambiente: inclui, altera e exclui usuários, atribui permissões e gera relatórios. O Catalogador carrega o documento, aciona a análise por IA, valida ou recusa o resultado, marca a condição de acesso e envia os registros ao acervo. Quem cataloga valida o próprio trabalho, sem hierarquia de validação.' },
    { q: 'Por que .xlsx é recusado na Seleção?', a: 'A extração foi desenhada para JPEG e PDF (texto ou imagem). Planilhas .xlsx não entram no fluxo de OCR/IA e são recusadas com erro visível. Já o tamanho do arquivo não tem limite: documento grande, com muitas páginas ou em grande formato, é aceito.' },
    { q: 'Como a LGPD é tratada no Hermes?', a: 'No primeiro acesso, depois do login, o sistema mostra o Termo de Ciência e Aceite (LGPD, segurança e cibersegurança) antes de liberar as telas. O aceite fica registrado por usuário, com data e versão do termo, e aparece na auditoria. Recusar o termo encerra a sessão e volta para o login. Os documentos do acervo do CHCM/Mackenzie devem ser tratados conforme a Lei nº 13.709/2018 e as diretrizes institucionais, sempre com curadoria humana antes do envio ao acervo.' },
    { q: 'O login desta entrega é real?', a: 'Não. É um login mock do front estático, com 2 acessos de demonstração (Administrador e Catalogador) listados na tela de login e no README. A autenticação real entra com a API.' },
  ];
}

@Component({
  selector: 'app-sem-permissao', standalone: true, imports: [RouterLink, ShellComponent],
  template: `
  <app-shell active="">
    <div class="card empty-state">
      <h1 class="page-title">Sem permissão</h1>
      <p>Seu perfil não tem acesso a esta área do Hermes.</p>
      <div class="actions" style="justify-content:center"><a class="btn-primary" routerLink="/menu">Voltar ao Início</a><a class="btn-secondary" routerLink="/sobre-faq">Ver FAQ de perfis</a></div>
    </div>
  </app-shell>`,
})
export class SemPermissaoComponent {}
