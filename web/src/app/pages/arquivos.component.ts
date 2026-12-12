import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { VoltarComponent } from '../shared/voltar.component';
import { formatoArquivo } from '../shared/formato';

interface Arquivo { nome: string; tamanho: string; bytes: number; tipo: string; estado: 'pronto' | 'extraindo' | 'ok' | 'erro'; confianca?: number; texto?: string; precisaVisao?: boolean; previewUrl?: string; }
interface Recusado { nome: string; motivo: string; }

@Component({
  selector: 'app-arquivos', standalone: true, imports: [CommonModule, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="arquivos">
    <app-voltar fallback="/menu"></app-voltar>
    <h1 class="page-title">Seleção de Arquivos</h1>
    <p class="page-sub">Envie arquivos em JPEG ou PDF para a IA extrair descrição, autores e participantes.</p>
    <div class="dropzone" [class.drag]="arrastando" (dragover)="arrastar($event,true)" (dragleave)="arrastar($event,false)" (drop)="soltar($event)">
      <strong>Arraste e solte seus arquivos aqui</strong>
      <p class="note">ou selecione pelos botões abaixo · formatos aceitos: JPEG e PDF</p>
      <div class="actions" style="justify-content:center">
        <button class="btn-secondary" type="button" (click)="escolher('imagem',entrada)">Selecionar JPEG</button>
        <button class="btn-secondary" type="button" (click)="escolher('pdf',entrada)">Selecionar PDF</button>
      </div>
      <input #entrada type="file" multiple hidden accept="image/jpeg,image/png,application/pdf" (change)="aoSelecionar(entrada)">
    </div>
    <div *ngIf="erro" class="error-box" role="alert">{{ erro }}</div>
    <div *ngIf="recusados.length" class="card" style="margin-top:14px" role="alert">
      <strong>Arquivos recusados</strong>
      <p class="error-text" *ngFor="let r of recusados" style="margin:8px 0">✕ {{ r.nome }} — {{ r.motivo }}</p>
      <button class="btn-secondary" type="button" (click)="recusados=[]">Limpar lista de recusados</button>
    </div>
    <div *ngIf="sucesso" class="success-box">{{ sucesso }}</div>

    <div *ngIf="arquivos.length===0" class="card empty-state" style="margin-top:18px">
      <strong>Nenhum arquivo selecionado</strong><p>Arraste um arquivo JPEG ou PDF para a área de seleção para começar.</p>
    </div>

    <div *ngFor="let a of arquivos" class="card" style="margin-top:14px">
      <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap">
        <span style="display:flex;align-items:center;gap:12px"><img *ngIf="a.previewUrl" [src]="a.previewUrl" [alt]="'Prévia de ' + a.nome" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--border)"><span><strong>{{ a.nome }}</strong><br><span class="file-meta"><span class="badge badge-info">{{ a.tipo }}</span> {{ a.tamanho }} · {{ rotuloEstado(a.estado) }}</span></span></span>
        <button class="btn-danger-outline" type="button" (click)="remover(a)">✕ Remover</button>
      </div>
      <p *ngIf="a.estado==='extraindo'" class="note">Em processamento — extraindo descrição, autores e participantes…</p>
      <div *ngIf="a.estado==='extraindo'" class="progress"><div [style.width.%]="progresso"></div></div>
      <div *ngIf="a.estado==='ok'">
        <p><span class="badge badge-ok">Pronto para validação</span> <span class="note">confiança da extração: {{ a.confianca }}% (simulado)</span></p>
        <p *ngIf="a.precisaVisao" class="error-text">Precisa de revisão visual — página com confiança baixa no OCR simulado.</p>
        <pre style="white-space:pre-wrap;background:var(--surface-2);border-radius:8px;padding:12px">{{ a.texto }}</pre>
      </div>
    </div>

    <p class="note" style="margin-top:16px">{{ arquivos.length }} {{ arquivos.length === 1 ? 'arquivo selecionado' : 'arquivos selecionados' }} · {{ total }} no total<span *ngIf="arquivos.length"> · limite de 300 MB por arquivo</span></p>
    <button class="btn-primary" type="button" style="width:100%" [disabled]="processando" (click)="processar()">{{ processando ? 'Processando com IA…' : 'Processar com IA → Validação' }}</button>
  </app-shell>`,
})
export class ArquivosComponent {
  arrastando = false; erro = ''; sucesso = ''; processando = false; progresso = 0;
  recusados: Recusado[] = [];
  arquivos: Arquivo[] = [
    { nome: 'comprovante_01.jpg', tamanho: '8,4 MB', bytes: 8.4 * 1024 * 1024, tipo: 'JPEG', estado: 'pronto' },
    { nome: 'contrato_final.pdf', tamanho: '75,2 MB', bytes: 75.2 * 1024 * 1024, tipo: 'PDF', estado: 'pronto' },
  ];
  constructor(private router: Router) {}
  get total(): string {
    const mb = this.arquivos.reduce((s, a) => s + a.bytes, 0) / 1024 / 1024;
    return mb >= 1024 ? `${(mb / 1024).toFixed(2).replace('.', ',')} GB` : `${mb.toFixed(2).replace('.', ',')} MB`;
  }
  arrastar(ev: DragEvent, on: boolean): void { ev.preventDefault(); this.arrastando = on; }
  soltar(ev: DragEvent): void { ev.preventDefault(); this.arrastando = false; this.adicionar(Array.from(ev.dataTransfer?.files ?? [])); }
  escolher(tipo: 'imagem' | 'pdf', entrada: HTMLInputElement): void {
    entrada.accept = tipo === 'imagem' ? 'image/jpeg,image/png' : 'application/pdf';
    entrada.click();
  }
  aoSelecionar(entrada: HTMLInputElement): void { this.adicionar(Array.from(entrada.files ?? [])); entrada.value = ''; }
  adicionar(files: File[]): void {
    this.erro = ''; this.sucesso = '';
    for (const f of files) {
      const nome = f.name.toLowerCase();
      const recusar = (motivo: string) => { this.recusados.unshift({ nome: f.name, motivo }); this.erro = `${f.name}: ${motivo}`; };
      if (nome.endsWith('.xlsx') || nome.endsWith('.xls')) { recusar('planilha XLSX não é aceita aqui. Envie um arquivo JPEG ou PDF.'); continue; }
      if (!/\.(jpe?g|png|pdf)$/.test(nome)) { recusar('formato não aceito. Envie um arquivo JPEG ou PDF.'); continue; }
      if (f.size > 300 * 1024 * 1024) { recusar('passa de 300 MB, o limite por arquivo.'); continue; }
      if (this.arquivos.some((a) => a.nome === f.name && a.bytes === f.size)) { recusar('este arquivo já está na lista.'); continue; }
      const item: Arquivo = { nome: f.name, bytes: f.size, tamanho: this.fmt(f.size), tipo: formatoArquivo(f.name), estado: 'extraindo' };
      if (item.tipo === 'JPEG' || item.tipo === 'PNG') {
        item.previewUrl = URL.createObjectURL(f);
        // Prévia real também na Validação (só imagens pequenas, na sessão).
        if (f.size <= 2 * 1024 * 1024) {
          const leitor = new FileReader();
          leitor.onload = () => { try { sessionStorage.setItem('hermes-preview-validacao', JSON.stringify({ nome: f.name, dataUrl: String(leitor.result) })); } catch { /* imagem grande demais para a sessão */ } };
          leitor.readAsDataURL(f);
        }
      }
      this.arquivos.push(item);
      setTimeout(() => {
        item.estado = 'ok'; item.confianca = 88 + (f.name.length % 10); item.precisaVisao = item.confianca < 90;
        item.texto = `Texto extraído (simulado) de ${f.name}: documento do acervo CHCM/Mackenzie, aguardando validação humana dos campos NOBRADE.`;
      }, 700);
    }
    if (files.length && !this.erro) this.sucesso = 'Arquivo adicionado. Confira a lista e clique em Processar com IA.';
  }
  rotuloEstado(estado: Arquivo['estado']): string {
    return { pronto: 'Aguardando processamento', extraindo: 'Em processamento', ok: 'Pronto para validação', erro: 'Falha no processamento' }[estado];
  }
  remover(a: Arquivo): void { this.arquivos = this.arquivos.filter((x) => x !== a); }
  processar(): void {
    this.erro = '';
    if (!this.arquivos.length) { this.erro = 'Selecione pelo menos um arquivo JPEG ou PDF para processar.'; return; }
    this.processando = true; this.progresso = 15;
    const timer = setInterval(() => { this.progresso = Math.min(95, this.progresso + 20); }, 250);
    setTimeout(() => { clearInterval(timer); this.progresso = 100; void this.router.navigate(['/validacao']); }, 1300);
  }
  private fmt(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2).replace('.', ',')} MB`;
  }
}
