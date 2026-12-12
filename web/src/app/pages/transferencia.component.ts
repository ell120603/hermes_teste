import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { VoltarComponent } from '../shared/voltar.component';

interface Item { arquivo: string; tamanho: string; status: string; progresso: number; falhou?: boolean; }

@Component({
  selector: 'app-transferencia', standalone: true, imports: [CommonModule, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="transferencia">
    <app-voltar fallback="/validacao"></app-voltar>
    <h1 class="page-title">Transferência ABCD</h1>
    <p class="page-sub">Envio organizado dos dados validados para o Sistema ABCD em lotes de 10 arquivos.</p>
    <div class="card">
      <p><span class="badge badge-warn">Lote de 10 arquivos • limite de 10 por lote</span></p>
      <p><strong>Progresso geral</strong> <span class="note">{{ progressoGeral }}% • {{ enviados }} de {{ itens.length }} enviados</span></p>
      <div class="progress"><div [style.width.%]="progressoGeral"></div></div>
      <div class="actions" style="margin-top:18px">
        <button class="btn-primary" type="button" [disabled]="enviando || !itens.length" (click)="enviar()">{{ enviando ? 'Enviando…' : 'Enviar Lote' }}</button>
        <span class="note">{{ itens.length }} de 10 arquivos{{ itens.length===10 ? ' • lote cheio — acima de 10, crie um novo lote.' : ' • ' + (10-itens.length) + ' vaga(s) restante(s).' }} O botão desabilita durante o envio.</span>
        <button *ngIf="itens.length<10" class="btn-secondary" type="button" (click)="adicionarMock()">+ Adicionar documento de exemplo</button>
        <button *ngIf="concluido" class="btn-primary" type="button" (click)="irRelatorios()">Ver Relatórios →</button>
      </div>
      <div *ngIf="msg" class="success-box">{{ msg }}</div>
      <div *ngIf="erro" class="error-box">{{ erro }}</div>
      <div *ngIf="!itens.length" class="empty-state"><strong>Nenhum arquivo no lote</strong><p>Volte para a Seleção, processe um documento e aprove na Validação.</p></div>
      <div class="table-wrap" style="margin-top:18px" *ngIf="itens.length">
        <table><thead><tr><th>Arquivos</th><th>Tamanho</th><th>Status</th><th>Progresso</th><th>Ações</th></tr></thead>
        <tbody><tr *ngFor="let i of itens">
          <td>{{ i.arquivo }}</td><td>{{ i.tamanho }}</td>
          <td><span class="badge" [class.badge-ok]="i.status==='Pronto'||i.status==='Enviado'" [class.badge-err]="i.falhou" [class.badge-warn]="i.status==='Enviando'">{{ i.status }}</span></td>
          <td style="min-width:140px"><div class="progress"><div [style.width.%]="i.progresso"></div></div><small>{{ i.progresso }}%</small></td>
          <td><span class="actions">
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
    ['documento_06.pdf','3,0 MB'],['documento_07.pdf','2,2 MB'],['documento_08.pdf','2,2 MB'],['relatorio_final.xlsx','4,6 MB'],['relatorio_final.xlsx','4,6 MB'],
  ].map(([arquivo,tamanho]) => ({ arquivo, tamanho, status: 'Pronto', progresso: 0 }));
  constructor(private router: Router) {
    // Toast vindo da aprovação na Validação.
    const toast = sessionStorage.getItem('hermes-toast');
    if (toast) { this.msg = toast; sessionStorage.removeItem('hermes-toast'); }
    // Documentos aprovados na Validação entram na frente da fila (lote de 10).
    try {
      const fila = JSON.parse(localStorage.getItem('hermes-fila-transferencia') || '[]') as { arquivo: string; tamanho: string }[];
      const aprovados: Item[] = fila.map((i) => ({ arquivo: i.arquivo, tamanho: i.tamanho || '—', status: 'Pronto', progresso: 0 }));
      const resto = this.itens.filter((i) => !aprovados.some((a) => a.arquivo === i.arquivo));
      this.itens = [...aprovados, ...resto].slice(0, 10);
    } catch { /* fila mock padrão */ }
  }
  get enviados(): number { return this.itens.filter((i) => i.status === 'Enviado').length; }
  get progressoGeral(): number { return this.itens.length ? Math.round(this.itens.reduce((s,i)=>s+i.progresso,0)/this.itens.length) : 0; }
  remover(item: Item): void { this.itens = this.itens.filter((i) => i !== item); this.concluido = false; }
  adicionarMock(): void {
    if (this.itens.length >= 10) return;
    this.itens.push({ arquivo: `documento_${String(this.itens.length+1).padStart(2,'0')}.pdf`, tamanho: '1,0 MB', status: 'Pronto', progresso: 0 });
  }
  enviar(): void {
    if (!this.itens.length) { this.erro = 'O lote está vazio.'; return; }
    this.enviando = true; this.erro = ''; this.msg = ''; this.concluido = false;
    this.itens.forEach((item, idx) => {
      item.falhou = false; item.status = 'Enviando';
      const timer = setInterval(() => {
        item.progresso = Math.min(100, item.progresso + 20);
        if (item.progresso >= 100) {
          clearInterval(timer);
          if (!this.tentou && idx === 2) { item.status = 'Falha — reenviar'; item.falhou = true; item.progresso = 60; }
          else item.status = 'Enviado';
          this.verificarFim();
        }
      }, 220 + idx * 60);
    });
    this.tentou = true;
  }
  reenviar(item: Item): void {
    item.falhou = false; item.status = 'Enviando'; this.erro = '';
    const timer = setInterval(() => {
      item.progresso = Math.min(100, item.progresso + 20);
      if (item.progresso >= 100) { clearInterval(timer); item.status = 'Enviado'; this.verificarFim(); }
    }, 220);
  }
  private verificarFim(): void {
    if (this.itens.some((i) => i.status === 'Enviando')) return;
    this.enviando = false;
    if (this.itens.some((i) => i.falhou)) this.erro = 'Falha no envio de um item. Use Reenviar para tentar de novo sem reenviar o lote inteiro.';
    else if (this.itens.length && this.itens.every((i) => i.status === 'Enviado')) { this.concluido = true; this.msg = 'Lote enviado ao Sistema ABCD (simulado). Confira o histórico em Relatórios.'; }
  }
  irRelatorios(): void { void this.router.navigate(['/relatorios']); }
}
