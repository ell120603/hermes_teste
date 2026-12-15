export interface Documento {
  id: number;
  arquivo: string;
  titulo: string;
  codigo: string;
  data: string;
  dataOperacao: string;
  status: 'Enviado ao acervo' | 'Pendente de revisão' | 'Falha no envio' | 'Pronto para envio' | 'Rejeitado';
  motivoRejeicao?: string;
  lote: string;
  tamanho: string;
  autores: string[];
  participantes: string[];
  palavrasChave: string[];
  descricao: string;
  /** Fundo/Coleção (terminologia do CHCM; substitui "Nome do produtor"). */
  fundoColecao?: string;
  /** Condição de acesso: decisão humana do catalogador na validação,
   * nunca gerada pela IA. Vazio = ainda não marcada. */
  condicaoAcesso?: 'Livre' | 'Limitado' | 'Restrito' | '';
}

export const DOCUMENTOS: Documento[] = [
  { id: 1, arquivo: 'documento_01.pdf', titulo: 'Ata de reunião da diretoria do CHCM', codigo: 'BR SPUPM CHCM-01-01-0001', data: '05/12/2026', dataOperacao: '2026-12-05', status: 'Enviado ao acervo', lote: 'Lote 12', tamanho: '1,2 MB', autores: ['Silva, Carlos'], participantes: ['Costa, Mariana'], palavrasChave: ['ata', 'diretoria', 'CHCM', 'reunião', 'memória'], descricao: 'Ata referente à reunião de diretoria, com deliberações administrativas e encaminhamentos para catalogação.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 2, arquivo: 'documento_02.pdf', titulo: 'Relatório anual de atividades do acervo', codigo: 'BR SPUPM CHCM-01-02-0002', data: '05/12/2026', dataOperacao: '2026-12-05', status: 'Enviado ao acervo', lote: 'Lote 12', tamanho: '1,8 MB', autores: ['Souza, Ana'], participantes: ['Alves, Pedro'], palavrasChave: ['relatório', 'acervo', 'atividades', 'CHCM', 'preservação'], descricao: 'Relatório anual com ações de preservação, atendimento a pesquisadores e estatísticas do acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 3, arquivo: 'documento_03.pdf', titulo: 'Correspondência administrativa — Mackenzie', codigo: 'BR SPUPM CHCM-02-01-0003', data: '04/12/2026', dataOperacao: '2026-12-04', status: 'Enviado ao acervo', lote: 'Lote 11', tamanho: '0,9 MB', autores: ['Costa, Mariana'], participantes: ['Silva, Carlos'], palavrasChave: ['correspondência', 'Mackenzie', 'administração', 'ofício', 'história'], descricao: 'Correspondência administrativa relacionada à organização e manutenção do acervo histórico.' , fundoColecao: 'CHCM — Correspondências', condicaoAcesso: 'Limitado' },
  { id: 4, arquivo: 'contrato_final.pdf', titulo: 'Contrato de prestação de serviços de consultoria', codigo: 'BR SPUPM CHCM-03-04-0004', data: '04/12/2026', dataOperacao: '2026-12-04', status: 'Pendente de revisão', lote: 'Aguardando validação', tamanho: '75,2 MB', autores: ['Silva, Carlos', 'Souza, Ana'], participantes: ['Costa, Mariana', 'Alves, Pedro'], palavrasChave: ['contrato', 'consultoria', 'prestação de serviços', 'administração', 'CHCM'], descricao: 'Comprovante e contrato referentes à prestação de serviços de consultoria, emitidos em dezembro de 2026, com identificação do pagador e do beneficiário.' , fundoColecao: 'CHCM — Contratos e finanças', condicaoAcesso: '' },
  { id: 5, arquivo: 'comprovante_01.jpg', titulo: 'Comprovante de pagamento — consultoria', codigo: 'BR SPUPM CHCM-03-04-0005', data: '03/12/2026', dataOperacao: '2026-12-03', status: 'Enviado ao acervo', lote: 'Lote 10', tamanho: '8,4 MB', autores: ['Silva, Carlos', 'Souza, Ana'], participantes: ['Costa, Mariana', 'Alves, Pedro'], palavrasChave: ['comprovante', 'pagamento', 'consultoria', 'financeiro', 'CHCM'], descricao: 'Comprovante de pagamento referente à prestação de serviços de consultoria, emitido em dezembro de 2026, com identificação do pagador e do beneficiário.' , fundoColecao: 'CHCM — Contratos e finanças', condicaoAcesso: 'Restrito' },
  { id: 6, arquivo: 'relatorio_lote.pdf', titulo: 'Relatório de controle de lote do acervo', codigo: 'BR SPUPM CHCM-04-01-0006', data: '03/12/2026', dataOperacao: '2026-12-03', status: 'Falha no envio', lote: 'Lote 10', tamanho: '4,6 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Souza, Ana'], palavrasChave: ['controle', 'lotes', 'relatório', 'acervo', 'envio'], descricao: 'Relatório de controle de lote com falha de envio ao acervo, aguardando reenvio.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 7, arquivo: 'documento_04.pdf', titulo: 'Fotografia do prédio histórico — fachada', codigo: 'BR SPUPM CHCM-05-02-0007', data: '02/12/2026', dataOperacao: '2026-12-02', status: 'Pendente de revisão', lote: 'Aguardando validação', tamanho: '2,4 MB', autores: ['Acervo Fotográfico do CHCM'], participantes: ['Souza, Ana'], palavrasChave: ['fotografia', 'fachada', 'patrimônio', 'Mackenzie', 'arquitetura'], descricao: 'Registro fotográfico da fachada do prédio histórico, com identificação do local e da data aproximada.' , fundoColecao: 'CHCM — Acervo Fotográfico', condicaoAcesso: '' },
  { id: 8, arquivo: 'documento_05.pdf', titulo: 'Inventário de fundos documentais', codigo: 'BR SPUPM CHCM-01-03-0008', data: '01/12/2026', dataOperacao: '2026-12-01', status: 'Enviado ao acervo', lote: 'Lote 09', tamanho: '1,1 MB', autores: ['Alves, Pedro'], participantes: ['Costa, Mariana'], palavrasChave: ['inventário', 'fundos', 'NOBRADE', 'descrição', 'arquivo'], descricao: 'Inventário dos fundos documentais com níveis de descrição conforme a NOBRADE.' , fundoColecao: 'CHCM — Inventários e catálogos', condicaoAcesso: 'Limitado' },
  { id: 9, arquivo: 'ata_conselho.pdf', titulo: 'Ata do conselho curador do CHCM', codigo: 'BR SPUPM CHCM-01-01-0009', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pendente de revisão', lote: 'Aguardando validação', tamanho: '1,6 MB', autores: ['Costa, Mariana'], participantes: ['Silva, Carlos', 'Souza, Ana'], palavrasChave: ['ata', 'conselho', 'CHCM', 'curadoria', 'memória'], descricao: 'Ata do conselho curador com deliberações sobre preservação e acesso ao acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: '' },
  { id: 10, arquivo: 'documento_11.pdf', titulo: 'Correspondência com pesquisadores visitantes', codigo: 'BR SPUPM CHCM-06-01-0010', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '1,3 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Correspondências', condicaoAcesso: 'Limitado' },
  { id: 11, arquivo: 'foto_formatura_1958.jpg', titulo: 'Fotografia de formatura — turma de 1958', codigo: 'BR SPUPM CHCM-06-01-0011', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '5,1 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Acervo Fotográfico', condicaoAcesso: 'Limitado' },
  { id: 12, arquivo: 'documento_12.pdf', titulo: 'Inventário de fotografias do acervo', codigo: 'BR SPUPM CHCM-06-01-0012', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '2,0 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Inventários e catálogos', condicaoAcesso: 'Limitado' },
  { id: 13, arquivo: 'documento_13.pdf', titulo: 'Relatório de conservação preventiva', codigo: 'BR SPUPM CHCM-06-01-0013', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '1,7 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 14, arquivo: 'planta_campus.pdf', titulo: 'Planta do campus Higienópolis', codigo: 'BR SPUPM CHCM-06-01-0014', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '6,4 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 15, arquivo: 'documento_14.pdf', titulo: 'Ata de aquisição de fundos documentais', codigo: 'BR SPUPM CHCM-06-01-0015', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '0,8 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 16, arquivo: 'foto_biblioteca.jpg', titulo: 'Fotografia da biblioteca histórica', codigo: 'BR SPUPM CHCM-06-01-0016', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '4,2 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Acervo Fotográfico', condicaoAcesso: 'Limitado' },
  { id: 17, arquivo: 'documento_15.pdf', titulo: 'Catálogo de exposições do CHCM', codigo: 'BR SPUPM CHCM-06-01-0017', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '3,3 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Inventários e catálogos', condicaoAcesso: 'Limitado' },
  { id: 18, arquivo: 'documento_16.pdf', titulo: 'Contrato de doação de acervo bibliográfico', codigo: 'BR SPUPM CHCM-06-01-0018', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '1,9 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Contratos e finanças', condicaoAcesso: 'Restrito' },
  { id: 19, arquivo: 'documento_17.pdf', titulo: 'Correspondência da reitoria — 1972', codigo: 'BR SPUPM CHCM-06-01-0019', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '1,1 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Correspondências', condicaoAcesso: 'Limitado' },
  { id: 20, arquivo: 'foto_auditorio.jpg', titulo: 'Fotografia do auditório em evento acadêmico', codigo: 'BR SPUPM CHCM-06-01-0020', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '3,9 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Acervo Fotográfico', condicaoAcesso: 'Limitado' },
  { id: 21, arquivo: 'documento_18.pdf', titulo: 'Relatório de atendimento a pesquisadores', codigo: 'BR SPUPM CHCM-06-01-0021', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '1,4 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
  { id: 22, arquivo: 'documento_19.pdf', titulo: 'Inventário de periódicos históricos', codigo: 'BR SPUPM CHCM-06-01-0022', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '2,6 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Inventários e catálogos', condicaoAcesso: 'Limitado' },
  { id: 23, arquivo: 'documento_20.pdf', titulo: 'Ata de reunião da comissão de acervo', codigo: 'BR SPUPM CHCM-06-01-0023', data: '06/12/2026', dataOperacao: '2026-12-06', status: 'Pronto para envio', lote: 'Aguardando lote', tamanho: '0,9 MB', autores: ['Centro Histórico e Cultural Mackenzie (CHCM)'], participantes: ['Costa, Mariana'], palavrasChave: ['acervo', 'CHCM', 'Mackenzie', 'catalogação', 'memória'], descricao: 'Documento aprovado na validação humana, aguardando seleção para o próximo lote de envio ao acervo.' , fundoColecao: 'CHCM — Administração', condicaoAcesso: 'Limitado' },
];

export interface UsuarioMock {
  id: number;
  nome: string;
  email: string;
  perfil: 'Administrador' | 'Catalogador';
  ativo: boolean;
}

export const USUARIOS_INICIAIS: UsuarioMock[] = [
  { id: 1, nome: 'Eliel Câmara', email: 'admin@hermes.local', perfil: 'Administrador', ativo: true },
  { id: 3, nome: 'Catalogador do CHCM', email: 'catalogador@hermes.local', perfil: 'Catalogador', ativo: true },
  { id: 5, nome: 'Silva, Carlos', email: 'carlos@hermes.com', perfil: 'Catalogador', ativo: true },
  { id: 6, nome: 'Souza, Ana', email: 'ana@hermes.com', perfil: 'Catalogador', ativo: true },
  { id: 7, nome: 'Costa, Mariana', email: 'mariana@hermes.com', perfil: 'Catalogador', ativo: true },
  { id: 8, nome: 'Alves, Pedro', email: 'pedro@hermes.com', perfil: 'Catalogador', ativo: false },
];

export const AUDITORIA = [
  { quando: '12/12/2026 12:31', usuario: 'admin@hermes.local', acao: 'Login', detalhe: 'Acesso ao Início' },
  { quando: '12/12/2026 11:58', usuario: 'catalogador@hermes.local', acao: 'Validação', detalhe: 'Documento BR SPUPM CHCM-03-04-0004 aprovado e encaminhado à Transferência' },
  { quando: '12/12/2026 11:20', usuario: 'admin@hermes.local', acao: 'Gestão de usuários', detalhe: 'Usuário pedro@hermes.com desativado' },
  { quando: '11/12/2026 16:20', usuario: 'catalogador@hermes.local', acao: 'Validação', detalhe: 'Documento BR SPUPM CHCM-03-04-0005 aprovado' },
  { quando: '11/12/2026 15:03', usuario: 'catalogador@hermes.local', acao: 'Transferência', detalhe: 'Lote 12 enviado ao acervo (6 documentos)' },
  { quando: '11/12/2026 10:44', usuario: 'catalogador@hermes.local', acao: 'Seleção de arquivos', detalhe: 'Arquivo comprovante_01.jpeg (JPEG) adicionado para processamento' },
  { quando: '10/12/2026 14:12', usuario: 'admin@hermes.local', acao: 'Configurações', detalhe: 'Tema alterado para Escuro' },
  { quando: '10/12/2026 09:14', usuario: 'admin@hermes.local', acao: 'Configurações', detalhe: 'Tema alterado para Claro' },
  { quando: '09/12/2026 15:52', usuario: 'catalogador@hermes.local', acao: 'Validação', detalhe: 'Documento BR SPUPM CHCM-04-01-0006 com falha no envio ao acervo' },
  { quando: '09/12/2026 14:31', usuario: 'catalogador@hermes.local', acao: 'Relatórios', detalhe: 'Exportação CSV gerada (6 documentos)' },
  { quando: '09/12/2026 11:05', usuario: 'catalogador@hermes.local', acao: 'Consulta', detalhe: 'Documento BR SPUPM CHCM-01-01-0001 consultado' },
  { quando: '08/12/2026 17:40', usuario: 'admin@hermes.local', acao: 'Gestão de usuários', detalhe: 'Usuária ana@hermes.com criada com perfil Catalogador' },
  { quando: '08/12/2026 09:02', usuario: 'admin@hermes.local', acao: 'Login', detalhe: 'Acesso ao Início' },
  { quando: '07/12/2026 16:18', usuario: 'catalogador@hermes.local', acao: 'Transferência', detalhe: 'Falha no envio do Lote 10; reenvio solicitado' },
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
  { quando: '11/12/2026 16:20', acao: 'Aprovado', documento: 'BR SPUPM CHCM-03-04-0005 — Comprovante de pagamento', status: 'Enviado ao acervo', usuario: 'catalogador@hermes.local' },
  { quando: '11/12/2026 11:08', acao: 'Edição de metadados', documento: 'BR SPUPM CHCM-03-04-0004 — Contrato de consultoria', status: 'Pendente de revisão', usuario: 'catalogador@hermes.local' },
  { quando: '10/12/2026 10:44', acao: 'Envio ao acervo', documento: 'BR SPUPM CHCM-01-01-0001 — Ata de reunião', status: 'Enviado ao acervo', usuario: 'catalogador@hermes.local' },
  { quando: '09/12/2026 15:52', acao: 'Envio ao acervo', documento: 'BR SPUPM CHCM-04-01-0006 — Relatório de controle de lote', status: 'Falha no envio', usuario: 'catalogador@hermes.local' },
  { quando: '09/12/2026 14:31', acao: 'Exportação', documento: 'Relatórios — exportação CSV', status: 'Exportação concluída', usuario: 'catalogador@hermes.local' },
  { quando: '09/12/2026 11:05', acao: 'Consulta', documento: 'BR SPUPM CHCM-01-01-0001 — Ata de reunião', status: 'Consulta registrada', usuario: 'catalogador@hermes.local' },
];
