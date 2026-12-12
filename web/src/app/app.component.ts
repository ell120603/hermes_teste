import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './auth/auth.service';

@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet], template: '<router-outlet></router-outlet>' })
export class AppComponent {
  constructor(auth: AuthService, router: Router) {
    auth.applyTheme();
    sessionStorage.setItem('hermes-nav-count', '0');
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      const n = Number(sessionStorage.getItem('hermes-nav-count') || '0');
      sessionStorage.setItem('hermes-nav-count', String(n + 1));
    });
  }
}
