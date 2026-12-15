import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { formatoArquivo } from '../shared/formato';
import { FluxoService, LIMITE_FILA_VALIDACAO } from '../data/fluxo.service';

interface Arquivo {
  nome: string; tamanho: string; bytes: number; tipo: string;
  estado: 'pronto' | 'extraindo' | 'ok' | 'erro';
  confianca?: number; texto?: string; precisaVisao?: boolean; previewUrl?: string;
}
interface Recusado { nome: string; motivo: string; }

@Component({
  selector: 'app-arquivos', standalone: true, imports: [CommonModule, RouterLink, ShellComponent],
  template: `
  <app-shell active="arquivos">
    <h1 class="page-title">Seleção de Arquivos</h1>
    <p class="page-sub">Envie <strong>1 arquivo por vez</strong> para a IA extrair o resumo, autores e participantes. O sistema identifica o formato (JPEG ou PDF) sozinho. Depois de processar, você pode enviar o próximo — os documentos acumulam na fila de validação.</p>

    <div class="summary-strip" aria-label="Situação da fila de validação">
      <span class="summary-item"><strong>{{ fila }}/{{ limiteFila }}</strong>na fila de validação</span>
      <span class="summary-item"><strong>{{ arquivo ? 1 : 0 }}/1</strong>arquivo neste envio</span>
      <a class="btn-secondary" routerLink="/validacao">Abrir Validação →</a>
    </div>
    <div *ngIf="filaCheia" class="error-box" role="alert">
      <strong>Fila de validação cheia ({{ fila }} de {{ limiteFila }}).</strong>
      Valide ou rejeite um documento na <a routerLink="/validacao">Validação de IA</a> para liberar espaço antes de enviar outro arquivo para a IA.
    </div>

    <div class="dropzone" [class.drag]="arrastando" [class.dropzone-disabled]="filaCheia"
      (dragover)="arrastar($event,true)" (dragleave)="arrastar($event,false)" (drop)="soltar($event)">
      <strong>Arraste e solte 1 arquivo aqui</strong>
      <p class="note">ou selecione pelo botão abaixo · o sistema identifica o formato (JPEG ou PDF) · 1 arquivo por vez</p>
      <div class="actions" style="justify-content:center">
        <button class="btn-secondary" type="button" (click)="escolher(entrada)">Selecionar arquivo</button>
        <button *ngIf="!arquivo" class="btn-link" type="button" (click)="usarExemplo()">Usar arquivo de exemplo</button>
      </div>
      <!-- Sem "multiple": o seletor já nasce de 1 arquivo por vez.
           Sem limite de tamanho: arquivo grande é aceito. -->
      <input #entrada type="file" hidden accept="image/jpeg,application/pdf" (change)="aoSelecionar(entrada)">
    </div>

    <div *ngIf="erro" class="error-box" role="alert">{{ erro }}</div>
    <div *ngIf="recusados.length" class="card" style="margin-top:14px" role="alert">
      <strong>Arquivos que não entraram</strong>
      <p class="error-text" *ngFor="let r of recusados" style="margin:8px 0">✕ {{ r.nome }} — {{ r.motivo }}</p>
      <button class="btn-secondary" type="button" (click)="recusados=[]">Limpar lista</button>
    </div>
    <div *ngIf="sucesso" class="success-box">{{ sucesso }}</div>

    <div *ngIf="!arquivo" class="card empty-state" style="margin-top:18px">
      <strong>Nenhum arquivo selecionado</strong>
      <p>Arraste ou selecione 1 arquivo para começar. Ele entra na fila de validação depois do processamento.</p>
    </div>

    <div *ngIf="arquivo as a" class="card" style="margin-top:14px">
      <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap">
        <span style="display:flex;align-items:center;gap:12px;min-width:0">
          <img *ngIf="a.previewUrl" [src]="a.previewUrl" [alt]="'Prévia de ' + a.nome" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--border)">
          <span style="min-width:0"><strong class="file-name">{{ a.nome }}</strong><br>
          <span class="file-meta"><span class="badge badge-info">{{ a.tipo }}</span> {{ a.tamanho }} · {{ rotuloEstado(a.estado) }}</span></span>
        </span>
        <button class="btn-danger-outline" type="button" [disabled]="processando" (click)="remover()">✕ Remover</button>
      </div>
      <p *ngIf="a.estado==='extraindo' || processando" class="note">Em processamento — extraindo descrição, autores e participantes…</p>
      <div *ngIf="a.estado==='extraindo' || processando" class="progress" role="progressbar" aria-label="Processamento com IA" [attr.aria-valuenow]="progresso"><div [style.width.%]="progresso"></div></div>
      <div *ngIf="a.estado==='ok' && !processando">
        <p><span class="badge badge-ok">Pronto para processar</span> <span class="note">confiança da extração: {{ a.confianca }}% (simulado)</span></p>
        <p *ngIf="a.precisaVisao" class="error-text">Precisa de revisão visual — página com confiança baixa no OCR simulado.</p>
        <pre style="white-space:pre-wrap;background:var(--surface-2);border-radius:8px;padding:12px">{{ a.texto }}</pre>
      </div>
    </div>

    <p class="note" style="margin-top:16px">1 arquivo por envio para a IA · fila de validação com até {{ limiteFila }} documentos</p>
    <button class="btn-primary" type="button" style="width:100%" [disabled]="processando || !arquivo" (click)="processar()">
      {{ processando ? 'Processando com IA…' : 'Processar com IA → Validação' }}
    </button>
  </app-shell>`,
})
export class ArquivosComponent {
  arrastando = false; erro = ''; sucesso = ''; processando = false; progresso = 0;
  recusados: Recusado[] = [];
  arquivo: Arquivo | null = null;
  limiteFila = LIMITE_FILA_VALIDACAO;

