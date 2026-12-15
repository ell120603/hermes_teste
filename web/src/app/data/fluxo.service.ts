import { Injectable } from '@angular/core';
import { DOCUMENTOS, Documento } from './mock-data';
import { normalizarTextoLegado } from '../shared/formato';

/** Limites do fluxo (decisão do produto):
 * - upload para a IA: 1 arquivo por vez;
 * - fila de validação: no máximo 5 documentos aguardando revisão;
 * - envio ao acervo: lotes de até 10, selecionados de uma fila maior. */
export const LIMITE_FILA_VALIDACAO = 5;
export const LIMITE_LOTE_ACERVO = 10;

const CHAVE = 'hermes-fluxo-v3';

export interface EdicaoValidacao {
  descricao: string;
  autores: string[];
  participantes: string[];
  palavrasChave: string[];
  codigo: string;
  titulo: string;
  data: string;
  fundoColecao: string;
  /** Decisão humana do catalogador (a IA não gera condição de acesso). */
  condicaoAcesso: 'Livre' | 'Limitado' | 'Restrito';
}

/**
 * Estado único do fluxo Seleção → Validação → Transferência → Relatórios.
 * Mock persistido em localStorage para as filas e contadores ficarem
 * coerentes entre as telas (e sobreviverem ao recarregar a página).
 */
@Injectable({ providedIn: 'root' })
export class FluxoService {
  private docs: Documento[] = this.carregar();

  documentos(): Documento[] {
    return this.docs;
  }

  buscar(id: number): Documento | undefined {
    return this.docs.find((d) => d.id === id);
  }

  /** Documentos aguardando validação humana (máx. 5). */
  filaValidacao(): Documento[] {
    return this.docs.filter((d) => d.status === 'Pendente de revisão');
  }

  /** Aprovados aguardando lote (pode passar de 10) + falhas para reenvio. */
  filaTransferencia(): Documento[] {
    return this.docs.filter(
      (d) => d.status === 'Pronto para envio' || d.status === 'Falha no envio',
    );
  }

  filaValidacaoCheia(): boolean {
    return this.filaValidacao().length >= LIMITE_FILA_VALIDACAO;
  }

  jaExisteArquivo(nome: string): boolean {
    return this.docs.some(
      (d) => d.arquivo.toLowerCase() === nome.toLowerCase() && d.status !== 'Rejeitado',
    );
  }

  /**
   * Entra 1 documento processado pela IA na fila de validação.
   * Retorna o documento criado, ou null se a fila já tem 5.
   */
  adicionarValidacao(parcial: {
    arquivo: string;
    tamanho: string;
    descricao: string;
  }): Documento | null {
    if (this.filaValidacaoCheia()) return null;
    const id = Math.max(0, ...this.docs.map((d) => d.id)) + 1;
    const hoje = new Date();
    const doc: Documento = {
      id,
      arquivo: parcial.arquivo,
      titulo: this.tituloDoArquivo(parcial.arquivo),
      codigo: `BR SPUPM CHCM-06-02-${String(id).padStart(4, '0')}`,
      data: hoje.toLocaleDateString('pt-BR'),
      dataOperacao: hoje.toISOString().slice(0, 10),
      status: 'Pendente de revisão',
      lote: 'Aguardando validação',
      tamanho: parcial.tamanho,
      autores: ['Não identificado'],
      participantes: [],
      palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'],
      descricao: parcial.descricao,
      fundoColecao: '',
      condicaoAcesso: '',
    };
    this.docs.unshift(doc);
    this.salvar();
    return doc;
  }

  aprovar(id: number, edicao: EdicaoValidacao): Documento | undefined {
    const doc = this.buscar(id);
    if (!doc) return undefined;
    Object.assign(doc, edicao);
    doc.status = 'Pronto para envio';
    doc.lote = 'Aguardando lote';
    delete doc.motivoRejeicao;
    this.salvar();
    return doc;
  }

  rejeitar(id: number, motivo: string): Documento | undefined {
    const doc = this.buscar(id);
    if (!doc) return undefined;
    doc.status = 'Rejeitado';
    doc.lote = '—';
    doc.motivoRejeicao = motivo.trim();
    this.salvar();
    return doc;
  }

  /** Próximo número de lote, a partir dos lotes já enviados. */
  proximoLote(): string {
    const numeros = this.docs
      .map((d) => /^Lote (\d+)$/.exec(d.lote)?.[1])
      .filter((n): n is string => !!n)
      .map(Number);
    return `Lote ${String(Math.max(0, ...numeros) + 1).padStart(2, '0')}`;
  }

  marcarEnviado(id: number, lote: string): void {
    const doc = this.buscar(id);
    if (!doc) return;
    doc.status = 'Enviado ao acervo';
    doc.lote = lote;
    this.salvar();
  }

  marcarFalha(id: number, lote: string): void {
    const doc = this.buscar(id);
    if (!doc) return;
    doc.status = 'Falha no envio';
    doc.lote = lote;
    this.salvar();
  }

  private tituloDoArquivo(nome: string): string {
    const base = nome.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    return base ? base.charAt(0).toUpperCase() + base.slice(1) : 'Documento do acervo';
  }

  private carregar(): Documento[] {
    try {
      const raw = localStorage.getItem(CHAVE);
      if (raw) {
        const lista = JSON.parse(raw) as Documento[];
        if (Array.isArray(lista) && lista.length) {
          return lista.map((d) => ({
            ...d,
            // Migração de dados salvos antes da ata de 14/12/2026:
            // nomes no formato "Sobrenome, Nome" e campos novos vazios
            // (condição de acesso antiga não é inventada).
            autores: (d.autores || []).map(nomeAutoridade),
            participantes: (d.participantes || []).map(nomeAutoridade),
            fundoColecao: d.fundoColecao ?? '',
            condicaoAcesso: d.condicaoAcesso ?? '',
            status: normalizarTextoLegado(d.status) as Documento['status'],
            descricao: normalizarTextoLegado(d.descricao),
            palavrasChave: (d.palavrasChave || []).map(normalizarTextoLegado),
            motivoRejeicao: d.motivoRejeicao ? normalizarTextoLegado(d.motivoRejeicao) : d.motivoRejeicao,
          }));
        }
      }
    } catch { /* sem storage: usa o mock inicial */ }
    return DOCUMENTOS.map((d) => ({ ...d }));
  }

  private salvar(): void {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(this.docs));
    } catch { /* mock local */ }
  }
}

/** "Carlos Silva" -> "Silva, Carlos" (formato da base de autoridades).
 * Nomes já com vírgula e nomes de instituições ficam como estão. */
const NOMES_INSTITUICAO = ['Equipe CHCM', 'Acervo Fotográfico', 'Autor identificado pela IA'];
function nomeAutoridade(nome: string): string {
  const n = (nome || '').trim();
  if (!n || n.includes(',') || NOMES_INSTITUICAO.includes(n)) {
    return n === 'Autor identificado pela IA' ? 'Não identificado' : n;
  }
  const partes = n.split(/\s+/);
  if (partes.length < 2) return n;
  return `${partes[partes.length - 1]}, ${partes.slice(0, -1).join(' ')}`;
}
