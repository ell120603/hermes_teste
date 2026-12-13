import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { podeAcessar } from './mock-users';

/**
 * Sem sessão: vai para /login. Depois do login, abre sempre no Início,
 * sem voltar para a última tela visitada.
 * Sem permissão: vai para /sem-permissao (que tem botão de voltar ao Menu).
 */
export const authGuard = (area: string): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.current();
  if (!user) return router.createUrlTree(['/login']);
  // Primeiro acesso: termo LGPD antes de qualquer tela do sistema.
  if (area !== 'lgpd' && !auth.aceiteLgpd(user.email)) {
    return router.createUrlTree(['/termo-lgpd']);
  }
  if (!podeAcessar(user.perfil, area)) return router.createUrlTree(['/sem-permissao']);
  return true;
};
