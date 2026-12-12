/** Rótulos consistentes de formato e status, usados em todas as telas. */
export function formatoArquivo(nome: string): string {
  const ext = (nome.split('.').pop() || '').toLowerCase();
  const mapa: Record<string, string> = { jpg: 'JPEG', jpeg: 'JPEG', png: 'PNG', pdf: 'PDF', xlsx: 'XLSX', xls: 'XLS' };
  return mapa[ext] ?? (ext ? ext.toUpperCase() : 'Arquivo');
}

export function classeStatus(status: string): string {
  if (/enviado|aprovado|conclu/i.test(status)) return 'badge-ok';
  if (/falha|rejeitado/i.test(status)) return 'badge-err';
  if (/pendente|enviando|processando|aguardando/i.test(status)) return 'badge-warn';
  return 'badge-info';
}
