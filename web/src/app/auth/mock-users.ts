export type Perfil = 'admin' | 'catalogador';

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
 * Ata CHCM 14/12/2026: apenas 2 perfis — Administrador (acumula as
 * funções do antigo Gestor do Acervo) e Catalogador (acumula as do
 * antigo Analista). Login individual e nominal para cada pessoa.
 * Em produção, a autenticação deve ser feita pela API (hash de senha,
 * token/sessão no servidor) e estas credenciais devem ser removidas.
 */
export const MOCK_USERS: MockUser[] = [
  { id: 1, nome: 'Eliel Câmara', email: 'admin@hermes.local', senha: 'Admin123!', perfil: 'admin', perfilLabel: 'Administrador', cargo: 'Administrador', ativo: true },
  { id: 3, nome: 'Catalogador do CHCM', email: 'catalogador@hermes.local', senha: 'Catalogador123!', perfil: 'catalogador', perfilLabel: 'Catalogador', cargo: 'Catalogador', ativo: true },
];

export const PERMISSOES: Record<string, Perfil[]> = {
  lgpd: ['admin', 'catalogador'],
  menu: ['admin', 'catalogador'],
  arquivos: ['admin', 'catalogador'],
  validacao: ['admin', 'catalogador'],
  transferencia: ['admin', 'catalogador'],
  relatorios: ['admin', 'catalogador'],
  usuarios: ['admin'],
  faq: ['admin', 'catalogador'],
  configuracoes: ['admin', 'catalogador'],
};

export function podeAcessar(perfil: Perfil | undefined, area: string): boolean {
  return !!perfil && (PERMISSOES[area] ?? []).includes(perfil);
}
