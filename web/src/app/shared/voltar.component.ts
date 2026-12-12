import { Component, Input } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-voltar', standalone: true, imports: [CommonModule],
  template: `<button class="btn-link" type="button" (click)="voltar()" style="padding-left:0">← Voltar</button>`,
})
export class VoltarComponent {
  /** Rota pai usada quando não há histórico interno (ex.: abriu direto pela URL). */
  @Input() fallback = '/menu';
  constructor(private location: Location, private router: Router) {}
  voltar(): void {
    const navegacoes = Number(sessionStorage.getItem('hermes-nav-count') || '0');
    if (navegacoes > 1 && window.history.length > 1) this.location.back();
    else void this.router.navigateByUrl(this.fallback);
  }
}

