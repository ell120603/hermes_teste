import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { classeStatus, formatoArquivo } from '../shared/formato';

interface Item { arquivo: string; tamanho: string; status: string; progresso: number; falhou?: boolean; }

@Component({
  selector: 'app-transferencia', standalone: true, imports: [CommonModule, ShellComponent],
  template: `
  <app-shell active="transferencia">
    <h1 class="page-title">Transferência ABCD</h1>
    <p class="page-sub">Envie os documentos aprovados ao ABCD, em lotes de até 10 arquivos.</p>
    <div class="card">
      <p><span class="badge badge-info">Lote atual: {{ itens.length }} de 10 arquivos</span></p>
      <p><strong>Progresso geral</strong> <span class="note">{{ progressoGeral }}% · {{ enviados }} de {{ itens.length }} enviados ao ABCD</span></p>
      <div class="progress"><div [style.width.%]="progressoGeral"></div></div>
      <div class="actions" style="margin-top:18px">
        <button class="btn-primary" type="button" [disabled]="enviando || !itens.length" (click)="enviar()">{{ enviando ? 'Enviando ao ABCD…' : 'Enviar lote ao ABCD' }}</button>
        <span class="note">{{ itens.length === 10 ? 'Lote cheio. Para enviar mais, conclua este lote e monte o próximo.' : (10 - itens.length) + ' vagas restantes neste lote.' }}</span>
        <button *ngIf="itens.length<10" class="btn-secondary" type="button" (click)="adicionarMock()">+ Adicionar documento de exemplo</button>
        <button *ngIf="concluido" class="btn-primary" type="button" (click)="irRelatorios()">Ver Relatórios →</button>
      </div>
      <div *ngIf="msg" class="success-box">{{ msg }}</div>
      <div *ngIf="erro" class="error-box">{{ erro }}</div>
      <div *ngIf="!itens.length" class="empty-state"><strong>Nenhum arquivo no lote</strong><p>Volte para a Seleção, processe um documento e aprove na Validação.</p></div>
      <div class="table-wrap" style="margin-top:18px" *ngIf="itens.length">
        <table class="table-dense"><thead><tr><th>Arquivo</th><th>Formato</th><th>Tamanho</th><th>Situação</th><th>Progresso</th><th>Ações</th></tr></thead>
        <tbody><tr *ngFor="let i of itens">
          <td class="cell-main"><strong class="file-name">{{ i.arquivo }}</strong></td><td data-label="Formato"><span class="badge badge-info">{{ formato(i.arquivo) }}</span></td><td data-label="Tamanho">{{ i.tamanho }}</td>
          <td data-label="Situação"><span class="badge" [ngClass]="classe(i.status)">{{ i.status }}</span></td>
          <td data-label="Progresso" class="cell-progress"><div class="progress"><div [style.width.%]="i.progresso"></div></div><small>{{ i.progresso }}%</small></td>
          <td class="cell-actions"><span class="actions">
            <button *ngIf="i.falhou" class="btn-primary" type="button" (click)="reenviar(i)">Reenviar</button>
            <button class="btn-danger-outline" type="button" [disabled]="enviando" (click)="remover(i)">Remover</button>
          </span></td>
        </tr></tbody></table>
      </div>
      <p class="note">Envio simulado nesta entrega estática. Na integração real, cada item grava o registro NOBRADE no ABCD e guarda o código de referência retornado.</p>
    </div>
  </app-shell>`,
})
export class TransferenciaComponent {
  enviando = false; concluido = false; msg = ''; erro = ''; private tentou = false;
  itens: Item[] = [
    ['documento_01.pdf','1,2 MB'],['documento_02.pdf','1,8 MB'],['documento_03.pdf','0,9 MB'],['documento_04.pdf','2,4 MB'],['documento_05.pdf','1,1 MB'],
    ['documento_06.pdf','3,0 MB'],['documento_07.pdf','2,2 MB'],['documento_08.pdf','2,2 MB'],['documento_09.jpg','3,8 MB'],['documento_10.pdf','1,4 MB'],
  ].map(([arquivo,tamanho]) => ({ arquivo, tamanho, status: 'Pronto para envio', progresso: 0 }));
  formato = formatoArquivo;
  classe = classeStatus;
  constructor(private router: Router) {
    // Toast vindo da aprovação na Validação.
    const toast = sessionStorage.getItem('hermes-toast');
    if (toast) { this.msg = toast; sessionStorage.removeItem('hermes-toast'); }
    // Documentos aprovados na Validação entram na frente da fila (lote de 10).
    try {
      const fila = JSON.parse(localStorage.getItem('hermes-fila-transferencia') || '[]') as { arquivo: string; tamanho: string }[];
      const aprovados: Item[] = fila.map((i) => ({ arquivo: i.arquivo, tamanho: i.tamanho || '—', status: 'Pronto para envio', progresso: 0 }));
      const resto = this.itens.filter((i) => !aprovados.some((a) => a.arquivo === i.arquivo));
      this.itens = [...aprovados, ...resto].slice(0, 10);
    } catch { /* fila mock padrão */ }
  }
  get enviados(): number { return this.itens.filter((i) => i.status === 'Enviado ao ABCD').length; }
  get progressoGeral(): number { return this.itens.length ? Math.round(this.itens.reduce((s,i)=>s+i.progresso,0)/this.itens.length) : 0; }
  remover(item: Item): void { this.itens = this.itens.filter((i) => i !== item); this.concluido = false; }
  adicionarMock(): void {
    if (this.itens.length >= 10) return;
    this.itens.push({ arquivo: `documento_${String(this.itens.length+1).padStart(2,'0')}.pdf`, tamanho: '1,0 MB', status: 'Pronto para envio', progresso: 0 });
  }
  enviar(): void {
    if (!this.itens.length) { this.erro = 'O lote está vazio.'; return; }
    this.enviando = true; this.erro = ''; this.msg = ''; this.concluido = false;
    this.itens.forEach((item, idx) => {
      item.falhou = false; item.status = 'Enviando ao ABCD';
      const timer = setInterval(() => {
        item.progresso = Math.min(100, item.progresso + 20);
        if (item.progresso >= 100) {
          clearInterval(timer);
          if (!this.tentou && idx === 2) { item.status = 'Falha no envio'; item.falhou = true; item.progresso = 60; }
          else item.status = 'Enviado ao ABCD';
          this.verificarFim();
        }
      }, 220 + idx * 60);
    });
    this.tentou = true;
  }
  reenviar(item: Item): void {
    item.falhou = false; item.status = 'Enviando ao ABCD'; this.erro = '';
    const timer = setInterval(() => {
      item.progresso = Math.min(100, item.progresso + 20);
      if (item.progresso >= 100) { clearInterval(timer); item.status = 'Enviado ao ABCD'; this.verificarFim(); }
    }, 220);
  }
  private verificarFim(): void {
    if (this.itens.some((i) => i.status === 'Enviando ao ABCD')) return;
    this.enviando = false;
    if (this.itens.some((i) => i.falhou)) this.erro = 'Um documento falhou no envio. Clique em Reenviar nele — o restante do lote não precisa ser reenviado.';
    else if (this.itens.length && this.itens.every((i) => i.status === 'Enviado ao ABCD')) { this.concluido = true; this.msg = 'Lote enviado ao ABCD (simulado). O histórico está em Relatórios.'; }
  }
  irRelatorios(): void { void this.router.navigate(['/relatorios']); }
}
