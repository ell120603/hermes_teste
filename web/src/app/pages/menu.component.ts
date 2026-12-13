import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { AuthService } from '../auth/auth.service';
import { Perfil } from '../auth/mock-users';
import { Documento } from '../data/mock-data';
import { FluxoService } from '../data/fluxo.service';
import { classeStatus, formatoArquivo } from '../shared/formato';

interface Modulo { eyebrow: string; titulo: string; descricao: string; bullets: string[]; botao: string; rota: string; }

const MODULOS: Record<Perfil, Modulo[]> = {
  admin: [
    { eyebrow: 'Envio de documentos', titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração de autores, participantes e descrição resumida.', bullets: ['1 arquivo JPEG/PDF por vez para a IA', 'Fila de validação com até 5 documentos', 'Lotes de até 10 para o acervo'], botao: 'Abrir Seleção', rota: '/selecao' },
    { eyebrow: 'Usuários e perfis', titulo: 'Gestão de Usuários', descricao: 'Inclusão, alteração e exclusão de usuários com controle de permissões por perfil.', bullets: ['Admin, Gestor, Catalogador e Leitor', 'Modal de confirmação para exclusão', 'Busca e filtro por perfil'], botao: 'Abrir Gestão de Usuários', rota: '/usuarios' },
    { eyebrow: 'Histórico e exportação', titulo: 'Relatórios', descricao: 'Acompanhe o que foi enviado ao acervo e exporte o histórico.', bullets: ['Documento, data e situação no acervo', 'Busca e filtros por período', 'Exportar em CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  gestor: [
    { eyebrow: 'Envio de documentos', titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração e catalogação do acervo.', bullets: ['1 arquivo JPEG/PDF por vez para a IA', 'Fila de validação com até 5 documentos', 'Lotes de até 10 para o acervo'], botao: 'Abrir Seleção', rota: '/selecao' },
    { eyebrow: 'Revisão humana', titulo: 'Validação de IA', descricao: 'Revisão humana do resumo, autores, participantes e campos NOBRADE antes do envio ao acervo.', bullets: ['Fila com até 5 documentos, troque e revise', 'Autores, participantes e 5 palavras-chave', 'Rejeição exige motivo'], botao: 'Abrir Validação', rota: '/validacao' },
    { eyebrow: 'Histórico e exportação', titulo: 'Relatórios', descricao: 'Acompanhe o que foi enviado ao acervo e exporte o histórico.', bullets: ['Documento, data e situação no acervo', 'Busca e filtros por período', 'Exportar em CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  catalogador: [
    { eyebrow: 'Envio de documentos', titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração de autores, participantes e descrição resumida.', bullets: ['1 arquivo JPEG/PDF por vez para a IA', 'Fila de validação com até 5 documentos', 'Lotes de até 10 para o acervo'], botao: 'Abrir Seleção', rota: '/selecao' },
    { eyebrow: 'Revisão humana', titulo: 'Validação de IA', descricao: 'Revisão humana do resumo, autores, participantes e campos NOBRADE antes do envio ao acervo.', bullets: ['Fila com até 5 documentos, troque e revise', 'Autores, participantes e 5 palavras-chave', 'Rejeição exige motivo'], botao: 'Abrir Validação', rota: '/validacao' },
    { eyebrow: 'Histórico e exportação', titulo: 'Relatórios', descricao: 'Acompanhe o que foi enviado ao acervo e exporte o histórico.', bullets: ['Documento, data e situação no acervo', 'Busca e filtros por período', 'Exportar em CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  leitor: [
    { eyebrow: 'Consulta', titulo: 'Relatórios', descricao: 'Consulte os documentos já processados e enviados ao acervo.', bullets: ['Busca e filtros por status', 'Detalhe do documento', 'Exportar CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
    { eyebrow: 'Consulta sem edição', titulo: 'Validação de IA', descricao: 'Consulta à descrição, autores, participantes e campos NOBRADE, sem editar nem aprovar.', bullets: ['Pré-visualização do documento', 'Descrição e metadados', 'Sem ações de aprovação'], botao: 'Consultar documentos', rota: '/validacao' },
    { eyebrow: 'Ajuda', titulo: 'Sobre o Hermes — FAQ', descricao: 'Perguntas frequentes sobre o fluxo, NOBRADE, acervo e perfis de acesso.', bullets: ['Como funciona o fluxo', 'O que é NOBRADE', 'Perfis e permissões'], botao: 'Abrir FAQ', rota: '/sobre-faq' },
  ],
};

@Component({
  selector: 'app-menu', standalone: true, imports: [CommonModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="menu">
    <h1 class="page-title">Início</h1>
    <p class="page-sub">Olá, {{ primeiroNome }}. Escolha um módulo para começar. <span class="badge badge-info">{{ user?.perfilLabel }}</span></p>
    <div class="grid-3">
      <article class="card module-card" *ngFor="let m of modulos">
        <span class="eyebrow">{{ m.eyebrow }}</span><h2>{{ m.titulo }}</h2><p class="note">{{ m.descricao }}</p>
        <ul><li *ngFor="let b of m.bullets">{{ b }}</li></ul><div class="spacer"></div>
        <a class="btn-primary" style="text-align:center" [routerLink]="m.rota">{{ m.botao }} →</a>
      </article>
    </div>
    <p class="recent-line" *ngIf="destaque">
      <span class="note">Documento recente:</span>
      <strong>{{ destaque.titulo }}</strong>
      <span class="badge badge-info">{{ formato(destaque.arquivo) }}</span>
      <span class="badge" [ngClass]="statusClasse(destaque.status)">{{ destaque.status }}</span>
      <a *ngIf="podeValidar" routerLink="/validacao" [queryParams]="{ doc: destaque.id }">Abrir na Validação →</a>
      <a *ngIf="!podeValidar" [routerLink]="['/relatorios', destaque.id]">Ver detalhe →</a>
    </p>
  </app-shell>`,
})
export class MenuComponent {
  user = this.auth.current();
  modulos = this.user ? MODULOS[this.user.perfil] : [];
  /** Linha discreta de documento recente: o pendente mais
   * recente; se não houver pendente, o mais recente. Determinístico:
   * ordena por dataOperacao desc e desempata pelo menor id. */
  destaque: Documento | undefined;
  /** Quem edita/valida vai para a Validação; o Leitor (somente leitura)
   * vai para o detalhe do documento em Relatórios. */
  podeValidar = !!this.user && this.user.perfil !== 'leitor';
  constructor(private auth: AuthService, private fluxo: FluxoService) {
    const ordenados = [...this.fluxo.documentos()]
      .filter((d) => d.status !== 'Rejeitado')
      .sort((a, b) => b.dataOperacao.localeCompare(a.dataOperacao) || a.id - b.id);
    this.destaque = ordenados.find((d) => d.status === 'Pendente de revisão') ?? ordenados[0];
  }
  get primeiroNome(): string { return (this.user?.nome || '').split(' ')[0]; }
  formato = formatoArquivo;
  statusClasse = classeStatus;
}
