import { Injectable } from '@angular/core';
import { MOCK_USERS, MockUser } from './mock-users';
import { normalizarTextoLegado } from '../shared/formato';

/**
 * Sessão de login em sessionStorage (comportamento de teste pedido pelo
 * Eliel): recarregar a página (F5) mantém logado, mas fechar a aba/site
 * faz logout — ao reabrir, cai no Login. Os DADOS do teste (documentos,
 * filas, aprovações, rejeições, auditoria, tema e aceite LGPD) continuam
 * em localStorage e persistem entre fechamentos.
 */
const SESSION_KEY = 'hermes-session-v2';
const THEME_KEY = 'hermes-theme';
const LGPD_KEY = 'hermes-lgpd-aceites-v1';
const AUDIT_KEY = 'hermes-auditoria-v1';
/** Versão atual do Termo de Ciência e Aceite (LGPD). Subir a versão pede novo aceite. */
export const TERMO_LGPD_VERSAO = '1.0';
export interface AceiteLgpd { versao: string; data: string; }
export interface RegistroAuditoria { quando: string; usuario: string; acao: string; detalhe: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  login(email: string, senha: string): MockUser | null {
    const user = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.senha === senha && u.ativo,
    );
    if (!user) return null;
    // Não vazar estado transitório de outro usuário na mesma máquina.
    sessionStorage.removeItem('hermes-toast');
    sessionStorage.removeItem('hermes-preview-validacao');
    sessionStorage.removeItem('hermes-previews-validacao');
    sessionStorage.removeItem('hermes-toast-validacao');
    const { senha: _senha, ...session } = user;
    localStorage.removeItem(SESSION_KEY); // limpa sessão antiga persistente
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return user;
  }

  current(): Omit<MockUser, 'senha'> | null {
    try {
      localStorage.removeItem(SESSION_KEY); // sessão antiga não vale mais: fechar = logout
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sessao = JSON.parse(raw) as Omit<MockUser, 'senha'>;
      // Ata 14/12/2026: só Administrador e Catalogador. Sessão antiga de
      // perfil removido não vale mais — a pessoa entra de novo.
      if (sessao.perfil !== 'admin' && sessao.perfil !== 'catalogador') {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return sessao;
    } catch {
      return null;
    }
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem('hermes-toast');
    sessionStorage.removeItem('hermes-preview-validacao');
    sessionStorage.removeItem('hermes-previews-validacao');
    sessionStorage.removeItem('hermes-toast-validacao');
  }

  /** Aceite do termo LGPD guardado por usuário, com data e versão. */
  aceiteLgpd(email?: string): AceiteLgpd | null {
    const alvo = (email || this.current()?.email || '').toLowerCase();
    if (!alvo) return null;
    try {
      const mapa = JSON.parse(localStorage.getItem(LGPD_KEY) || '{}') as Record<string, AceiteLgpd>;
      const aceite = mapa[alvo];
      return aceite && aceite.versao === TERMO_LGPD_VERSAO ? aceite : null;
    } catch { return null; }
  }

  registrarAceiteLgpd(): AceiteLgpd | null {
    const user = this.current();
    if (!user) return null;
    const aceite: AceiteLgpd = { versao: TERMO_LGPD_VERSAO, data: new Date().toISOString() };
    try {
      const mapa = JSON.parse(localStorage.getItem(LGPD_KEY) || '{}') as Record<string, AceiteLgpd>;
      mapa[user.email.toLowerCase()] = aceite;
      localStorage.setItem(LGPD_KEY, JSON.stringify(mapa));
    } catch { /* navegador sem storage: aceite vale só nesta sessão */ }
    this.registrarAuditoria('Termo LGPD', `Aceite do Termo de Ciência e Aceite (LGPD) versão ${aceite.versao} em ${new Date(aceite.data).toLocaleString('pt-BR')}.`);
    return aceite;
  }

  registrarAuditoria(acao: string, detalhe: string): void {
    const registro: RegistroAuditoria = {
      quando: new Date().toLocaleString('pt-BR'),
      usuario: this.current()?.email || '—',
      acao, detalhe,
    };
    try {
      const lista = this.auditoriaLocal();
      lista.unshift(registro);
      localStorage.setItem(AUDIT_KEY, JSON.stringify(lista.slice(0, 100)));
    } catch { /* mock local */ }
  }

  auditoriaLocal(): RegistroAuditoria[] {
    try {
      const lista = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]') as RegistroAuditoria[];
      // Registros antigos são normalizados para os rótulos atuais
      // (módulo só "Transferência" e destino chamado de acervo).
      return lista.map((r) => ({
        ...r,
        acao: normalizarTextoLegado(r.acao),
        detalhe: normalizarTextoLegado(r.detalhe),
      }));
    } catch { return []; }
  }

  applyTheme(): void {
    const theme = localStorage.getItem(THEME_KEY) || 'claro';
    document.body.classList.toggle('dark', theme === 'escuro');
  }

  setTheme(theme: 'claro' | 'escuro'): void {
    localStorage.setItem(THEME_KEY, theme);
    this.applyTheme();
  }

  theme(): 'claro' | 'escuro' {
    return localStorage.getItem(THEME_KEY) === 'escuro' ? 'escuro' : 'claro';
  }
}
