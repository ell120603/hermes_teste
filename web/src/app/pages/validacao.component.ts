import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ShellComponent } from '../shared/shell.component';
import { VoltarComponent } from '../shared/voltar.component';
import { AuthService } from '../auth/auth.service';
import { formatoArquivo } from '../shared/formato';

@Component({
  selector: 'app-validacao', standalone: true, imports: [CommonModule, FormsModule, ShellComponent, VoltarComponent],
  template: `
  <app-shell active="validacao">
    <app-voltar fallback="/selecao"></app-voltar>
    <h1 class="page-title">Validação de IA</h1>
    <p class="page-sub">Confira e corrija o que a IA extraiu antes de aprovar. <span *ngIf="somenteLeitura" class="badge badge-info">Consulta sem edição</span></p>
    <div *ngIf="msg" class="success-box">{{ msg }}</div>
    <div *ngIf="rejeitado" class="error-box">Documento rejeitado. Motivo registrado: {{ motivo }} <button class="btn-secondary" type="button" (click)="voltarArquivos()">Voltar para Seleção</button></div>
    <div class="split">
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <span><strong>{{ previewNome }}</strong> <span class="badge badge-info">{{ formato(previewNome) }}</span></span>
          <span class="actions"><button class="btn-secondary" type="button" (click)="zoom(-10)" aria-label="Diminuir zoom">−</button><span>{{ zoomPct }}%</span><button class="btn-secondary" type="button" (click)="zoom(10)" aria-label="Aumentar zoom">+</button></span>
        </div>
        <div class="preview">
          <img *ngIf="previewUrl" [src]="previewUrl" [alt]="'Pré-visualização de ' + previewNome" style="max-width:100%;border-radius:8px;transform-origin:top center" [style.transform]="'scale(' + zoomPct/100 + ')'">
          <div *ngIf="!previewUrl" class="doc-page" [style.transform]="'scale(' + zoomPct/100 + ')'">
            <p class="eyebrow">CHCM · Mackenzie</p><h2>Comprovante</h2>
            <p>Comprovante de pagamento referente à prestação de serviços de consultoria, emitido em dezembro de 2026.</p>
            <p class="note">Pré-visualização do documento original (exemplo). Pagador e beneficiário identificados no documento.</p>
            <hr><p><strong>Código de referência:</strong> {{ codigo }}</p><p><strong>Data:</strong> {{ dataDoc }}</p>
          </div>
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center"><label for="descricao" style="margin:0">Descrição resumida</label><span class="badge badge-info">Sugerido pela IA</span></div>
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
        <p class="note">Curadoria humana: a IA sugere, você decide. Só após aprovar os dados seguem para a Transferência ABCD.</p>
      </section>
    </div>

    <div *ngIf="modalRejeicao" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="rej-title">
      <div class="modal">
        <h2 id="rej-title">Rejeitar documento?</h2>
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
  user = this.auth.current();
  somenteLeitura = this.user?.perfil === 'leitor';
  zoomPct = 100; msg = ''; rejeitado = false; modalRejeicao = false; motivo = ''; erroPalavra = ''; erroAprovar = '';
  previewUrl = ''; previewNome = 'comprovante_01.jpg';
  descricao = 'Comprovante de pagamento referente à prestação de serviços de consultoria, emitido em dezembro de 2026, com identificação do pagador e do beneficiário.';
  autores = ['Carlos Silva', 'Ana Souza'];
  participantes = ['Mariana Costa', 'Pedro Alves'];
  palavras = ['comprovante', 'pagamento', 'consultoria', 'financeiro', 'CHCM'];
  novoAutor = ''; novoParticipante = ''; novaPalavra = '';
  codigo = 'BR SPUPM CHCM-03-04-0005'; titulo = 'Comprovante de pagamento — consultoria'; dataDoc = '03/12/2026';
  nivel = 'Item documental'; dimensao = '1 item · imagem JPEG'; produtor = 'Centro Histórico e Cultural Mackenzie (CHCM)';
  historia = 'Documento produzido no âmbito das atividades administrativas do CHCM, ligado à memória institucional da Universidade Presbiteriana Mackenzie.';
  ambito = 'Comprovante financeiro com identificação de pagador, beneficiário, valor e serviço de consultoria prestado.';
  acesso = 'Acesso mediante autorização do acervo; reprodução conforme regras do CHCM.';
  notas = 'Conferir a anotação no verso do documento antes do envio ao ABCD.';
  constructor(private auth: AuthService, private router: Router) {
    // Prévia real do JPEG escolhido na Seleção (guardada na sessão).
    try {
      const raw = sessionStorage.getItem('hermes-preview-validacao');
      if (raw) { const p = JSON.parse(raw) as { nome: string; dataUrl: string }; this.previewNome = p.nome; this.previewUrl = p.dataUrl; }
    } catch { /* sem prévia: mostra a folha de exemplo */ }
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
    if (!this.descricao.trim() || !this.autores.length) {
      this.erroAprovar = 'Não dá para aprovar sem descrição e sem pelo menos um autor. Complete os campos e tente de novo.';
      return;
    }
    // Alimenta a fila da Transferência ABCD e navega direto para lá.
    try {
      const fila = JSON.parse(localStorage.getItem('hermes-fila-transferencia') || '[]') as { arquivo: string; tamanho: string; codigo: string }[];
      if (!fila.some((i) => i.codigo === this.codigo)) {
        fila.unshift({ arquivo: this.previewNome, tamanho: '—', codigo: this.codigo });
        localStorage.setItem('hermes-fila-transferencia', JSON.stringify(fila.slice(0, 10)));
      }
    } catch { /* mock local */ }
    this.auth.registrarAuditoria('Validação', `Documento ${this.codigo} aprovado e encaminhado à Transferência ABCD.`);
    sessionStorage.setItem('hermes-toast', `Documento ${this.codigo} aprovado e salvo. Ele entrou na fila da Transferência ABCD abaixo.`);
    void this.router.navigate(['/transferencia']);
  }
  abrirRejeicao(): void { this.modalRejeicao = true; }
  confirmarRejeicao(): void {
    if (!this.motivo.trim()) return;
    this.modalRejeicao = false; this.rejeitado = true;
    // Motivo guardado e visível no histórico/auditoria, não só na tela.
    try {
      const lista = JSON.parse(localStorage.getItem('hermes-rejeicoes') || '[]') as unknown[];
      lista.unshift({ quando: new Date().toLocaleString('pt-BR'), acao: 'Rejeitado', documento: `${this.codigo} — ${this.titulo}`, status: `Motivo: ${this.motivo.trim()}`, usuario: this.user?.email || '' });
      localStorage.setItem('hermes-rejeicoes', JSON.stringify(lista.slice(0, 50)));
    } catch { /* mock local */ }
    this.auth.registrarAuditoria('Validação', `Documento ${this.codigo} rejeitado. Motivo: ${this.motivo.trim()}`);
  }
  voltarArquivos(): void { void this.router.navigate(['/selecao']); }
}
