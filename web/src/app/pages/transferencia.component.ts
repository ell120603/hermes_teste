import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { classeStatus, formatoArquivo, normalizarTextoLegado } from '../shared/formato';
import { Documento } from '../data/mock-data';
import { FluxoService, LIMITE_LOTE_ACERVO } from '../data/fluxo.service';
import { AuthService } from '../auth/auth.service';

interface Item {
  doc: Documento;
  selecionado: boolean;
  progresso: number;
  enviando: boolean;
  loteTentativa?: string;
}

@Component({
  selector: 'app-transferencia', standalone: true, imports: [CommonModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="transferencia">
    <h1 class="page-title">Transferência</h1>
    <p class="page-sub">A fila acumula os documentos aprovados (pode passar de {{ limiteLote }}). Selecione até {{ limiteLote }} para montar o lote e enviar ao acervo; o restante fica para o próximo lote.</p>
    <div class="card">
      <div class="summary-strip" aria-label="Resumo da fila de transferência">
        <span class="summary-item"><strong>{{ itens.length }}</strong>na fila de transferência</span>
        <span class="summary-item"><strong>{{ selecionados }}/{{ limiteLote }}</strong>selecionados para o lote</span>
        <span class="summary-item"><strong>{{ restantesAposLote }}</strong>ficam para o próximo lote</span>
      </div>

      <p><strong>Progresso do lote</strong> <span class="note">{{ progressoGeral }}% · {{ enviadosNoLote }} de {{ totalDoLote }} enviados ao acervo</span></p>
      <div class="progress" role="progressbar" aria-label="Progresso do envio do lote" [attr.aria-valuenow]="progressoGeral"><div [style.width.%]="progressoGeral"></div></div>

      <div class="actions" style="margin-top:18px">
        <button class="btn-primary" type="button" [disabled]="enviando || !selecionados" (click)="enviar()">
          {{ enviando ? 'Enviando ao acervo…' : 'Enviar lote selecionado (' + selecionados + ') ao acervo' }}
        </button>
        <button class="btn-secondary" type="button" [disabled]="enviando || !itens.length" (click)="selecionarPrimeiros()">Selecionar os {{ limiteLote }} primeiros</button>
        <button class="btn-secondary" type="button" [disabled]="enviando || !selecionados" (click)="limparSelecao()">Limpar seleção</button>
        <button *ngIf="concluido" class="btn-secondary" type="button" (click)="irRelatorios()">Ver Relatórios →</button>
      </div>
      <p class="note" *ngIf="itens.length > limiteLote">Há {{ itens.length }} documentos na fila e o lote leva no máximo {{ limiteLote }} por vez — selecione quais vão agora.</p>

      <div *ngIf="msg" class="success-box" role="status">{{ msg }}</div>
      <div *ngIf="erro" class="error-box" role="alert">{{ erro }}</div>
      <div *ngIf="!itens.length" class="empty-state">
        <strong>Nenhum documento aguardando envio</strong>
        <p>Aprove documentos na Validação de IA para eles entrarem nesta fila.</p>
        <a class="btn-primary" routerLink="/validacao">Ir para Validação de IA</a>
      </div>

      <div class="table-wrap" style="margin-top:18px" *ngIf="itens.length">
        <table class="table-dense">
          <thead><tr><th>Lote</th><th>Arquivo</th><th>Formato</th><th>Tamanho</th><th>Acesso</th><th>Situação</th><th>Progresso</th><th>Ações</th></tr></thead>
          <tbody><tr *ngFor="let i of itens" [class.row-selected]="i.selecionado">
            <td class="cell-check">
              <label class="check-wrap">
                <input class="check" type="checkbox" [checked]="i.selecionado" [disabled]="enviando"
                  (change)="alternar(i, $event)" [attr.aria-label]="'Selecionar ' + i.doc.arquivo + ' para o lote'">
                <span>{{ i.selecionado ? 'No lote' : 'Selecionar' }}</span>
              </label>
            </td>
            <td class="cell-main"><strong class="file-name">{{ i.doc.arquivo }}</strong><small class="note cell-sub">{{ i.doc.titulo }} · {{ i.doc.codigo }}</small></td>
            <td data-label="Formato"><span class="badge badge-info">{{ formato(i.doc.arquivo) }}</span></td>
            <td data-label="Tamanho">{{ i.doc.tamanho }}</td>
            <td data-label="Acesso"><span class="badge badge-info">{{ i.doc.condicaoAcesso || 'A definir' }}</span></td>
            <td data-label="Situação"><span class="badge" [ngClass]="classe(i.doc.status)">{{ i.enviando ? 'Enviando ao acervo' : i.doc.status }}</span></td>
            <td data-label="Progresso" class="cell-progress"><div class="progress"><div [style.width.%]="i.progresso"></div></div><small>{{ i.progresso }}%</small></td>
            <td class="cell-actions"><span class="actions">
              <button *ngIf="i.doc.status === 'Falha no envio' && !i.enviando" class="btn-primary" type="button" [disabled]="enviando" (click)="reenviar(i)">Reenviar</button>
              <span *ngIf="i.doc.status !== 'Falha no envio'" class="note">{{ i.selecionado ? 'Vai neste lote' : 'Fica na fila' }}</span>
            </span></td>
          </tr></tbody>
        </table>
      </div>
      <p class="note">Envio simulado nesta entrega estática. Na integração real, cada item grava o registro NOBRADE no sistema do acervo e guarda o código de referência retornado.</p>
    </div>
  </app-shell>`,
})
export class TransferenciaComponent {
  limiteLote = LIMITE_LOTE_ACERVO;
  enviando = false; concluido = false; msg = ''; erro = '';
  itens: Item[] = [];
  formato = formatoArquivo;
  classe = classeStatus;
  private jaFalhouUmaVez = false;
  private totalDoLoteAtual = 0;
  private enviadosNoLoteAtual = 0;

  constructor(private router: Router, private fluxo: FluxoService, private auth: AuthService) {
    const toast = sessionStorage.getItem('hermes-toast');
    if (toast) { this.msg = normalizarTextoLegado(toast); sessionStorage.removeItem('hermes-toast'); }
    this.recarregar();
    // Já abre com os 10 primeiros selecionados, prontos para enviar.
    this.selecionarPrimeiros(false);
  }

  get selecionados(): number { return this.itens.filter((i) => i.selecionado).length; }
  get restantesAposLote(): number { return this.itens.length - this.selecionados; }
  get totalDoLote(): number { return this.totalDoLoteAtual || this.selecionados; }
  get enviadosNoLote(): number { return this.enviadosNoLoteAtual; }
  get progressoGeral(): number {
    const alvo = this.itens.filter((i) => i.selecionado || i.enviando);
    if (!alvo.length) return 0;
    return Math.round(alvo.reduce((s, i) => s + i.progresso, 0) / alvo.length);
  }

  private recarregar(manterSelecao = new Set<number>()): void {
    this.itens = this.fluxo.filaTransferencia().map((doc) => ({
      doc,
      selecionado: manterSelecao.has(doc.id),
      progresso: doc.status === 'Falha no envio' ? 60 : 0,
      enviando: false,
    }));
  }

  selecionarPrimeiros(avisando = true): void {
    this.erro = '';
    this.itens.forEach((i, idx) => { i.selecionado = idx < this.limiteLote; });
    if (avisando && this.itens.length) {
      this.msg = `${this.selecionados} documentos selecionados para o lote (os primeiros da fila). ${this.restantesAposLote} ficam para o próximo lote.`;
    }
  }

  limparSelecao(): void {
    this.itens.forEach((i) => { i.selecionado = false; });
    this.erro = ''; this.msg = '';
  }

  alternar(item: Item, ev: Event): void {
    const caixa = ev.target as HTMLInputElement;
    this.erro = '';
    if (caixa.checked && this.selecionados >= this.limiteLote) {
      // Impede o 11º e explica o limite, sem selecionar.
      caixa.checked = false;
      item.selecionado = false;
      this.erro = `Limite do lote: selecione no máximo ${this.limiteLote} documentos por envio (já há ${this.selecionados} de ${this.limiteLote} selecionados). Desmarque um para trocar, ou envie este lote e monte o próximo com o restante.`;
      return;
    }
    item.selecionado = caixa.checked;
  }

  enviar(): void {
    const loteItens = this.itens.filter((i) => i.selecionado);
    if (!loteItens.length) { this.erro = 'Selecione pelo menos 1 documento para o lote.'; return; }
    if (loteItens.length > this.limiteLote) {
      this.erro = `Limite do lote: no máximo ${this.limiteLote} documentos por envio.`;
      return;
    }
    this.enviando = true; this.erro = ''; this.msg = ''; this.concluido = false;
    this.totalDoLoteAtual = loteItens.length;
    this.enviadosNoLoteAtual = 0;
    const lote = this.fluxo.proximoLote();
    loteItens.forEach((item, idx) => {
      item.enviando = true;
      item.loteTentativa = lote;
      if (item.doc.status !== 'Falha no envio') item.progresso = 0;
      const timer = setInterval(() => {
        item.progresso = Math.min(100, item.progresso + 20);
        if (item.progresso >= 100) {
          clearInterval(timer);
          item.enviando = false;
          // Falha simulada uma única vez (3º do primeiro lote) para demonstrar o reenvio.
          if (!this.jaFalhouUmaVez && idx === 2 && loteItens.length > 2) {
            this.jaFalhouUmaVez = true;
            item.progresso = 60;
            this.fluxo.marcarFalha(item.doc.id, lote);
          } else {
            this.fluxo.marcarEnviado(item.doc.id, lote);
            this.enviadosNoLoteAtual++;
          }
          this.verificarFim(lote);
        }
      }, 220 + idx * 60);
    });
  }

  reenviar(item: Item): void {
    if (this.enviando) return;
    this.enviando = true; this.erro = ''; this.msg = '';
    this.totalDoLoteAtual = 1; this.enviadosNoLoteAtual = 0;
    const lote = item.loteTentativa || item.doc.lote || this.fluxo.proximoLote();
    item.enviando = true; item.selecionado = true;
    const timer = setInterval(() => {
      item.progresso = Math.min(100, item.progresso + 20);
      if (item.progresso >= 100) {
        clearInterval(timer);
        item.enviando = false;
        this.fluxo.marcarEnviado(item.doc.id, lote);
        this.enviadosNoLoteAtual = 1;
        this.verificarFim(lote, true);
      }
    }, 220);
  }

  private verificarFim(lote: string, reenvio = false): void {
    if (this.itens.some((i) => i.enviando)) return;
    this.enviando = false;
    const falhou = this.itens.filter((i) => i.doc.status === 'Falha no envio');
    const enviados = this.enviadosNoLoteAtual;
    this.totalDoLoteAtual = 0; this.enviadosNoLoteAtual = 0;
    // Enviados saem da fila; quem não foi selecionado (ou falhou) continua.
    const manter = new Set(falhou.map((i) => i.doc.id));
    this.recarregar(manter);
    // Pré-seleciona o próximo lote para a pessoa só conferir e enviar.
    if (!falhou.length) this.selecionarPrimeiros(false);
    else this.itens.forEach((i) => { i.selecionado = manter.has(i.doc.id); });

    if (falhou.length) {
      this.erro = `${enviados} documento(s) enviado(s) no ${lote}. Um documento falhou no envio e continua na fila — clique em Reenviar nele; o restante não precisa ser reenviado. Restam ${this.itens.length} na fila de transferência.`;
      this.auth.registrarAuditoria('Transferência', `${lote} enviado ao acervo (${enviados} documentos); 1 falha aguardando reenvio.`);
    } else {
      this.concluido = true;
      this.msg = reenvio
        ? `Documento reenviado e enviado ao acervo no ${lote}. Restam ${this.itens.length} na fila para o próximo lote.`
        : `${lote} enviado ao acervo (simulado): ${enviados} documento(s). Restam ${this.itens.length} na fila${this.itens.length ? ' — os próximos já estão selecionados para o lote seguinte' : ''}. O histórico está em Relatórios.`;
      this.auth.registrarAuditoria('Transferência', `${lote} enviado ao acervo (${enviados} documentos).`);
    }
  }

  irRelatorios(): void { void this.router.navigate(['/relatorios']); }
}
