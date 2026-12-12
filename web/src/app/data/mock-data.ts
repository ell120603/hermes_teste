export interface Documento {
  id: number;
  arquivo: string;
  titulo: string;
  codigo: string;
  data: string;
  dataOperacao: string;
  status: 'Enviado ao ABCD' | 'Pendente de revisão' | 'Falha no envio' | 'Pronto para envio';
  lote: string;
  tamanho: string;
  autores: string[];
  participantes: string[];
  palavrasChave: string[];
  descricao: string;
}

export const DOCUMENTOS: Documento[] = [
  { id: 1, arquivo: 'documento_01.pdf', titulo: 'Ata de reunião da diretoria do CHCM', codigo: 'BR SPUPM CHCM-01-01-0001', data: '05/12/2026', dataOperacao: '2026-12-05', status: 'Enviado ao ABCD', lote: 'Lote 12', tamanho: '1,2 MB', autores: ['Carlos Silva'], participantes: ['Mariana Costa'], palavrasChave: ['ata', 'diretoria', 'CHCM', 'reunião', 'memória'], descricao: 'Ata referente à reunião de diretoria, com deliberações administrativas e encaminhamentos para catalogação.' },
  { id: 2, arquivo: 'documento_02.pdf', titulo: 'Relatório anual de atividades do acervo', codigo: 'BR SPUPM CHCM-01-02-0002', data: '05/12/2026', dataOperacao: '2026-12-05', status: 'Enviado ao ABCD', lote: 'Lote 12', tamanho: '1,8 MB', autores: ['Ana Souza'], participantes: ['Pedro Alves'], palavrasChave: ['relatório', 'acervo', 'atividades', 'CHCM', 'preservação'], descricao: 'Relatório anual com ações de preservação, atendimento a pesquisadores e estatísticas do acervo.' },
  { id: 3, arquivo: 'documento_03.pdf', titulo: 'Correspondência administrativa — Mackenzie', codigo: 'BR SPUPM CHCM-02-01-0003', data: '04/12/2026', dataOperacao: '2026-12-04', status: 'Enviado ao ABCD', lote: 'Lote 11', tamanho: '0,9 MB', autores: ['Mariana Costa'], participantes: ['Carlos Silva'], palavrasChave: ['correspondência', 'Mackenzie', 'administração', 'ofício', 'história'], descricao: 'Correspondência administrativa relacionada à organização e manutenção do acervo histórico.' },
  { id: 4, arquivo: 'contrato_final.pdf', titulo: 'Contrato de prestação de serviços de consultoria', codigo: 'BR SPUPM CHCM-03-04-0004', data: '04/12/2026', dataOperacao: '2026-12-04', status: 'Pendente de revisão', lote: 'Lote 11', tamanho: '75,2 MB', autores: ['Carlos Silva', 'Ana Souza'], participantes: ['Mariana Costa', 'Pedro Alves'], palavrasChave: ['contrato', 'consultoria', 'prestação de serviços', 'administração', 'CHCM'], descricao: 'Comprovante e contrato referentes à prestação de serviços de consultoria, emitidos em dezembro de 2026, com identificação do pagador e do beneficiário.' },
  { id: 5, arquivo: 'comprovante_01.jpeg', titulo: 'Comprovante de pagamento — consultoria', codigo: 'BR SPUPM CHCM-03-04-0005', data: '03/12/2026', dataOperacao: '2026-12-03', status: 'Enviado ao ABCD', lote: 'Lote 10', tamanho: '226,61 MB', autores: ['Carlos Silva', 'Ana Souza'], participantes: ['Mariana Costa', 'Pedro Alves'], palavrasChave: ['comprovante', 'pagamento', 'consultoria', 'financeiro', 'CHCM'], descricao: 'Comprovante de pagamento referente à prestação de serviços de consultoria, emitido em dezembro de 2026, com identificação do pagador e do beneficiário.' },
  { id: 6, arquivo: 'relatorio_final.xlsx', titulo: 'Planilha de controle de lotes (exemplo)', codigo: 'BR SPUPM CHCM-04-01-0006', data: '03/12/2026', dataOperacao: '2026-12-03', status: 'Falha no envio', lote: 'Lote 10', tamanho: '4,6 MB', autores: ['Equipe CHCM'], participantes: [], palavrasChave: ['controle', 'lotes', 'planilha', 'ABCD', 'envio'], descricao: 'Registro de controle de lote com falha de envio ao Sistema ABCD, aguardando reenvio.' },
  { id: 7, arquivo: 'documento_04.pdf', titulo: 'Fotografia do prédio histórico — fachada', codigo: 'BR SPUPM CHCM-05-02-0007', data: '02/12/2026', dataOperacao: '2026-12-02', status: 'Pendente de revisão', lote: 'Lote 13', tamanho: '2,4 MB', autores: ['Acervo Fotográfico'], participantes: ['Ana Souza'], palavrasChave: ['fotografia', 'fachada', 'patrimônio', 'Mackenzie', 'arquitetura'], descricao: 'Registro fotográfico da fachada do prédio histórico, com identificação do local e da data aproximada.' },
  { id: 8, arquivo: 'documento_05.pdf', titulo: 'Inventário de fundos documentais', codigo: 'BR SPUPM CHCM-01-03-0008', data: '01/12/2026', dataOperacao: '2026-12-01', status: 'Enviado ao ABCD', lote: 'Lote 09', tamanho: '1,1 MB', autores: ['Pedro Alves'], participantes: ['Mariana Costa'], palavrasChave: ['inventário', 'fundos', 'NOBRADE', 'descrição', 'arquivo'], descricao: 'Inventário dos fundos documentais com níveis de descrição conforme a NOBRADE.' },
];

