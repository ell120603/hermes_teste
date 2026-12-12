export type Perfil = 'admin' | 'gestor' | 'catalogador' | 'leitor';

export interface MockUser {
  id: number;
  nome: string;
  email: string;
  senha: string;
  perfil: Perfil;
  perfilLabel: string;
  cargo: string;
  ativo: boolean;
}

/**
 * Usuários SOMENTE para demonstração do front estático.
 * Em produção, a autenticação deve ser feita pela API (hash de senha,
 * token/sessão no servidor) e estas credenciais devem ser removidas.
 */
export const MOCK_USERS: MockUser[] = [
  { id: 1, nome: 'Eliel Câmara', email: 'admin@hermes.local', senha: 'Admin123!', perfil: 'admin', perfilLabel: 'Admin', cargo: 'Administrador do Sistema — System Administrator', ativo: true },
  { id: 2, nome: 'Gestor do Acervo', email: 'gestor@hermes.local', senha: 'Gestor123!', perfil: 'gestor', perfilLabel: 'Gestor do Acervo', cargo: 'Gestor do Acervo — Collection Manager', ativo: true },
  { id: 3, nome: 'Operador Catalogador', email: 'catalogador@hermes.local', senha: 'Catalogador123!', perfil: 'catalogador', perfilLabel: 'Catalogador', cargo: 'Catalogador — Cataloguer / Editor', ativo: true },
  { id: 4, nome: 'Leitor Analista', email: 'leitor@hermes.local', senha: 'Leitor123!', perfil: 'leitor', perfilLabel: 'Leitor / Analista', cargo: 'Leitor / Analista — Viewer / Analyst', ativo: true },
];

export const PERMISSOES: Record<string, Perfil[]> = {
  lgpd: ['admin', 'gestor', 'catalogador', 'leitor'],
  menu: ['admin', 'gestor', 'catalogador', 'leitor'],
  arquivos: ['admin', 'gestor', 'catalogador'],
  validacao: ['admin', 'gestor', 'catalogador', 'leitor'],
  transferencia: ['admin', 'gestor', 'catalogador'],
  relatorios: ['admin', 'gestor', 'catalogador', 'leitor'],
  usuarios: ['admin', 'gestor'],
  faq: ['admin', 'gestor', 'catalogador', 'leitor'],
  configuracoes: ['admin', 'gestor', 'catalogador', 'leitor'],
};

export function podeAcessar(perfil: Perfil | undefined, area: string): boolean {
  return !!perfil && (PERMISSOES[area] ?? []).includes(perfil);
}
