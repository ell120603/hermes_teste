import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { VoltarComponent } from '../shared/voltar.component';
import { AuthService } from '../auth/auth.service';
import { ApiService } from '../api.service';
import { AUDITORIA, HISTORICO, HistoricoItem } from '../data/mock-data';
import { Perfil } from '../auth/mock-users';

interface Secao { slug: string; titulo: string; descricao: string; }

const SECOES: Record<Perfil, Secao[]> = {
  admin: [
    { slug: 'minha-conta', titulo: 'Minha conta', descricao: 'Nome, e-mail e senha' },
    { slug: 'seguranca', titulo: 'Segurança', descricao: 'Senha, sessões' },
    { slug: 'sobre', titulo: 'Sobre o Hermes', descricao: 'Versão e informações do sistema' },
    { slug: 'permissoes', titulo: 'Usuários e permissões', descricao: 'Quem pode fazer o quê' },
    { slug: 'ia', titulo: 'Inteligência Artificial (API Key da OpenAI, modelos e consumo)', descricao: 'Chave, modelo e uso' },
    { slug: 'integracoes-abcd', titulo: 'Integrações (ABCD)', descricao: 'Conexão com o ABCD' },
    { slug: 'sistema', titulo: 'Sistema (configurações globais e processamento)', descricao: 'Regras gerais do sistema' },
    { slug: 'auditoria', titulo: 'Auditoria', descricao: 'Registro de ações no sistema' },
  ],
  gestor: [
    { slug: 'minha-conta', titulo: 'Minha conta', descricao: 'Nome, e-mail e senha' },
    { slug: 'seguranca', titulo: 'Segurança', descricao: 'Senha, sessões e acesso' },
    { slug: 'sobre', titulo: 'Sobre o Hermes', descricao: 'Versão e informações do sistema' },
    { slug: 'gestao-usuarios', titulo: 'Gestão de usuários (Catalogadores e Leitores)', descricao: 'Acesso de catalogadores e leitores' },
  ],
  catalogador: [
    { slug: 'minha-conta', titulo: 'Minha conta', descricao: 'Nome, e-mail e senha' },
    { slug: 'seguranca', titulo: 'Segurança', descricao: 'Senha, sessões e acesso' },
    { slug: 'sobre', titulo: 'Sobre o Hermes', descricao: 'Versão e informações do sistema' },
    { slug: 'historico', titulo: 'Histórico de atividades (documentos enviados, editados e aprovados)', descricao: 'Seus envios e aprovações' },
  ],
  leitor: [
    { slug: 'minha-conta', titulo: 'Minha conta', descricao: 'Nome, e-mail e senha' },
    { slug: 'seguranca', titulo: 'Segurança', descricao: 'Senha, sessões e acesso' },
    { slug: 'sobre', titulo: 'Sobre o Hermes', descricao: 'Versão e informações do sistema' },
    { slug: 'historico', titulo: 'Histórico de atividades', descricao: 'Suas consultas e exportações' },
  ],
};