export interface UsuarioMock {
  id: number;
  nome: string;
  email: string;
  perfil: 'Admin' | 'Gestor do Acervo' | 'Catalogador' | 'Leitor / Analista';
  ativo: boolean;
}

export const USUARIOS_INICIAIS: UsuarioMock[] = [
  { id: 1, nome: 'Eliel Câmara', email: 'admin@hermes.local', perfil: 'Admin', ativo: true },
  { id: 2, nome: 'Gestor do Acervo', email: 'gestor@hermes.local', perfil: 'Gestor do Acervo', ativo: true },
  { id: 3, nome: 'Catalogador do CHCM', email: 'catalogador@hermes.local', perfil: 'Catalogador', ativo: true },
  { id: 4, nome: 'Leitor do CHCM', email: 'leitor@hermes.local', perfil: 'Leitor / Analista', ativo: true },
  { id: 5, nome: 'Carlos Silva', email: 'carlos@hermes.com', perfil: 'Catalogador', ativo: true },
  { id: 6, nome: 'Ana Souza', email: 'ana@hermes.com', perfil: 'Catalogador', ativo: true },
  { id: 7, nome: 'Mariana Costa', email: 'mariana@hermes.com', perfil: 'Catalogador', ativo: true },
  { id: 8, nome: 'Pedro Alves', email: 'pedro@hermes.com', perfil: 'Catalogador', ativo: false },
];

export const AUDITORIA = [
  { quando: '12/12/2026 12:31', usuario: 'admin@hermes.local', acao: 'Login', detalhe: 'Acesso ao Início' },
  { quando: '12/12/2026 11:58', usuario: 'catalogador@hermes.local', acao: 'Validação', detalhe: 'Documento BR SPUPM CHCM-03-04-0004 aprovado e encaminhado à Transferência ABCD' },
  { quando: '12/12/2026 11:20', usuario: 'gestor@hermes.local', acao: 'Gestão de usuários', detalhe: 'Usuário pedro@hermes.com desativado' },
  { quando: '11/12/2026 16:20', usuario: 'catalogador@hermes.local', acao: 'Validação', detalhe: 'Documento BR SPUPM CHCM-03-04-0005 aprovado' },
  { quando: '11/12/2026 15:03', usuario: 'gestor@hermes.local', acao: 'Transferência ABCD', detalhe: 'Lote 12 enviado ao ABCD (6 documentos)' },
  { quando: '11/12/2026 10:44', usuario: 'catalogador@hermes.local', acao: 'Seleção de arquivos', detalhe: 'Arquivo comprovante_01.jpeg (JPEG) adicionado para processamento' },
  { quando: '10/12/2026 14:12', usuario: 'admin@hermes.local', acao: 'Configurações', detalhe: 'Tema alterado para Escuro' },
  { quando: '10/12/2026 09:14', usuario: 'admin@hermes.local', acao: 'Configurações', detalhe: 'Tema alterado para Claro' },
  { quando: '09/12/2026 15:52', usuario: 'catalogador@hermes.local', acao: 'Validação', detalhe: 'Documento BR SPUPM CHCM-04-01-0006 rejeitado. Motivo: planilha fora do escopo de extração' },
  { quando: '09/12/2026 14:31', usuario: 'leitor@hermes.local', acao: 'Relatórios', detalhe: 'Exportação CSV gerada (6 documentos)' },
  { quando: '09/12/2026 11:05', usuario: 'leitor@hermes.local', acao: 'Consulta', detalhe: 'Documento BR SPUPM CHCM-01-01-0001 consultado' },
  { quando: '08/12/2026 17:40', usuario: 'admin@hermes.local', acao: 'Gestão de usuários', detalhe: 'Usuária ana@hermes.com criada com perfil Catalogador' },
  { quando: '08/12/2026 09:02', usuario: 'gestor@hermes.local', acao: 'Login', detalhe: 'Acesso ao Início' },
  { quando: '07/12/2026 16:18', usuario: 'catalogador@hermes.local', acao: 'Transferência ABCD', detalhe: 'Falha no envio do Lote 10; reenvio solicitado' },
];

export interface HistoricoItem {
  quando: string;
  acao: string;
  documento: string;
  status: string;
  /** Dono do registro (e-mail): o Histórico em Configurações só mostra
   * os itens do usuário logado. */
  usuario: string;
}

export const HISTORICO: HistoricoItem[] = [
  { quando: '11/12/2026 16:20', acao: 'Aprovado', documento: 'BR SPUPM CHCM-03-04-0005 — Comprovante de pagamento', status: 'Enviado ao ABCD', usuario: 'catalogador@hermes.local' },
  { quando: '11/12/2026 11:08', acao: 'Edição de metadados', documento: 'BR SPUPM CHCM-03-04-0004 — Contrato de consultoria', status: 'Pendente de revisão', usuario: 'catalogador@hermes.local' },
  { quando: '10/12/2026 10:44', acao: 'Envio ao ABCD', documento: 'BR SPUPM CHCM-01-01-0001 — Ata de reunião', status: 'Enviado ao ABCD', usuario: 'catalogador@hermes.local' },
  { quando: '09/12/2026 15:52', acao: 'Rejeitado', documento: 'BR SPUPM CHCM-04-01-0006 — Planilha de controle', status: 'Falha no envio', usuario: 'catalogador@hermes.local' },
  { quando: '09/12/2026 14:31', acao: 'Exportação', documento: 'Relatórios — exportação CSV', status: 'Exportação concluída', usuario: 'leitor@hermes.local' },
  { quando: '09/12/2026 11:05', acao: 'Consulta', documento: 'BR SPUPM CHCM-01-01-0001 — Ata de reunião', status: 'Consulta registrada', usuario: 'leitor@hermes.local' },
];
