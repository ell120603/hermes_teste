import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { podeAcessar } from './mock-users';

/**
 * Sem sessão: vai para /login guardando a rota pretendida em ?returnUrl=
 * para voltar a ela depois do login, sem apagar o histórico.
 * Sem permissão: vai para /sem-permissao (que tem botão de voltar ao Menu).
 */
export const authGuard = (area: string): CanActivateFn => (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.current();
  if (!user) return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  // Primeiro acesso: termo LGPD antes de qualquer tela do sistema.
  if (area !== 'lgpd' && !auth.aceiteLgpd(user.email)) {
    return router.createUrlTree(['/termo-lgpd'], { queryParams: { returnUrl: state.url } });
  }
  if (!podeAcessar(user.perfil, area)) return router.createUrlTree(['/sem-permissao']);
  return true;
};
