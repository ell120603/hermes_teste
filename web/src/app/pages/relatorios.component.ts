import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { Documento } from '../data/mock-data';
import { FluxoService } from '../data/fluxo.service';
import { classeStatus, dataCurta, formatoArquivo } from '../shared/formato';

@Component({
  selector: 'app-relatorios', standalone: true, imports: [CommonModule, FormsModule, ShellComponent],
  template: `
  <app-shell active="relatorios">
    <h1 class="page-title">Relatórios</h1>
    <p class="page-sub">Histórico dos documentos processados e da situação de cada um no acervo.</p>
    <div class="toolbar">
      <div class="field"><label for="periodo">Período</label><select id="periodo" [(ngModel)]="periodo" (ngModelChange)="pagina=1">
        <option value="">Todos os períodos</option><option *ngFor="let d of periodos" [value]="d.valor">{{ d.rotulo }}</option>
      </select></div>
      <div class="field"><label for="status">Situação no acervo</label><select id="status" [(ngModel)]="status" (ngModelChange)="pagina=1">
        <option value="">Todas as situações</option><option>Enviado ao acervo</option><option>Pronto para envio</option><option>Pendente de revisão</option><option>Falha no envio</option><option>Rejeitado</option>
      </select></div>
      <div class="field" style="flex:2"><label for="busca">Buscar documento</label><input id="busca" [(ngModel)]="busca" (ngModelChange)="pagina=1" placeholder="Buscar documento, código ou autor…"></div>
      <div class="menu-wrap">
        <button class="btn-primary" type="button" (click)="menuExportar=!menuExportar" aria-haspopup="menu">Exportar ▾</button>
        <div *ngIf="menuExportar" class="dropdown" role="menu">
          <button type="button" (click)="exportarCsv()">Exportar CSV</button>
          <button type="button" (click)="exportarPdf()">Exportar PDF</button>
        </div>
      </div>
    </div>
    <div *ngIf="carregando" class="card skeleton-card" role="status" aria-label="Carregando relatórios">
      <strong>Carregando relatórios…</strong><p class="note">Buscando o histórico de envios ao acervo.</p>
      <div class="skeleton skeleton-title"></div><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton skeleton-short"></div>
    </div>
    <div *ngIf="erro" class="error-box">{{ erro }} <button class="btn-secondary" type="button" (click)="recarregar()">Tentar de novo</button></div>
    <ng-container *ngIf="!carregando">
      <div *ngIf="filtrados.length===0" class="card empty-state"><strong>Nenhum documento encontrado para os filtros</strong><p>Ajuste a data, o status ou a busca e tente novamente.</p><button class="btn-secondary" type="button" (click)="limpar()">Limpar filtros</button></div>
      <div class="table-wrap" *ngIf="filtrados.length">
        <table class="table-dense"><thead><tr><th>Documento</th><th>Formato</th><th>Data</th><th>Acesso</th><th>Situação no acervo</th><th>Lote</th><th>Ações</th></tr></thead>
        <tbody><tr class="clickable" *ngFor="let d of paginaAtual" (click)="abrir(d)">
          <td class="cell-main"><strong>{{ d.titulo }}</strong><small class="note cell-sub file-name">{{ d.arquivo }} · {{ d.codigo }}</small></td><td data-label="Formato"><span class="badge badge-info">{{ formato(d.arquivo) }}</span></td><td data-label="Data"><span class="date-full">{{ d.data }}</span><span class="date-short">{{ dataCurta(d.data) }}</span></td>
          <td data-label="Acesso"><span class="badge badge-info">{{ d.condicaoAcesso || 'A definir' }}</span></td>
          <td data-label="Situação no acervo"><span class="badge" [ngClass]="classe(d.status)">{{ d.status }}</span></td>
          <td data-label="Lote">{{ d.lote }}</td><td class="cell-actions"><button class="btn-secondary" type="button" (click)="$event.stopPropagation();abrir(d)">Ver detalhe</button></td>
        </tr></tbody></table>
      </div>
      <p class="note">{{ filtrados.length }} {{ filtrados.length === 1 ? 'documento' : 'documentos' }} · {{ contar('Enviado ao acervo') }} enviados ao acervo · {{ contar('Pendente de revisão') }} aguardando revisão · {{ contar('Falha no envio') }} com falha no envio · {{ contar('Pronto para envio') }} prontos para envio · {{ contar('Rejeitado') }} rejeitados</p>
      <div class="actions no-print">
        <button class="btn-secondary" type="button" [disabled]="pagina<=1" (click)="pagina=pagina-1">Anterior</button>
        <span>Página {{ pagina }} de {{ totalPaginas }} · 8 por página</span>
        <button class="btn-secondary" type="button" [disabled]="pagina>=totalPaginas" (click)="pagina=pagina+1">Próxima</button>
        <button class="btn-link" type="button" (click)="simularErro()">Simular erro de carregamento</button>
      </div>
    </ng-container>
  </app-shell>`,
})
export class RelatoriosComponent {
  formato = formatoArquivo;
  classe = classeStatus;
  dataCurta = dataCurta;
  periodo = ''; status = ''; busca = ''; pagina = 1; menuExportar = false; carregando = false; erro = '';
  constructor(private router: Router, private fluxo: FluxoService) {}
  get periodos(): { valor: string; rotulo: string }[] {
    const mapa = new Map<string, string>();
    this.fluxo.documentos().forEach((d) => mapa.set(d.dataOperacao, d.data));
    return [...mapa.entries()].sort((a, b) => b[0].localeCompare(a[0]))
      .map(([valor, rotulo]) => ({ valor, rotulo }));
  }
  get filtrados(): Documento[] {
    const q = this.busca.trim().toLowerCase();
    return this.fluxo.documentos().filter((d) =>
      (!this.periodo || d.dataOperacao === this.periodo) &&
      (!this.status || d.status === this.status) &&
      (!q || `${d.arquivo} ${d.titulo} ${d.codigo} ${d.autores.join(' ')}`.toLowerCase().includes(q)));
  }
  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtrados.length / 8)); }
  get paginaAtual(): Documento[] { return this.filtrados.slice((this.pagina - 1) * 8, this.pagina * 8); }
  contar(status: string): number { return this.filtrados.filter((d) => d.status === status).length; }
  abrir(d: Documento): void { void this.router.navigate(['/relatorios', d.id]); }
  limpar(): void { this.periodo = ''; this.status = ''; this.busca = ''; this.pagina = 1; }
  simularErro(): void { this.erro = 'Não foi possível carregar os relatórios (erro simulado).'; }
  recarregar(): void { this.erro = ''; this.carregando = true; setTimeout(() => (this.carregando = false), 800); }
  exportarCsv(): void {
    this.menuExportar = false;
    const linhas = [['arquivo','titulo','codigo_nobrade','data_operacao','status_acervo','lote','autores','fundo_colecao','condicao_acesso'],
      ...this.filtrados.map((d) => [d.arquivo,d.titulo,d.codigo,d.data,d.status,d.lote,d.autores.join('; '),d.fundoColecao || '',d.condicaoAcesso || ''])];
    const csv = linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g,'""')}"`).join(';')).join('\n');
    this.baixar(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), 'hermes-relatorios.csv');
  }
  exportarPdf(): void {
    this.menuExportar = false;
    const texto = ['Hermes - Relatorios do acervo', '', ...this.filtrados.map((d) => `${d.arquivo} | ${d.data} | ${d.status} | ${d.lote} | ${d.codigo}`)];
    this.baixar(new Blob([this.pdfSimples(texto)], { type: 'application/pdf' }), 'hermes-relatorios.pdf');
  }
  private baixar(blob: Blob, nome: string): void {
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  private pdfSimples(linhas: string[]): string {
    const esc = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
    const conteudo = ['BT /F1 13 Tf 48 790 Td', ...linhas.map((l,i) => `${i ? '0 -22 Td ' : ''}(${esc(l.slice(0,105))}) Tj`), 'ET'].join('\n');
    const objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`,
    ];
    let pdf = '%PDF-1.4\n'; const offsets: number[] = [];
    objs.forEach((o,i) => { offsets.push(pdf.length); pdf += `${i+1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length+1}\n0000000000 65535 f \n` + offsets.map((o) => `${String(o).padStart(10,'0')} 00000 n \n`).join('');
    pdf += `trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return pdf;
  }
}

