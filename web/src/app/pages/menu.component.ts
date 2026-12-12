import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { AuthService } from '../auth/auth.service';
import { Perfil } from '../auth/mock-users';
import { DOCUMENTOS, Documento } from '../data/mock-data';

interface Modulo { eyebrow: string; titulo: string; descricao: string; bullets: string[]; botao: string; rota: string; }

const MODULOS: Record<Perfil, Modulo[]> = {
  admin: [
    { eyebrow: 'Módulo 01 • Pipeline IA', titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração de autores, participantes e descrição resumida.', bullets: ['Múltiplos arquivos JPEG/PDF', 'Validação de formato e tamanho', 'Encaminhamento para validação e lotes ABCD'], botao: 'Acessar Seleção de Arquivos', rota: '/selecao' },
    { eyebrow: 'Módulo 02 • CRUD & Perfis', titulo: 'Gestão de Usuários', descricao: 'Inclusão, alteração e exclusão de usuários com controle de permissões por perfil.', bullets: ['Admin, Gestor, Catalogador e Leitor', 'Modal de confirmação para exclusão', 'Busca e filtro por perfil'], botao: 'Gerenciar Usuários', rota: '/usuarios' },
    { eyebrow: 'Módulo 03 • Auditoria & ABCD', titulo: 'Relatórios', descricao: 'Histórico de envios ao Sistema ABCD, com filtros e exportação.', bullets: ['Documento, data e status ABCD', 'Filtros rápidos e busca', 'Exportar CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  gestor: [
    { eyebrow: 'Módulo 01 • Pipeline IA', titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração e catalogação do acervo.', bullets: ['Múltiplos arquivos JPEG/PDF', 'Validação de formato e tamanho', 'Encaminhamento para validação e lotes ABCD'], botao: 'Acessar Seleção de Arquivos', rota: '/selecao' },
    { eyebrow: 'Módulo 02 • Revisão Humana', titulo: 'Validação de IA', descricao: 'Revisão humana do resumo, autores, participantes e campos NOBRADE antes do envio ao ABCD.', bullets: ['Descrição resumida editável', 'Autores, participantes e palavras-chave', 'Rejeição exige motivo'], botao: 'Validar Documentos', rota: '/validacao' },
    { eyebrow: 'Módulo 03 • Auditoria & ABCD', titulo: 'Relatórios', descricao: 'Histórico de envios ao Sistema ABCD, com filtros e exportação.', bullets: ['Documento, data e status ABCD', 'Filtros rápidos e busca', 'Exportar CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  catalogador: [
    { eyebrow: 'Módulo 01 • Pipeline IA', titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração de autores, participantes e descrição resumida.', bullets: ['Múltiplos arquivos JPEG/PDF', 'Validação de formato e tamanho', 'Encaminhamento para validação e lotes ABCD'], botao: 'Acessar Seleção de Arquivos', rota: '/selecao' },
    { eyebrow: 'Módulo 02 • Revisão Humana', titulo: 'Validação de IA', descricao: 'Revisão humana do resumo, autores, participantes e campos NOBRADE antes do envio ao ABCD.', bullets: ['Descrição resumida editável', 'Autores, participantes e palavras-chave', 'Rejeição exige motivo'], botao: 'Validar Documentos', rota: '/validacao' },
    { eyebrow: 'Módulo 03 • Auditoria & ABCD', titulo: 'Relatórios', descricao: 'Histórico de envios ao Sistema ABCD, com filtros e exportação.', bullets: ['Documento, data e status ABCD', 'Filtros rápidos e busca', 'Exportar CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  leitor: [
    { eyebrow: 'Módulo 01 • Auditoria & ABCD', titulo: 'Relatórios', descricao: 'Consulta ao histórico de documentos processados e enviados ao Sistema ABCD.', bullets: ['Busca e filtros por status', 'Detalhe do documento', 'Exportar CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
    { eyebrow: 'Módulo 02 • Somente leitura', titulo: 'Validação de IA', descricao: 'Consulta à descrição, autores, participantes e campos NOBRADE, sem editar nem aprovar.', bullets: ['Pré-visualização do documento', 'Descrição e metadados', 'Sem ações de aprovação'], botao: 'Consultar Validação', rota: '/validacao' },
    { eyebrow: 'Módulo 03 • Ajuda', titulo: 'Sobre o Hermes — FAQ', descricao: 'Perguntas frequentes sobre o fluxo, NOBRADE, ABCD e perfis de acesso.', bullets: ['Como funciona o fluxo', 'O que é NOBRADE', 'Perfis e permissões'], botao: 'Abrir FAQ', rota: '/sobre-faq' },
  ],
};

@Component({
  selector: 'app-menu', standalone: true, imports: [CommonModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="menu">
    <h1 class="page-title">Menu Principal</h1>
    <p class="page-sub">Acesso centralizado aos módulos do sistema Hermes. Escolha um módulo para começar. <span class="badge badge-info">{{ user?.perfilLabel }}</span></p>
    <div class="grid-3">
      <article class="card module-card" *ngFor="let m of modulos">
        <span class="eyebrow">{{ m.eyebrow }}</span><h2>{{ m.titulo }}</h2><p class="note">{{ m.descricao }}</p>
        <ul><li *ngFor="let b of m.bullets">{{ b }}</li></ul><div class="spacer"></div>
        <a class="btn-primary" style="text-align:center" [routerLink]="m.rota">{{ m.botao }} →</a>
      </article>
    </div>
    <section class="card" *ngIf="destaque" style="margin-top:20px" aria-label="Documento em destaque">
      <span class="eyebrow">Documento em destaque{{ destaque.status === 'Pendente' ? ' — pendente mais recente' : ' — mais recente' }}</span>
      <h2 style="margin:6px 0 8px">{{ destaque.titulo }}</h2>
      <p class="note" style="margin:0 0 10px">{{ destaque.descricao }}</p>
      <p style="margin:0 0 14px">
        <strong>Arquivo:</strong> {{ destaque.arquivo }} &nbsp;·&nbsp;
        <strong>Código:</strong> {{ destaque.codigo }} &nbsp;·&nbsp;
        <strong>Status:</strong> <span class="badge" [ngClass]="statusClasse(destaque.status)">{{ destaque.status }}</span><br>
        <strong>Autores:</strong> {{ destaque.autores.join(', ') }}
      </p>
      <a *ngIf="podeValidar" class="btn-primary" style="display:inline-block" routerLink="/validacao">Validar documento →</a>
      <a *ngIf="!podeValidar" class="btn-primary" style="display:inline-block" [routerLink]="['/relatorios', destaque.id]">Ver detalhe do documento →</a>
    </section>
    <p class="note" style="margin-top:20px">Dados de exemplo nesta entrega estática. A integração real com ABCD/OpenAI entra nas próximas etapas.</p>
  </app-shell>`,
})
export class MenuComponent {
  user = this.auth.current();
  modulos = this.user ? MODULOS[this.user.perfil] : [];
  /** Um único documento em destaque (sem fileira de KPI): o pendente mais
   * recente; se não houver pendente, o mais recente. Determinístico:
   * ordena por dataOperacao desc e desempata pelo menor id. */
  destaque: Documento | undefined = (() => {
    const ordenados = [...DOCUMENTOS].sort(
      (a, b) => b.dataOperacao.localeCompare(a.dataOperacao) || a.id - b.id,
    );
    return ordenados.find((d) => d.status === 'Pendente') ?? ordenados[0];
  })();
  /** Quem edita/valida vai para a Validação; o Leitor (somente leitura)
   * vai para o detalhe do documento em Relatórios. */
  podeValidar = !!this.user && this.user.perfil !== 'leitor';
  constructor(private auth: AuthService) {}
  statusClasse(status: Documento['status']): string {
    return { Enviado: 'badge-ok', Pendente: 'badge-warn', 'Falha — reenviar': 'badge-err', Pronto: 'badge-info' }[status];
  }
}
