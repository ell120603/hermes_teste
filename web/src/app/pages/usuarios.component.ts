import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShellComponent } from '../shared/shell.component';
import { ActivatedRoute, Router } from '@angular/router';
import { VoltarComponent } from '../shared/voltar.component';
import { USUARIOS_INICIAIS, UsuarioMock } from '../data/mock-data';
import { AuthService } from '../auth/auth.service';

const KEY = 'hermes-usuarios-mock-v2';

@Component({
  selector: 'app-usuarios', standalone: true, imports: [CommonModule, FormsModule, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="usuarios">
    <app-voltar *ngIf="editando" fallback="/usuarios"></app-voltar>
    <h1 class="page-title">Gestão de Usuários</h1>
    <p class="page-sub">Inclusão, alteração e exclusão de usuários com controle de permissões. <span *ngIf="gestor" class="badge badge-info">Gestor: gerencia Catalogadores e Leitores</span></p>
    <div *ngIf="msg" class="success-box">{{ msg }}</div>
    <div class="toolbar">
      <div class="field" style="flex:2"><label for="busca">Buscar usuário</label><input id="busca" [(ngModel)]="busca" placeholder="Buscar por nome ou e-mail…"></div>
      <button class="btn-primary" type="button" (click)="irNovo()">+ Novo Usuário</button>
      <div class="field"><label for="perfil">Perfil</label><select id="perfil" [(ngModel)]="perfilFiltro">
        <option value="">Perfil: Todos</option><option>Admin</option><option>Gestor do Acervo</option><option>Catalogador</option><option>Leitor / Analista</option><option>Editor</option>
      </select></div>
    </div>
    <div *ngIf="filtrados.length===0" class="card empty-state"><strong>Nenhum usuário cadastrado</strong><p>Cadastre o primeiro usuário para liberar o acesso ao sistema, ou ajuste a busca.</p><button class="btn-primary" type="button" (click)="irNovo()">+ Novo Usuário</button></div>
    <div class="table-wrap" *ngIf="filtrados.length">
      <table><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Status</th><th>Ações</th></tr></thead>
      <tbody><tr *ngFor="let u of filtrados">
        <td><strong>{{ u.nome }}</strong></td><td>{{ u.email }}</td>
        <td><span class="badge badge-info">{{ u.perfil }}</span></td>
        <td><span class="badge" [class.badge-ok]="u.ativo" [class.badge-err]="!u.ativo">{{ u.ativo ? 'Ativo' : 'Inativo' }}</span></td>
        <td><span class="actions">
          <button class="btn-secondary" type="button" [disabled]="!podeGerenciar(u)" (click)="irEditar(u)">Editar</button>
          <button class="btn-danger-outline" type="button" [disabled]="!podeExcluir(u)" [title]="ehVoce(u) ? 'Você não pode excluir o próprio usuário' : ''" (click)="confirmarExcluir=u">Excluir</button>
        </span></td>
      </tr></tbody></table>
    </div>

    <div *ngIf="editando" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal">
        <h2>{{ editando.id ? 'Editar usuário' : 'Novo usuário' }}</h2>
        <div *ngIf="erroForm" class="error-box">{{ erroForm }}</div>
        <label for="nome">Nome</label><input id="nome" [(ngModel)]="editando.nome" placeholder="Nome completo">
        <label for="email">E-mail</label><input id="email" type="email" [(ngModel)]="editando.email" placeholder="nome@hermes.local">
        <label for="perfilForm">Perfil</label>
        <select id="perfilForm" [(ngModel)]="editando.perfil">
          <option *ngIf="!gestor">Admin</option><option *ngIf="!gestor">Gestor do Acervo</option>
          <option>Catalogador</option><option>Leitor / Analista</option><option>Editor</option>
        </select>
        <label for="ativo">Status</label>
        <select id="ativo" [(ngModel)]="editando.ativo"><option [ngValue]="true">Ativo</option><option [ngValue]="false">Inativo</option></select>
        <div class="actions" style="justify-content:flex-end;margin-top:22px">
          <button class="btn-secondary" type="button" (click)="fecharFormulario()">Cancelar</button>
          <button class="btn-primary" type="button" (click)="salvar()">Salvar</button>
        </div>
      </div>
    </div>

    <div *ngIf="confirmarExcluir" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal">
        <h2>Excluir usuário?</h2>
        <p>Tem certeza? Esta ação não pode ser desfeita. <strong>{{ confirmarExcluir.nome }}</strong> perderá o acesso ao sistema.</p>
        <div class="actions" style="justify-content:flex-end">
          <button class="btn-secondary" type="button" (click)="confirmarExcluir=null">Cancelar</button>
          <button class="btn-danger" type="button" (click)="excluir()">Excluir</button>
        </div>
      </div>
    </div>
  </app-shell>`,
})
export class UsuariosComponent {
  user = this.auth.current();
  gestor = this.user?.perfil === 'gestor';
  busca = ''; perfilFiltro = ''; msg = ''; erroForm = '';
  usuarios: UsuarioMock[] = this.carregar();
  editando: UsuarioMock | null = null;
  confirmarExcluir: UsuarioMock | null = null;
  constructor(private auth: AuthService, private route: ActivatedRoute, private router: Router) {
    const url = this.router.url.split('?')[0];
    if (url.endsWith('/usuarios/novo')) this.abrirNovo();
    const m = url.match(/\/usuarios\/(\d+)\/editar$/);
    if (m) {
      const alvo = this.usuarios.find((u) => u.id === Number(m[1]));
      if (alvo && this.podeGerenciar(alvo)) this.abrirEditar(alvo);
      else this.msg = 'Usuário não encontrado ou sem permissão para editar.';
    }
  }
  irNovo(): void { void this.router.navigate(['/usuarios', 'novo']); }
  irEditar(u: UsuarioMock): void { void this.router.navigate(['/usuarios', u.id, 'editar']); }
  fecharFormulario(): void { this.editando = null; void this.router.navigate(['/usuarios']); }
  get filtrados(): UsuarioMock[] {
    const q = this.busca.trim().toLowerCase();
    return this.usuarios.filter((u) => (!this.perfilFiltro || u.perfil === this.perfilFiltro) && (!q || `${u.nome} ${u.email}`.toLowerCase().includes(q)));
  }
  ehVoce(u: UsuarioMock): boolean { return !!this.user && u.email.toLowerCase() === this.user.email.toLowerCase(); }
  podeExcluir(u: UsuarioMock): boolean { return this.podeGerenciar(u) && !this.ehVoce(u); }
  podeGerenciar(u: UsuarioMock): boolean {
    if (!this.gestor) return true;
    return ['Catalogador', 'Leitor / Analista', 'Editor'].includes(u.perfil);
  }
  abrirNovo(): void { this.erroForm = ''; this.editando = { id: 0, nome: '', email: '', perfil: 'Catalogador', ativo: true }; }
  abrirEditar(u: UsuarioMock): void { this.erroForm = ''; this.editando = { ...u }; }
  salvar(): void {
    if (!this.editando) return;
    if (!this.editando.nome.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.editando.email)) { this.erroForm = 'Informe nome e um e-mail válido.'; return; }
    if (this.usuarios.some((u) => u.id !== this.editando!.id && u.email.toLowerCase() === this.editando!.email.toLowerCase())) { this.erroForm = 'Já existe um usuário com esse e-mail.'; return; }
    if (this.editando.id) this.usuarios = this.usuarios.map((u) => u.id === this.editando!.id ? this.editando! : u);
    else this.usuarios = [...this.usuarios, { ...this.editando, id: Math.max(0, ...this.usuarios.map((u) => u.id)) + 1 }];
    this.persistir(); this.msg = 'Usuário salvo (mock, guardado neste navegador).'; this.editando = null; void this.router.navigate(['/usuarios']);
  }
  excluir(): void {
    if (!this.confirmarExcluir) return;
    if (this.ehVoce(this.confirmarExcluir)) { this.msg = 'Você não pode excluir o próprio usuário.'; this.confirmarExcluir = null; return; }
    this.usuarios = this.usuarios.filter((u) => u.id !== this.confirmarExcluir!.id);
    this.persistir(); this.msg = 'Usuário excluído (mock).'; this.confirmarExcluir = null;
  }
  private carregar(): UsuarioMock[] {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as UsuarioMock[]; } catch { /* usa seed */ }
    return [...USUARIOS_INICIAIS];
  }
  private persistir(): void { localStorage.setItem(KEY, JSON.stringify(this.usuarios)); }
}