@Component({
  selector: 'app-documento-detalhe', standalone: true, imports: [CommonModule, ShellComponent],
  template: `
  <app-shell active="relatorios">
    <ng-container *ngIf="doc; else naoEncontrado">
      <h1 class="page-title">{{ doc.titulo }}</h1>
      <p class="page-sub">{{ doc.arquivo }} · {{ doc.codigo }} <span class="badge badge-info">{{ formato(doc.arquivo) }}</span> <span class="badge" [ngClass]="classe(doc.status)">{{ doc.status }}</span></p>
      <section class="card">
        <dl class="kv">
          <dt>Código de referência (NOBRADE)</dt><dd>{{ doc.codigo }}</dd>
          <dt>Data da operação</dt><dd>{{ doc.data }}</dd>
          <dt>Lote</dt><dd>{{ doc.lote }}</dd>
          <dt>Arquivo</dt><dd>{{ doc.arquivo }} · {{ formato(doc.arquivo) }} · {{ doc.tamanho }}</dd>
          <dt>Autores</dt><dd>{{ doc.autores.join(', ') || '—' }}</dd>
          <dt>Participantes</dt><dd>{{ doc.participantes.join(', ') || '—' }}</dd>
          <dt>Palavras-chave</dt><dd>{{ doc.palavrasChave.join(', ') }}</dd>
          <dt>Resumo</dt><dd>{{ doc.descricao }}</dd>
          <dt>Nível de descrição</dt><dd>Item documental (acervo arquivístico, NOBRADE)</dd>
          <dt>Fundo/Coleção</dt><dd>{{ doc.fundoColecao || '—' }}</dd>
          <dt>Condição de acesso</dt><dd>{{ doc.condicaoAcesso || 'A definir na validação' }} · reprodução sempre restrita</dd>
        </dl>
        <p *ngIf="doc.status === 'Rejeitado' && doc.motivoRejeicao" class="error-box">Motivo da rejeição: {{ doc.motivoRejeicao }}</p>
        <div class="actions" style="margin-top:20px">
          <button *ngIf="doc.status === 'Pendente de revisão'" class="btn-primary" type="button" (click)="irValidacao()">Abrir na Validação</button>
          <button *ngIf="doc.status === 'Pronto para envio' || doc.status === 'Falha no envio'" class="btn-primary" type="button" (click)="irTransferencia()">Abrir na Transferência</button>
        </div>
      </section>
    </ng-container>
    <ng-template #naoEncontrado><div class="card empty-state"><strong>Documento não encontrado</strong><p>Ele pode ter sido removido ou o endereço está errado.</p><button class="btn-primary" type="button" (click)="voltar()">Voltar para Relatórios</button></div></ng-template>
  </app-shell>`,
})
export class DocumentoDetalheComponent {
  formato = formatoArquivo;
  classe = classeStatus;
  doc?: Documento;
  constructor(private router: Router, private fluxo: FluxoService) {
    const id = Number(window.location.pathname.split('/').pop());
    this.doc = this.fluxo.buscar(id);
  }
  voltar(): void { void this.router.navigate(['/relatorios']); }
  irValidacao(): void { void this.router.navigate(['/validacao'], { queryParams: { doc: this.doc?.id } }); }
  irTransferencia(): void { void this.router.navigate(['/transferencia']); }
}
