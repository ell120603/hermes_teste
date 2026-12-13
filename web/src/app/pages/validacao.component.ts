import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { AuthService } from '../auth/auth.service';
import { formatoArquivo, normalizarTextoLegado } from '../shared/formato';
import { Documento } from '../data/mock-data';
import { FluxoService, LIMITE_FILA_VALIDACAO } from '../data/fluxo.service';

interface Rascunho {
  descricao: string; autores: string[]; participantes: string[]; palavras: string[];
  codigo: string; titulo: string; dataDoc: string; nivel: string; dimensao: string;
  produtor: string; historia: string; ambito: string; acesso: string; notas: string;
}

@Component({
  selector: 'app-validacao', standalone: true, imports: [CommonModule, FormsModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="validacao">
    <h1 class="page-title">Validação de IA</h1>
    <p class="page-sub">Confira e corrija o que a IA extraiu antes de aprovar. O upload é de 1 arquivo por vez, mas a fila acumula até {{ limiteFila }} documentos aguardando revisão. <span *ngIf="somenteLeitura" class="badge badge-info">Consulta sem edição</span></p>
    <div *ngIf="msg" class="success-box" role="status">{{ msg }}</div>
    <div *ngIf="aviso" class="error-box" role="alert">{{ aviso }}</div>

    <section class="card queue-card" aria-label="Fila de validação">
      <div class="queue-head">
        <strong>Fila de validação</strong>
        <span class="badge" [ngClass]="fila.length >= limiteFila ? 'badge-err' : 'badge-info'">{{ fila.length }} de {{ limiteFila }} aguardando</span>
        <a *ngIf="!somenteLeitura && fila.length < limiteFila" class="btn-secondary btn-small" routerLink="/selecao">+ Enviar 1 arquivo</a>
      </div>
      <p *ngIf="fila.length >= limiteFila" class="note">Fila cheia: aprove ou rejeite um documento para liberar espaço para o próximo envio.</p>
      <div *ngIf="!fila.length" class="empty-state">
        <strong>Nenhum documento aguardando validação</strong>
        <p>Envie 1 arquivo JPEG ou PDF na Seleção e processe com a IA para ele entrar nesta fila.</p>
        <a *ngIf="!somenteLeitura" class="btn-primary" routerLink="/selecao">Ir para Seleção de Arquivos</a>
      </div>
      <div *ngIf="fila.length" class="queue-list" role="list">
        <button *ngFor="let d of fila; let i = index" type="button" role="listitem"
          class="queue-item" [class.selected]="d.id === atual?.id"
          [attr.aria-current]="d.id === atual?.id ? 'true' : null"
          (click)="abrir(d)">
          <span class="queue-pos">{{ i + 1 }}</span>
          <span class="queue-text">
            <strong class="file-name">{{ d.arquivo }}</strong>
            <small>{{ d.titulo }}</small>
          </span>
          <span class="badge badge-info">{{ formato(d.arquivo) }}</span>
          <span class="badge badge-warn">{{ d.status }}</span>
        </button>
      </div>
    </section>

    <ng-container *ngIf="atual">
    <div class="split" style="margin-top:18px">
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <span style="min-width:0"><strong class="file-name">{{ previewNome }}</strong> <span class="badge badge-info">{{ formato(previewNome) }}</span></span>
          <span class="actions" style="flex-direction:row">
            <button class="btn-secondary" type="button" (click)="zoom(-10)" aria-label="Diminuir zoom">−</button>
            <span>{{ zoomPct }}%</span>
            <button class="btn-secondary" type="button" (click)="zoom(10)" aria-label="Aumentar zoom">+</button>
          </span>
        </div>
        <div class="preview">
          <img *ngIf="previewUrl" [src]="previewUrl" [alt]="'Pré-visualização de ' + previewNome" style="max-width:100%;border-radius:8px;transform-origin:top center" [style.transform]="'scale(' + zoomPct/100 + ')'">
          <div *ngIf="!previewUrl" class="doc-page" [style.transform]="'scale(' + zoomPct/100 + ')'">
            <p class="eyebrow">CHCM · Mackenzie</p><h2>{{ titulo }}</h2>
            <p>{{ descricao }}</p>
            <p class="note">Pré-visualização do documento original (exemplo).</p>
            <hr><p><strong>Código de referência:</strong> {{ codigo }}</p><p><strong>Data:</strong> {{ dataDoc }}</p>
          </div>
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <label for="descricao" style="margin:0">Descrição resumida</label>
          <span class="badge badge-info">Sugerido pela IA</span>
        </div>
        <textarea id="descricao" rows="4" [(ngModel)]="descricao" [disabled]="somenteLeitura"></textarea>

        <label for="novoAutor">Autores</label>
        <div><span class="chip" *ngFor="let a of autores">{{ a }}<button *ngIf="!somenteLeitura" type="button" (click)="remover(autores,a)" aria-label="Remover autor">×</button></span>
        <span *ngIf="!somenteLeitura" class="actions"><input id="novoAutor" style="max-width:220px" [(ngModel)]="novoAutor" placeholder="Digite e pressione Enter" (keydown.enter)="adicionar(autores,'novoAutor')"><button class="btn-secondary" type="button" (click)="adicionar(autores,'novoAutor')">+ Adicionar</button></span></div>

        <label for="novoParticipante">Participantes</label>
        <div><span class="chip" *ngFor="let p of participantes">{{ p }}<button *ngIf="!somenteLeitura" type="button" (click)="remover(participantes,p)" aria-label="Remover participante">×</button></span>
        <span *ngIf="!somenteLeitura" class="actions"><input id="novoParticipante" style="max-width:220px" [(ngModel)]="novoParticipante" placeholder="Digite e pressione Enter" (keydown.enter)="adicionar(participantes,'novoParticipante')"><button class="btn-secondary" type="button" (click)="adicionar(participantes,'novoParticipante')">+ Adicionar</button></span></div>

        <label for="novaPalavra">Palavras-chave (5)</label>
        <div><span class="chip" *ngFor="let k of palavras">{{ k }}<button *ngIf="!somenteLeitura" type="button" (click)="remover(palavras,k)" aria-label="Remover palavra-chave">×</button></span>
        <span *ngIf="!somenteLeitura" class="actions"><input id="novaPalavra" style="max-width:220px" [(ngModel)]="novaPalavra" placeholder="Digite e pressione Enter" (keydown.enter)="adicionarPalavra()"><button class="btn-secondary" type="button" (click)="adicionarPalavra()">+ Adicionar</button></span></div>
        <p *ngIf="erroPalavra" class="error-text">{{ erroPalavra }}</p>

        <h2 style="margin-top:26px">Descrição arquivística (NOBRADE)</h2>
        <div class="grid-2">
          <div><label for="codigo">Código de referência</label><input id="codigo" [(ngModel)]="codigo" [disabled]="somenteLeitura"></div>
          <div><label for="titulo">Título</label><input id="titulo" [(ngModel)]="titulo" [disabled]="somenteLeitura"></div>
          <div><label for="dataDoc">Data</label><input id="dataDoc" [(ngModel)]="dataDoc" [disabled]="somenteLeitura"></div>
          <div><label for="nivel">Nível de descrição</label><select id="nivel" [(ngModel)]="nivel" [disabled]="somenteLeitura"><option>Item documental</option><option>Dossiê</option><option>Série</option><option>Fundo</option></select></div>
          <div><label for="dimensao">Dimensão e suporte</label><input id="dimensao" [(ngModel)]="dimensao" [disabled]="somenteLeitura"></div>
          <div><label for="produtor">Nome do produtor</label><input id="produtor" [(ngModel)]="produtor" [disabled]="somenteLeitura"></div>
        </div>
        <label for="historia">História administrativa / Biografia</label><textarea id="historia" rows="3" [(ngModel)]="historia" [disabled]="somenteLeitura"></textarea>
        <label for="ambito">Âmbito e conteúdo</label><textarea id="ambito" rows="3" [(ngModel)]="ambito" [disabled]="somenteLeitura"></textarea>
        <label for="acesso">Condições de acesso e reprodução</label><input id="acesso" [(ngModel)]="acesso" [disabled]="somenteLeitura">
        <label for="notas">Notas</label><textarea id="notas" rows="2" [(ngModel)]="notas" [disabled]="somenteLeitura"></textarea>

        <div *ngIf="!somenteLeitura" class="actions" style="margin-top:22px">
          <button class="btn-primary" type="button" style="flex:1" (click)="aprovar()">Aprovar e Salvar</button>
          <button class="btn-danger-outline" type="button" style="flex:1" (click)="abrirRejeicao()">Rejeitar</button>
        </div>
        <p *ngIf="erroAprovar" class="error-box" role="alert">{{ erroAprovar }}</p>
        <p class="note">Curadoria humana: a IA sugere, você decide. Ao aprovar, o documento sai desta fila e entra na fila da Transferência; ao rejeitar, sai da fila com o motivo registrado.</p>
      </section>
    </div>
    </ng-container>

    <div *ngIf="modalRejeicao" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="rej-title">
      <div class="modal">
        <h2 id="rej-title">Rejeitar documento?</h2>
        <p class="note">{{ atual?.arquivo }} — {{ titulo }}</p>
        <label for="motivo">Motivo da rejeição *</label>
        <textarea id="motivo" rows="4" [(ngModel)]="motivo" placeholder="Descreva o motivo…"></textarea>
        <p class="error-text">O motivo é obrigatório para rejeitar.</p>
        <div class="actions" style="justify-content:flex-end">
          <button class="btn-secondary" type="button" (click)="modalRejeicao=false">Cancelar</button>
          <button class="btn-danger" type="button" [disabled]="!motivo.trim()" (click)="confirmarRejeicao()">Confirmar rejeição</button>
        </div>
      </div>
    </div>
  </app-shell>`,
})
export class ValidacaoComponent {
  formato = formatoArquivo;
  limiteFila = LIMITE_FILA_VALIDACAO;
  user = this.auth.current();
  somenteLeitura = this.user?.perfil === 'leitor';
  fila: Documento[] = [];
  atual?: Documento;
  zoomPct = 100; msg = ''; aviso = ''; modalRejeicao = false; motivo = '';
  erroPalavra = ''; erroAprovar = '';
  previewUrl = ''; previewNome = '';
  descricao = ''; autores: string[] = []; participantes: string[] = []; palavras: string[] = [];
  novoAutor = ''; novoParticipante = ''; novaPalavra = '';
  codigo = ''; titulo = ''; dataDoc = ''; nivel = 'Item documental'; dimensao = '';
  produtor = 'Centro Histórico e Cultural Mackenzie (CHCM)';
  historia = 'Documento produzido no âmbito das atividades administrativas do CHCM, ligado à memória institucional da Universidade Presbiteriana Mackenzie.';
  ambito = ''; acesso = 'Acesso mediante autorização do acervo; reprodução conforme regras do CHCM.';
  notas = 'Conferir a anotação no verso do documento antes do envio ao acervo.';
  /** Edições em andamento por documento, para trocar na fila sem perder o que foi digitado. */
  private rascunhos = new Map<number, Rascunho>();

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private fluxo: FluxoService,
  ) {
    const toast = sessionStorage.getItem('hermes-toast-validacao');
    if (toast) { this.msg = normalizarTextoLegado(toast); sessionStorage.removeItem('hermes-toast-validacao'); }
    this.recarregarFila();
    const pedido = Number(this.route.snapshot.queryParamMap.get('doc'));
    const alvo = this.fila.find((d) => d.id === pedido) ?? this.fila[0];
    if (alvo) this.carregar(alvo);
  }

  private recarregarFila(): void {
    this.fila = this.fluxo.filaValidacao();
  }

  abrir(doc: Documento): void {
    if (doc.id === this.atual?.id) return;
    this.guardarRascunho();
    this.erroAprovar = ''; this.erroPalavra = '';
    this.carregar(doc);
  }

  private carregar(doc: Documento): void {
    this.atual = doc;
    this.previewNome = doc.arquivo;
    this.previewUrl = this.previewDaSessao(doc.arquivo);
    const r = this.rascunhos.get(doc.id);
    this.descricao = r?.descricao ?? doc.descricao;
    this.autores = [...(r?.autores ?? doc.autores)];
    this.participantes = [...(r?.participantes ?? doc.participantes)];
    this.palavras = [...(r?.palavras ?? doc.palavrasChave)];
    this.codigo = r?.codigo ?? doc.codigo;
    this.titulo = r?.titulo ?? doc.titulo;
    this.dataDoc = r?.dataDoc ?? doc.data;
    this.nivel = r?.nivel ?? 'Item documental';
    this.dimensao = r?.dimensao ?? `1 item · ${this.formato(doc.arquivo)} · ${doc.tamanho}`;
    this.produtor = r?.produtor ?? 'Centro Histórico e Cultural Mackenzie (CHCM)';
    this.historia = r?.historia ?? this.historia;
    this.ambito = r?.ambito ?? doc.descricao;
    this.acesso = r?.acesso ?? 'Acesso mediante autorização do acervo; reprodução conforme regras do CHCM.';
    this.notas = r?.notas ?? 'Conferir a anotação no verso do documento antes do envio ao acervo.';
    this.novoAutor = ''; this.novoParticipante = ''; this.novaPalavra = '';
    this.zoomPct = 100;
  }

  private guardarRascunho(): void {
    if (!this.atual) return;
    this.rascunhos.set(this.atual.id, {
      descricao: this.descricao, autores: [...this.autores],
      participantes: [...this.participantes], palavras: [...this.palavras],
      codigo: this.codigo, titulo: this.titulo, dataDoc: this.dataDoc,
      nivel: this.nivel, dimensao: this.dimensao, produtor: this.produtor,
      historia: this.historia, ambito: this.ambito, acesso: this.acesso, notas: this.notas,
    });
  }

  private previewDaSessao(nome: string): string {
    try {
      const mapa = JSON.parse(sessionStorage.getItem('hermes-previews-validacao') || '{}') as Record<string, string>;
      if (mapa[nome]) return mapa[nome];
      const antigo = sessionStorage.getItem('hermes-preview-validacao');
      if (antigo) {
        const p = JSON.parse(antigo) as { nome: string; dataUrl: string };
        if (p.nome === nome) return p.dataUrl;
      }
    } catch { /* sem prévia: mostra a folha de exemplo */ }
    return '';
  }

  zoom(delta: number): void { this.zoomPct = Math.min(160, Math.max(50, this.zoomPct + delta)); }
  remover(lista: string[], item: string): void { const i = lista.indexOf(item); if (i >= 0) lista.splice(i, 1); }
  adicionar(lista: string[], campo: 'novoAutor' | 'novoParticipante'): void {
    const valor = this[campo].trim(); if (!valor) return; lista.push(valor); this[campo] = '';
  }
  adicionarPalavra(): void {
    this.erroPalavra = '';
    if (this.palavras.length >= 5) { this.erroPalavra = 'São 5 palavras-chave. Remova uma antes de adicionar outra.'; return; }
    if (!this.novaPalavra.trim()) return;
    this.palavras.push(this.novaPalavra.trim()); this.novaPalavra = '';
  }

  aprovar(): void {
    this.erroAprovar = '';
    if (!this.atual) return;
    if (!this.descricao.trim() || !this.autores.length) {
      this.erroAprovar = 'Não dá para aprovar sem descrição e sem pelo menos um autor. Complete os campos e tente de novo.';
      return;
    }
    if (this.palavras.length !== 5) {
      this.erroAprovar = `São 5 palavras-chave (agora há ${this.palavras.length}). Ajuste antes de aprovar.`;
      return;
    }
    const doc = this.fluxo.aprovar(this.atual.id, {
      descricao: this.descricao.trim(), autores: [...this.autores],
      participantes: [...this.participantes], palavrasChave: [...this.palavras],
      codigo: this.codigo.trim(), titulo: this.titulo.trim(), data: this.dataDoc.trim(),
    });
    if (!doc) return;
    this.rascunhos.delete(doc.id);
    this.auth.registrarAuditoria('Validação', `Documento ${doc.codigo} aprovado e encaminhado à Transferência.`);
    const restantes = this.fluxo.filaValidacao().length;
    sessionStorage.setItem(
      'hermes-toast',
      `Documento ${doc.codigo} aprovado e salvo. Ele entrou na fila da Transferência abaixo${restantes ? ` — ainda há ${restantes} aguardando validação` : ''}.`,
    );
    void this.router.navigate(['/transferencia']);
  }

  abrirRejeicao(): void { this.motivo = ''; this.modalRejeicao = true; }

  confirmarRejeicao(): void {
    if (!this.atual || !this.motivo.trim()) return;
    const motivo = this.motivo.trim();
    const doc = this.fluxo.rejeitar(this.atual.id, motivo);
    this.modalRejeicao = false;
    if (!doc) return;
    this.rascunhos.delete(doc.id);
    // Motivo guardado e visível no histórico/auditoria, não só na tela.
    try {
      const lista = JSON.parse(localStorage.getItem('hermes-rejeicoes') || '[]') as unknown[];
      lista.unshift({
        quando: new Date().toLocaleString('pt-BR'), acao: 'Rejeitado',
        documento: `${doc.codigo} — ${doc.titulo}`, status: `Motivo: ${motivo}`,
        usuario: this.user?.email || '',
      });
      localStorage.setItem('hermes-rejeicoes', JSON.stringify(lista.slice(0, 50)));
    } catch { /* mock local */ }
    this.auth.registrarAuditoria('Validação', `Documento ${doc.codigo} rejeitado. Motivo: ${motivo}`);
    this.aviso = '';
    this.recarregarFila();
    const proximo = this.fila[0];
    this.msg = `Documento ${doc.codigo} rejeitado e retirado da fila. Motivo registrado: ${motivo}.${proximo ? ` Abrindo o próximo da fila (${this.fila.length} de ${this.limiteFila}).` : ' A fila de validação ficou vazia.'}`;
    if (proximo) this.carregar(proximo);
    else this.atual = undefined;
  }
}