@Component({
  selector: 'app-configuracoes', standalone: true, imports: [CommonModule, FormsModule, RouterLink, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="configuracoes">
    <app-voltar *ngIf="secao" fallback="/configuracoes"></app-voltar>
    <h1 class="page-title">Configurações{{ secaoAtual ? ' — ' + secaoAtual.titulo : '' }}</h1>
    <p class="page-sub">{{ user?.cargo }}</p>
    <div *ngIf="msg" class="success-box">{{ msg }}</div>
    <div *ngIf="erro" class="error-box">{{ erro }}</div>

    <ng-container *ngIf="!secao">
      <section class="card" style="margin-bottom:18px">
        <div style="display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap;align-items:center">
          <span><strong>Aparência</strong><br><span class="note">Escolha o tema do Hermes.</span></span>
          <span class="theme-options">
            <button type="button" class="theme-option" [class.selected]="tema==='claro'" (click)="definirTema('claro')">Claro (padrão) <span class="dot"></span></button>
            <button type="button" class="theme-option" [class.selected]="tema==='escuro'" (click)="definirTema('escuro')">Escuro <span class="dot"></span></button>
          </span>
        </div>
      </section>
      <div class="settings-list">
        <a class="settings-item" *ngFor="let s of secoes" [routerLink]="['/configuracoes', s.slug]">
          <strong>{{ s.titulo }}</strong><span><small>{{ s.descricao }}</small> &nbsp;›</span>
        </a>
      </div>
    </ng-container>

    <!-- Guard de seção: só renderiza se a seção estiver na lista do perfil.
         Acesso direto a seção de outro perfil (auditoria, permissões, IA,
         integrações, sistema, gestão de usuários) cai no aviso abaixo. -->
    <ng-container *ngIf="secao && secaoAtual">
      <section class="card" *ngIf="secao==='minha-conta'">
        <label for="nome">Nome</label><input id="nome" [(ngModel)]="form.nome">
        <label for="email">E-mail</label><input id="email" type="email" [(ngModel)]="form.email">
        <label for="perfil">Perfil</label><input id="perfil" [value]="user?.perfilLabel" disabled>
        <div class="actions" style="margin-top:20px"><button class="btn-primary" type="button" (click)="salvar('Minha conta')">Salvar</button><button class="btn-secondary" type="button" (click)="voltar()">Voltar</button></div>
      </section>

      <section class="card" *ngIf="secao==='seguranca'">
        <label for="senhaAtual">Senha atual</label><input id="senhaAtual" type="password" [(ngModel)]="form.senhaAtual" placeholder="••••••••">
        <label for="novaSenha">Nova senha</label><input id="novaSenha" [type]="mostrarSenha ? 'text' : 'password'" [(ngModel)]="form.novaSenha" placeholder="Mínimo de 8 caracteres">
        <label for="confirmarSenha">Confirmar nova senha</label>
        <div style="display:flex;gap:8px"><input id="confirmarSenha" [type]="mostrarSenha ? 'text' : 'password'" [(ngModel)]="form.confirmarSenha"><button class="btn-secondary" type="button" (click)="mostrarSenha=!mostrarSenha">{{ mostrarSenha ? 'Ocultar' : 'Mostrar' }}</button></div>
        <h2>Sessões</h2><p class="note">Sessão atual neste navegador (mock). Em produção, as sessões vêm da API.</p>
        <div class="actions"><button class="btn-primary" type="button" (click)="salvarSenha()">Alterar senha</button><button class="btn-danger-outline" type="button" (click)="msg='Outras sessões encerradas (simulado).'">Encerrar outras sessões</button></div>
      </section>

      <section class="card" *ngIf="secao==='sobre'">
        <img src="assets/logo-hermes.svg" alt="Logo oficial do Hermes" style="width:54px;height:89px;object-fit:contain">
        <h2>Hermes — Gestão Documental</h2>
        <dl class="kv">
          <dt>Versão do front</dt><dd>2.0.0 (estático, Angular 18)</dd>
          <dt>Fluxo</dt><dd>Seleção → Validação → Transferência ABCD em lotes de 10</dd>
          <dt>Padrão de descrição</dt><dd>NOBRADE, com integração futura ao ABCD</dd>
          <dt>Status da API</dt><dd>{{ statusApi }}</dd>
        </dl>
        <div class="actions" style="margin-top:18px">
          <button class="btn-primary" type="button" (click)="checarApi()">Checar /health da API</button>
          <a class="btn-secondary" routerLink="/sobre-faq">Abrir FAQ</a>
        </div>
      </section>

      <section class="card" *ngIf="secao==='permissoes'">
        <p class="note">Matriz de permissões por perfil. Alterações ficam guardadas neste navegador (mock).</p>
        <div class="table-wrap"><table><thead><tr><th>Área</th><th>Admin</th><th>Gestor</th><th>Catalogador</th><th>Leitor</th></tr></thead>
        <tbody><tr *ngFor="let linha of matriz"><td>{{ linha.area }}</td><td *ngFor="let perfil of perfis"><input type="checkbox" style="width:auto" [(ngModel)]="linha[perfil]" [attr.aria-label]="linha.area + ' ' + perfil"></td></tr></tbody></table></div>
        <div class="actions" style="margin-top:18px"><button class="btn-primary" type="button" (click)="salvarMatriz()">Salvar permissões</button><a class="btn-secondary" routerLink="/usuarios">Abrir Gestão de Usuários</a></div>
      </section>

      <section class="card" *ngIf="secao==='gestao-usuarios'">
        <p>Como Gestor do Acervo, você gerencia Catalogadores e Leitores. Admin e outros Gestores ficam fora do seu alcance.</p>
        <div class="actions"><a class="btn-primary" routerLink="/usuarios">Abrir Gestão de Usuários</a><button class="btn-secondary" type="button" (click)="voltar()">Voltar</button></div>
      </section>

      <section class="card" *ngIf="secao==='ia'">
        <label for="apiKey">API Key da OpenAI</label>
        <div style="display:flex;gap:8px"><input id="apiKey" [type]="mostrarKey ? 'text' : 'password'" [(ngModel)]="form.apiKey" placeholder="sk-…"><button class="btn-secondary" type="button" (click)="mostrarKey=!mostrarKey">{{ mostrarKey ? 'Ocultar' : 'Mostrar' }}</button></div>
        <p class="note">A chave fica só neste navegador nesta entrega mock. Em produção, ela deve ficar no backend, nunca no front.</p>
        <label for="modelo">Modelo</label>
        <select id="modelo" [(ngModel)]="form.modelo"><option>gpt-4o-mini</option><option>gpt-4o</option><option>Modelo local / OCR primeiro</option></select>
        <label for="limite">Limite mensal de consumo (US$)</label><input id="limite" type="number" [(ngModel)]="form.limiteIa">
        <p><strong>Consumo no mês (exemplo):</strong> US$ 12,40 de US$ {{ form.limiteIa || 0 }}</p>
        <div class="progress"><div style="width:25%"></div></div>
        <div class="actions" style="margin-top:18px"><button class="btn-primary" type="button" (click)="salvar('Inteligência Artificial')">Salvar</button><button class="btn-secondary" type="button" (click)="msg='Conexão com a OpenAI simulada: chave aceita (mock).'">Testar conexão</button></div>
      </section>

      <section class="card" *ngIf="secao==='integracoes-abcd'">
        <label for="abcdUrl">URL do ABCD</label><input id="abcdUrl" [(ngModel)]="form.abcdUrl" placeholder="https://abcd.exemplo.org">
        <label for="abcdBase">Base de dados</label><input id="abcdBase" [(ngModel)]="form.abcdBase" placeholder="isadg">
        <label for="abcdUsuario">Usuário / chave de API</label><input id="abcdUsuario" [(ngModel)]="form.abcdUsuario" placeholder="Usuário ou X-API-Key">
        <label for="codigoPadrao">Padrão do código de referência</label><input id="codigoPadrao" [(ngModel)]="form.codigoPadrao">
        <p class="note">A API pública do ABCD é de leitura; a escrita futura deve passar por um plugin/ponte no servidor. Aqui é só configuração mock.</p>
        <div class="actions"><button class="btn-primary" type="button" (click)="salvar('Integrações ABCD')">Salvar</button><button class="btn-secondary" type="button" (click)="msg='Conexão com o ABCD simulada: base respondeu (mock).'">Testar conexão</button></div>
      </section>

      <section class="card" *ngIf="secao==='sistema'">
        <label for="lote">Tamanho máximo do lote</label><input id="lote" type="number" [(ngModel)]="form.lote">
        <label for="tamanhoArquivo">Tamanho máximo por arquivo (MB)</label><input id="tamanhoArquivo" type="number" [(ngModel)]="form.tamanhoArquivo">
        <label for="formatos">Formatos aceitos</label><input id="formatos" [(ngModel)]="form.formatos">
        <label for="ocr">OCR local antes da IA</label>
        <select id="ocr" [(ngModel)]="form.ocr"><option value="sim">Sim — Tesseract/OCRmyPDF primeiro</option><option value="nao">Não — enviar direto para a IA</option></select>
        <label for="confianca">Confiança mínima do OCR (%)</label><input id="confianca" type="number" [(ngModel)]="form.confianca">
        <div class="actions" style="margin-top:18px"><button class="btn-primary" type="button" (click)="salvar('Sistema')">Salvar configurações</button></div>
      </section>

      <section class="card" *ngIf="secao==='auditoria'">
        <div class="toolbar"><div class="field"><label for="buscaAuditoria">Buscar na auditoria</label><input id="buscaAuditoria" [(ngModel)]="buscaAuditoria" placeholder="Usuário, ação ou detalhe…"></div></div>
        <div *ngIf="auditoriaFiltrada.length===0" class="empty-state"><strong>Nenhum registro encontrado</strong><p>Ajuste a busca.</p></div>
        <div class="table-wrap" *ngIf="auditoriaFiltrada.length"><table><thead><tr><th>Quando</th><th>Usuário</th><th>Ação</th><th>Detalhe</th></tr></thead>
        <tbody><tr *ngFor="let a of auditoriaFiltrada"><td>{{ a.quando }}</td><td>{{ a.usuario }}</td><td>{{ a.acao }}</td><td>{{ a.detalhe }}</td></tr></tbody></table></div>
      </section>

      <section class="card" *ngIf="secao==='historico'">
        <p class="note">Somente as suas atividades — nada de outros usuários aparece aqui.</p>
        <div *ngIf="historico.length===0" class="empty-state"><strong>Nenhuma atividade sua ainda</strong><p>Suas ações aparecem aqui conforme você usa o Hermes.</p></div>
        <div class="table-wrap" *ngIf="historico.length"><table><thead><tr><th>Quando</th><th>Ação</th><th>Documento</th><th>Status</th></tr></thead>
        <tbody><tr *ngFor="let h of historico"><td>{{ h.quando }}</td><td>{{ h.acao }}</td><td>{{ h.documento }}</td><td><span class="badge badge-info">{{ h.status }}</span></td></tr></tbody></table></div>
        <div class="actions" style="margin-top:18px"><a class="btn-primary" routerLink="/relatorios">Ver Relatórios</a></div>
      </section>
    </ng-container>

    <section class="card empty-state" *ngIf="secao && !secaoAtual">
      <strong>Configuração não encontrada para o seu perfil</strong><p>Volte e escolha uma opção da lista.</p>
      <button class="btn-primary" type="button" (click)="voltar()">Voltar para Configurações</button>
    </section>
  </app-shell>`,
})
export class ConfiguracoesComponent {
  user = this.auth.current();
  secoes = this.user ? SECOES[this.user.perfil] : [];
  secao = this.route.snapshot.paramMap.get('secao') || '';
  tema = this.auth.theme();
  msg = ''; erro = ''; mostrarSenha = false; mostrarKey = false; statusApi = 'não checado ainda';
  buscaAuditoria = '';
  /** Auditoria geral (todos) só para Admin; para os demais, mesmo que a
   * seção nem renderize, os dados já vêm filtrados para o próprio usuário. */
  auditoria = this.user?.perfil === 'admin'
    ? [...this.auth.auditoriaLocal(), ...AUDITORIA]
    : [...this.auth.auditoriaLocal(), ...AUDITORIA].filter((a) => this.ehDoUsuario(a.usuario));
  /** Histórico próprio: rejeições locais do usuário + auditoria local dele
   * + itens mock dele. Registro sem dono (legado) não é exibido. */
  historico: HistoricoItem[] = this.montarHistoricoProprio();
  perfis = ['admin','gestor','catalogador','leitor'] as const;
  matriz: any[] = this.carregarMatriz();
  form: any = this.carregarForm();
  constructor(private auth: AuthService, private api: ApiService, private route: ActivatedRoute, private router: Router) {}
  get secaoAtual(): Secao | undefined { return this.secoes.find((s) => s.slug === this.secao); }
  get auditoriaFiltrada() {
    const q = this.buscaAuditoria.trim().toLowerCase();
    return this.auditoria.filter((a) => !q || `${a.usuario} ${a.acao} ${a.detalhe}`.toLowerCase().includes(q));
  }
  definirTema(tema: 'claro' | 'escuro'): void { this.tema = tema; this.auth.setTheme(tema); this.msg = `Tema ${tema} aplicado e guardado neste navegador.`; }
  voltar(): void { void this.router.navigate(['/configuracoes']); }
  salvar(nome: string): void {
    localStorage.setItem('hermes-config-mock-v2', JSON.stringify(this.form));
    this.erro = ''; this.msg = `${nome}: configurações salvas (mock, neste navegador).`;
  }
  salvarSenha(): void {
    this.erro = '';
    if (!this.form.novaSenha || this.form.novaSenha.length < 8) { this.erro = 'A nova senha precisa ter pelo menos 8 caracteres.'; return; }
    if (this.form.novaSenha !== this.form.confirmarSenha) { this.erro = 'A confirmação não bate com a nova senha.'; return; }
    this.msg = 'Senha alterada (simulado). Em produção, a troca é feita pela API.';
    this.form.senhaAtual = ''; this.form.novaSenha = ''; this.form.confirmarSenha = '';
  }
  salvarMatriz(): void { localStorage.setItem('hermes-permissoes-mock-v2', JSON.stringify(this.matriz)); this.msg = 'Permissões salvas (mock, neste navegador).'; }
  checarApi(): void {
    this.statusApi = 'checando…';
    this.api.health().subscribe({
      next: (r) => (this.statusApi = `${r.status}${r.service ? ' · ' + r.service : ''}`),
      error: () => (this.statusApi = 'indisponível nesta tela — suba a API com Docker e tente de novo'),
    });
  }
  private ehDoUsuario(usuario?: string): boolean {
    if (!usuario || !this.user) return false;
    const alvo = usuario.trim().toLowerCase();
    return alvo === this.user.email.toLowerCase() || alvo === this.user.nome.toLowerCase();
  }
  private rejeicoesLocais(): HistoricoItem[] {
    try {
      const lista = JSON.parse(localStorage.getItem('hermes-rejeicoes') || '[]') as HistoricoItem[];
      return lista.filter((r) => this.ehDoUsuario(r.usuario));
    } catch { return []; }
  }
  private montarHistoricoProprio(): HistoricoItem[] {
    const rejeicoes = this.rejeicoesLocais();
    const codigosRejeitados = rejeicoes.map((r) => r.documento.split(' — ')[0]);
    const daAuditoria: HistoricoItem[] = this.auth.auditoriaLocal()
      .filter((a) => this.ehDoUsuario(a.usuario))
      // A rejeição já entra pela lista de rejeições (com o motivo); não duplicar.
      .filter((a) => !(a.acao === 'Validação' && /rejeitado/i.test(a.detalhe) && codigosRejeitados.some((c) => a.detalhe.includes(c))))
      .map((a) => ({ quando: a.quando, acao: a.acao, documento: a.detalhe, status: 'Registrado', usuario: a.usuario }));
    return [...rejeicoes, ...daAuditoria, ...HISTORICO.filter((h) => this.ehDoUsuario(h.usuario))];
  }
  private carregarForm(): any {
    const base = { nome: this.user?.nome || '', email: this.user?.email || '', senhaAtual: '', novaSenha: '', confirmarSenha: '', apiKey: '', modelo: 'gpt-4o-mini', limiteIa: 50, abcdUrl: '', abcdBase: 'isadg', abcdUsuario: '', codigoPadrao: 'BR SPUPM CHCM-{fundo}-{serie}-{item}', lote: 10, tamanhoArquivo: 300, formatos: 'JPEG, PDF', ocr: 'sim', confianca: 60 };
    try { return { ...base, ...JSON.parse(localStorage.getItem('hermes-config-mock-v2') || '{}') }; } catch { return base; }
  }
  private carregarMatriz(): any[] {
    const base = [
      { area: 'Seleção de Arquivos', admin: true, gestor: true, catalogador: true, leitor: false },
      { area: 'Validação de IA (editar/aprovar)', admin: true, gestor: true, catalogador: true, leitor: false },
      { area: 'Validação de IA (consultar)', admin: true, gestor: true, catalogador: true, leitor: true },
      { area: 'Transferência ABCD', admin: true, gestor: true, catalogador: true, leitor: false },
      { area: 'Relatórios', admin: true, gestor: true, catalogador: true, leitor: true },
      { area: 'Gestão de Usuários', admin: true, gestor: true, catalogador: false, leitor: false },
      { area: 'Configurações do sistema/IA/ABCD', admin: true, gestor: false, catalogador: false, leitor: false },
    ];
    try { const raw = localStorage.getItem('hermes-permissoes-mock-v2'); return raw ? JSON.parse(raw) : base; } catch { return base; }
  }
}
