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
    <p class="page-sub">{{ gestor ? 'Você gerencia Catalogadores e Leitores. Admin e Gestores ficam fora do seu alcance.' : 'Quem pode acessar o Hermes e com qual perfil.' }}</p>
    <div class="summary-strip" aria-label="Resumo de usuários">
      <span class="summary-item"><strong>{{ visiveis.length }}</strong>usuários</span>
      <span class="summary-item"><strong>{{ contarAtivos(true) }}</strong>ativos</span>
      <span class="summary-item"><strong>{{ contarAtivos(false) }}</strong>inativos</span>
      <span class="summary-item"><strong>{{ contarPerfil('Catalogador') }}</strong>catalogadores</span>
      <span class="summary-item"><strong>{{ contarPerfil('Leitor / Analista') }}</strong>leitores</span>
    </div>
    <div *ngIf="msg" class="success-box" role="status">{{ msg }}</div>
    <div class="toolbar">
      <div class="field" style="flex:2"><label for="busca">Buscar</label><input id="busca" [(ngModel)]="busca" (ngModelChange)="pagina=1" placeholder="Nome ou e-mail…"></div>
      <div class="field"><label for="perfil">Perfil</label><select id="perfil" [(ngModel)]="perfilFiltro" (ngModelChange)="pagina=1">
        <option value="">Todos os perfis</option><option *ngIf="!gestor">Admin</option><option *ngIf="!gestor">Gestor do Acervo</option><option>Catalogador</option><option>Leitor / Analista</option>
      </select></div>
      <div class="field"><label for="situacao">Situação</label><select id="situacao" [(ngModel)]="situacaoFiltro" (ngModelChange)="pagina=1">
        <option value="">Ativos e inativos</option><option value="ativo">Somente ativos</option><option value="inativo">Somente inativos</option>
      </select></div>
      <button class="btn-primary" type="button" (click)="irNovo()">+ Novo usuário</button>
    </div>
    <div *ngIf="filtrados.length===0" class="card empty-state"><strong>Nenhum usuário encontrado</strong><p>Ajuste a busca ou os filtros, ou cadastre um novo usuário.</p><span class="actions" style="justify-content:center"><button class="btn-secondary" type="button" (click)="limparFiltros()">Limpar filtros</button><button class="btn-primary" type="button" (click)="irNovo()">+ Novo usuário</button></span></div>
    <div class="table-wrap" *ngIf="filtrados.length">
      <table class="table-dense"><thead><tr><th>Usuário</th><th>Perfil</th><th>Situação</th><th>Ações</th></tr></thead>
      <tbody><tr *ngFor="let u of paginaAtual">
        <td><span class="user-cell"><span class="avatar" aria-hidden="true">{{ iniciais(u.nome) }}</span><span><strong>{{ u.nome }}</strong> <span *ngIf="ehVoce(u)" class="badge badge-info">Você</span><small>{{ u.email }}</small></span></span></td>
        <td><span class="badge badge-info">{{ u.perfil }}</span></td>
        <td><span class="badge" [class.badge-ok]="u.ativo" [class.badge-err]="!u.ativo">{{ u.ativo ? 'Ativo' : 'Inativo' }}</span></td>
        <td><span class="actions">
          <button class="btn-secondary" type="button" [disabled]="!podeGerenciar(u)" (click)="irEditar(u)">Editar</button>
          <button class="btn-secondary" type="button" [disabled]="!podeGerenciar(u) || ehVoce(u)" [title]="ehVoce(u) ? 'Você não pode desativar o próprio usuário' : ''" (click)="alternarAtivo(u)">{{ u.ativo ? 'Desativar' : 'Ativar' }}</button>
          <button class="btn-danger-outline" type="button" [disabled]="!podeExcluir(u)" [title]="ehVoce(u) ? 'Você não pode excluir o próprio usuário' : ''" (click)="confirmarExcluir=u">Excluir</button>
        </span></td>
      </tr></tbody></table>
    </div>
    <div class="pager" *ngIf="filtrados.length">
      <button class="btn-secondary" type="button" [disabled]="pagina<=1" (click)="pagina=pagina-1">Anterior</button>
      <span>Página {{ pagina }} de {{ totalPaginas }} · {{ filtrados.length }} {{ filtrados.length === 1 ? 'usuário' : 'usuários' }}</span>
      <button class="btn-secondary" type="button" [disabled]="pagina>=totalPaginas" (click)="pagina=pagina+1">Próxima</button>
    </div>

    <div *ngIf="editando" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="usuario-form-titulo">
      <div class="modal">
        <h2 id="usuario-form-titulo">{{ editando.id ? 'Editar usuário' : 'Novo usuário' }}</h2>
        <p class="note">{{ editando.id ? 'Altere nome, e-mail, perfil ou situação.' : 'A pessoa recebe acesso com o perfil escolhido.' }}</p>
        <div *ngIf="erroForm" class="error-box" role="alert">{{ erroForm }}</div>
        <label for="nome">Nome completo</label><input id="nome" [(ngModel)]="editando.nome" placeholder="Ex.: Maria Silva">
        <label for="email">E-mail de acesso</label><input id="email" type="email" [(ngModel)]="editando.email" placeholder="nome@hermes.local">
        <label for="perfilForm">Perfil de acesso</label>
        <select id="perfilForm" [(ngModel)]="editando.perfil">
          <option *ngIf="!gestor">Admin</option><option *ngIf="!gestor">Gestor do Acervo</option>
          <option>Catalogador</option><option>Leitor / Analista</option>
        </select>
        <p class="note">{{ descricaoPerfil(editando.perfil) }}</p>
        <label for="ativo">Situação</label>
        <select id="ativo" [(ngModel)]="editando.ativo"><option [ngValue]="true">Ativo — pode entrar</option><option [ngValue]="false">Inativo — acesso bloqueado</option></select>
        <div class="actions" style="justify-content:flex-end;margin-top:22px">
          <button class="btn-secondary" type="button" (click)="fecharFormulario()">Cancelar</button>
          <button class="btn-primary" type="button" (click)="salvar()">{{ editando.id ? 'Salvar alterações' : 'Criar usuário' }}</button>
        </div>
      </div>
    </div>

    <div *ngIf="confirmarExcluir" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="excluir-titulo">
      <div class="modal">
        <h2 id="excluir-titulo">Excluir usuário?</h2>
        <p><strong>{{ confirmarExcluir.nome }}</strong> ({{ confirmarExcluir.email }}) perderá o acesso ao Hermes. Esta ação não pode ser desfeita.</p>
        <div class="actions" style="justify-content:flex-end">
          <button class="btn-secondary" type="button" (click)="confirmarExcluir=null">Cancelar</button>
          <button class="btn-danger" type="button" (click)="excluir()">Excluir usuário</button>
        </div>
      </div>
    </div>
  </app-shell>`,
})
export class UsuariosComponent {
  user = this.auth.current();
  gestor = this.user?.perfil === 'gestor';
  busca = ''; perfilFiltro = ''; situacaoFiltro = ''; pagina = 1; msg = ''; erroForm = '';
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
  /** Gestor só enxerga os perfis que gerencia; Admin vê todos. */
  get visiveis(): UsuarioMock[] { return this.usuarios.filter((u) => this.podeGerenciar(u) || this.ehVoce(u)); }
  get filtrados(): UsuarioMock[] {
    const q = this.busca.trim().toLowerCase();
    return this.visiveis.filter((u) =>
      (!this.perfilFiltro || u.perfil === this.perfilFiltro) &&
      (!this.situacaoFiltro || (this.situacaoFiltro === 'ativo') === u.ativo) &&
      (!q || `${u.nome} ${u.email}`.toLowerCase().includes(q)));
  }
  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtrados.length / 6)); }
  get paginaAtual(): UsuarioMock[] { return this.filtrados.slice((this.pagina - 1) * 6, this.pagina * 6); }
  contarAtivos(ativo: boolean): number { return this.visiveis.filter((u) => u.ativo === ativo).length; }
  contarPerfil(perfil: UsuarioMock['perfil']): number { return this.visiveis.filter((u) => u.perfil === perfil).length; }
  iniciais(nome: string): string { return nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
  limparFiltros(): void { this.busca = ''; this.perfilFiltro = ''; this.situacaoFiltro = ''; this.pagina = 1; }
  descricaoPerfil(perfil: UsuarioMock['perfil']): string {
    return {
      Admin: 'Acesso total: usuários, configurações, IA, ABCD e auditoria.',
      'Gestor do Acervo': 'Valida, envia ao ABCD e gerencia Catalogadores e Leitores.',
      Catalogador: 'Seleciona arquivos, valida a extração da IA e transfere ao ABCD.',
      'Leitor / Analista': 'Consulta relatórios e documentos, sem editar nem aprovar.',
    }[perfil];
  }
  alternarAtivo(u: UsuarioMock): void {
    if (this.ehVoce(u) || !this.podeGerenciar(u)) return;
    this.usuarios = this.usuarios.map((x) => x.id === u.id ? { ...x, ativo: !x.ativo } : x);
    this.persistir();
    this.msg = u.ativo ? `${u.nome} foi desativado e não consegue mais entrar.` : `${u.nome} foi ativado e já pode entrar.`;
  }
  ehVoce(u: UsuarioMock): boolean { return !!this.user && u.email.toLowerCase() === this.user.email.toLowerCase(); }
  podeExcluir(u: UsuarioMock): boolean { return this.podeGerenciar(u) && !this.ehVoce(u); }
  podeGerenciar(u: UsuarioMock): boolean {
    if (!this.gestor) return true;
    return ['Catalogador', 'Leitor / Analista'].includes(u.perfil);
  }
  abrirNovo(): void { this.erroForm = ''; this.editando = { id: 0, nome: '', email: '', perfil: 'Catalogador', ativo: true }; }
  abrirEditar(u: UsuarioMock): void { this.erroForm = ''; this.editando = { ...u }; }
  salvar(): void {
    if (!this.editando) return;
    if (!this.editando.nome.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.editando.email)) { this.erroForm = 'Informe o nome completo e um e-mail válido.'; return; }
    if (this.usuarios.some((u) => u.id !== this.editando!.id && u.email.toLowerCase() === this.editando!.email.toLowerCase())) { this.erroForm = 'Já existe um usuário com esse e-mail.'; return; }
    if (this.editando.id) this.usuarios = this.usuarios.map((u) => u.id === this.editando!.id ? this.editando! : u);
    else this.usuarios = [...this.usuarios, { ...this.editando, id: Math.max(0, ...this.usuarios.map((u) => u.id)) + 1 }];
    this.persistir(); this.msg = 'Usuário salvo. As alterações ficam guardadas neste navegador (demonstração).'; this.editando = null; void this.router.navigate(['/usuarios']);
  }
  excluir(): void {
    if (!this.confirmarExcluir) return;
    if (this.ehVoce(this.confirmarExcluir)) { this.msg = 'Você não pode excluir o próprio usuário.'; this.confirmarExcluir = null; return; }
    this.usuarios = this.usuarios.filter((u) => u.id !== this.confirmarExcluir!.id);
    this.persistir(); this.msg = 'Usuário excluído.'; this.confirmarExcluir = null;
  }
  private carregar(): UsuarioMock[] {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as UsuarioMock[]; } catch { /* usa seed */ }
    return [...USUARIOS_INICIAIS];
  }
  private persistir(): void { localStorage.setItem(KEY, JSON.stringify(this.usuarios)); }
}