  constructor(private router: Router, private fluxo: FluxoService) {}

  get fila(): number { return this.fluxo.filaValidacao().length; }
  get filaCheia(): boolean { return this.fluxo.filaValidacaoCheia(); }

  arrastar(ev: DragEvent, on: boolean): void { ev.preventDefault(); this.arrastando = on; }
  soltar(ev: DragEvent): void {
    ev.preventDefault(); this.arrastando = false;
    this.adicionar(Array.from(ev.dataTransfer?.files ?? []));
  }
  escolher(entrada: HTMLInputElement): void {
    if (!this.podeReceber()) return;
    entrada.click();
  }
  aoSelecionar(entrada: HTMLInputElement): void {
    this.adicionar(Array.from(entrada.files ?? []));
    entrada.value = '';
  }

  /** Pré-checagens com mensagem clara antes de abrir o seletor. */
  private podeReceber(): boolean {
    this.erro = '';
    if (this.filaCheia) {
      this.erro = `Fila de validação cheia (${this.fila} de ${this.limiteFila}). Valide ou rejeite um documento antes de enviar outro arquivo para a IA.`;
      return false;
    }
    if (this.arquivo) {
      this.erro = `Já há 1 arquivo neste envio (${this.arquivo.nome}). Processe com a IA ou remova ele para escolher outro — é 1 arquivo por vez.`;
      return false;
    }
    return true;
  }

  adicionar(files: File[]): void {
    this.erro = ''; this.sucesso = '';
    if (!files.length) return;
    if (!this.podeReceber()) {
      files.forEach((f) => this.recusados.unshift({ nome: f.name, motivo: this.erro }));
      return;
    }
    // 1 por vez: entra só o primeiro; os demais são listados como recusados.
    const [primeiro, ...extras] = files;
    extras.forEach((f) => this.recusados.unshift({
      nome: f.name,
      motivo: 'não entrou agora: o envio para a IA é de 1 arquivo por vez. Envie este depois de processar o anterior.',
    }));
    if (extras.length) {
      this.erro = `Você tentou enviar ${files.length} arquivos de uma vez. Entrou só o primeiro (${primeiro.name}) — a IA processa 1 arquivo por vez. Os outros estão listados abaixo para enviar em seguida.`;
    }
    const f = primeiro;
    const nome = f.name.toLowerCase();
    const recusar = (motivo: string) => {
      this.recusados.unshift({ nome: f.name, motivo });
      this.erro = `${f.name}: ${motivo}`;
    };
    if (nome.endsWith('.xlsx') || nome.endsWith('.xls')) { recusar('planilha XLSX não é aceita aqui. Envie um arquivo JPEG ou PDF.'); return; }
    if (!/\.(jpe?g|pdf)$/.test(nome)) { recusar('formato não aceito. Envie um arquivo JPEG ou PDF.'); return; }
    // Sem limite de tamanho (decisão do Eliel, 15/12/2026): arquivo
    // grande — documento com muitas páginas, mapa, grande formato —
    // é aceito do mesmo jeito.
    if (this.fluxo.jaExisteArquivo(f.name)) { recusar('este arquivo já está no fluxo (fila de validação, transferência ou relatórios).'); return; }

    const item: Arquivo = {
      nome: f.name, bytes: f.size, tamanho: this.fmt(f.size),
      tipo: formatoArquivo(f.name), estado: 'extraindo',
    };
    if (item.tipo === 'JPEG') {
      item.previewUrl = URL.createObjectURL(f);
      // Prévia real também na Validação (só imagens pequenas, na sessão).
      if (f.size <= 2 * 1024 * 1024) {
        const leitorArquivo = new FileReader();
        leitorArquivo.onload = () => {
          try {
            const mapa = JSON.parse(sessionStorage.getItem('hermes-previews-validacao') || '{}') as Record<string, string>;
            mapa[f.name] = String(leitorArquivo.result);
            sessionStorage.setItem('hermes-previews-validacao', JSON.stringify(mapa));
          } catch { /* imagem grande demais para a sessão */ }
        };
        leitorArquivo.readAsDataURL(f);
      }
    }
    this.arquivo = item;
    this.progresso = 30;
    setTimeout(() => {
      item.estado = 'ok';
      item.confianca = 88 + (f.name.length % 10);
      item.precisaVisao = item.confianca < 90;
      item.texto = `Texto extraído (simulado) de ${f.name}: documento do acervo arquivístico do CHCM/Mackenzie, aguardando validação humana dos campos NOBRADE.`;
      this.progresso = 100;
    }, 700);
    if (!this.erro) this.sucesso = 'Arquivo selecionado. Clique em Processar com IA para ele entrar na fila de validação.';
  }

