import { Component, input } from '@angular/core';

/** Logotipo oficial de la Fundación Desarrollo Humano Juan Carlos Marrugo Vega (PNG sin fondo). */
@Component({
  selector: 'app-logo',
  template: `<img src="logo-funjcmv.png" alt="FUNJCMV - Fundación Desarrollo Humano Juan Carlos Marrugo Vega"
                  [style.height.px]="height()" [class.on-dark]="onDark()">`,
  styles: [`
    img { display: block; width: auto; user-select: none; }
    /* Sobre fondos oscuros se coloca sobre una "píldora" blanca para conservar los colores del logo */
    .on-dark { background: #fff; padding: 8px 14px; border-radius: 14px; box-shadow: 0 6px 20px rgba(0,0,0,.18); }
  `],
})
export class LogoComponent {
  height = input(48);
  onDark = input(false);
}
