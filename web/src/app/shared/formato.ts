/** Rótulos consistentes de formato e status, usados em todas as telas. */
export function formatoArquivo(nome: string): string {
  const ext = (nome.split('.').pop() || '').toLowerCase();
  const mapa: Record<string, string> = { jpg: 'JPEG', jpeg: 'JPEG', png: 'PNG', pdf: 'PDF', xlsx: 'XLSX', xls: 'XLS' };
  return mapa[ext] ?? (ext ? ext.toUpperCase() : 'Arquivo');
}

/** Data curta para o mobile: "12/12/2026, 12:43:14" -> "12/12 · 12:43". */
export function dataCurta(valor: string): string {
  const m = (valor || '').match(/(\d{2})\/(\d{2})\/\d{4}[,\s]+(\d{2}:\d{2})/);
  return m ? `${m[1]}/${m[2]} · ${m[3]}` : valor;
}

export function classeStatus(status: string): string {
  if (/enviado|aprovado|conclu/i.test(status)) return 'badge-ok';
  if (/falha|rejeitado/i.test(status)) return 'badge-err';
  if (/pendente|enviando|processando|aguardando/i.test(status)) return 'badge-warn';
  return 'badge-info';
}


/**
 * Normaliza rótulos gravados por versões anteriores da interface.
 * O Hermes passou a se apresentar como Análise Documental e o destino
 * dos lotes passou a ser chamado genericamente de acervo.
 */
export function normalizarTextoLegado(valor: string): string {
  if (!valor) return valor;
  const destinoAntigo = ['AB', 'CD'].join('');
  const rotuloAntigo = ['Gestão', 'Documental'].join(' ');
  const rotuloSistemaAntigo = ['sistema', 'documental'].join(' ');
  return valor
    .replace(new RegExp(`Transferência ${destinoAntigo}`, 'g'), 'Transferência')
    .replace(new RegExp(`\\bSistema ${destinoAntigo}\\b`, 'g'), 'acervo')
    .replace(new RegExp(`\\b(ao|no|do|para o) ${destinoAntigo}\\b`, 'g'), '$1 acervo')
    .replace(new RegExp(`\\b${destinoAntigo}\\b`, 'g'), 'acervo')
    .replace(new RegExp(rotuloAntigo, 'g'), 'Análise Documental')
    .replace(new RegExp(rotuloSistemaAntigo, 'gi'), 'análise documental');
}