  usarExemplo(): void {
    if (!this.podeReceber()) return;
    const nome = `documento_exemplo_${this.fila + 1}.pdf`;
    if (this.fluxo.jaExisteArquivo(nome)) {
      this.erro = 'O arquivo de exemplo já está no fluxo. Valide ou rejeite ele antes de usar outro exemplo.';
      return;
    }
    this.arquivo = {
      nome, tamanho: '1,8 MB', bytes: 1.8 * 1024 * 1024, tipo: 'PDF', estado: 'ok',
      confianca: 93, precisaVisao: false,
      texto: 'Texto extraído (simulado): documento do acervo arquivístico do CHCM/Mackenzie, aguardando validação humana dos campos NOBRADE.',
    };
    this.erro = ''; this.sucesso = 'Arquivo de exemplo selecionado. Clique em Processar com IA.';
  }

  rotuloEstado(estado: Arquivo['estado']): string {
    return {
      pronto: 'Aguardando processamento', extraindo: 'Em processamento',
      ok: 'Pronto para processar', erro: 'Falha no processamento',
    }[estado];
  }

  remover(): void {
    this.arquivo = null; this.erro = ''; this.sucesso = ''; this.progresso = 0;
  }

  processar(): void {
    this.erro = '';
    if (!this.arquivo) { this.erro = 'Selecione 1 arquivo para processar.'; return; }
    if (this.filaCheia) {
      this.erro = `Fila de validação cheia (${this.fila} de ${this.limiteFila}). Valide ou rejeite um documento antes de enviar outro arquivo para a IA.`;
      return;
    }
    const arquivo = this.arquivo;
    this.processando = true; this.progresso = 15;
    const timer = setInterval(() => { this.progresso = Math.min(95, this.progresso + 20); }, 250);
    setTimeout(() => {
      clearInterval(timer); this.progresso = 100;
      const doc = this.fluxo.adicionarValidacao({
        arquivo: arquivo.nome,
        tamanho: arquivo.tamanho,
        descricao: arquivo.texto
          ? `Resumo sugerido pela IA a partir de ${arquivo.nome}: documento do acervo arquivístico do CHCM/Mackenzie, com autores e participantes a confirmar na validação humana.`
          : 'Resumo sugerido pela IA, a confirmar na validação humana.',
      });
      this.processando = false;
      if (!doc) {
        this.erro = `Fila de validação cheia (${this.fila} de ${this.limiteFila}). Valide ou rejeite um documento antes de enviar outro arquivo para a IA.`;
        return;
      }
      sessionStorage.setItem(
        'hermes-toast-validacao',
        `${arquivo.nome} processado e entrou na fila de validação (${this.fila} de ${this.limiteFila}). Você já pode enviar o próximo arquivo na Seleção.`,
      );
      void this.router.navigate(['/validacao'], { queryParams: { doc: doc.id } });
    }, 1300);
  }

  private fmt(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2).replace('.', ',')} MB`;
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2).replace('.', ',')} GB`;
  }
}
