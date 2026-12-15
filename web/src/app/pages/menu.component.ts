import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { AuthService } from '../auth/auth.service';
import { Perfil } from '../auth/mock-users';

interface Modulo { titulo: string; descricao: string; bullets: string[]; botao: string; rota: string; }

const MODULOS: Record<Perfil, Modulo[]> = {
  admin: [
    { titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração de resumo, autores e participantes.', bullets: ['1 arquivo por vez para a IA', 'Fila de validação com até 5 documentos', 'Lotes de até 10 para o acervo'], botao: 'Abrir Seleção', rota: '/selecao' },
    { titulo: 'Gestão de Usuários', descricao: 'Incluir, alterar e excluir usuários e atribuir permissões por perfil.', bullets: ['Administrador e Catalogador', 'Login individual e nominal', 'Busca e filtro por perfil'], botao: 'Abrir Gestão de Usuários', rota: '/usuarios' },
    { titulo: 'Relatórios', descricao: 'Acompanhe o que foi enviado ao acervo e exporte o histórico.', bullets: ['Documento, data e situação no acervo', 'Busca e filtros por período', 'Exportar em CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
  catalogador: [
    { titulo: 'Seleção de Arquivos', descricao: 'Entrada de arquivos JPEG e PDF para extração de resumo, autores e participantes.', bullets: ['1 arquivo por vez para a IA', 'Fila de validação com até 5 documentos', 'Lotes de até 10 para o acervo'], botao: 'Abrir Seleção', rota: '/selecao' },
    { titulo: 'Validação de IA', descricao: 'Revisão humana do resumo, autores, participantes e campos NOBRADE antes do envio ao acervo.', bullets: ['Fila com até 5 documentos, troque e revise', 'Autores, participantes e 5 palavras-chave', 'Condição de acesso marcada por você'], botao: 'Abrir Validação', rota: '/validacao' },
    { titulo: 'Relatórios', descricao: 'Acompanhe o que foi enviado ao acervo e exporte o histórico.', bullets: ['Documento, data e situação no acervo', 'Busca e filtros por período', 'Exportar em CSV ou PDF'], botao: 'Abrir Relatórios', rota: '/relatorios' },
  ],
};

@Component({
  selector: 'app-menu', standalone: true, imports: [CommonModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="menu">
    <h1 class="page-title">Início</h1>
    <p class="page-sub">Olá, {{ primeiroNome }}. Escolha um módulo para começar.</p>
    <div class="grid-3">
      <article class="card module-card" *ngFor="let m of modulos">
        <h2>{{ m.titulo }}</h2><p class="note">{{ m.descricao }}</p>
        <ul><li *ngFor="let b of m.bullets">{{ b }}</li></ul><div class="spacer"></div>
        <a class="btn-primary" style="text-align:center" [routerLink]="m.rota">{{ m.botao }} →</a>
      </article>
    </div>
  </app-shell>`,
})
export class MenuComponent {
  user = this.auth.current();
  modulos = this.user ? MODULOS[this.user.perfil] : [];
  constructor(private auth: AuthService) {}
  get primeiroNome(): string { return (this.user?.nome || '').split(' ')[0]; }
}
