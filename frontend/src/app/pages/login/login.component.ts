import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ApiService } from '../../core/api.service';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-login',
  imports: [FormsModule, LogoComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  usuario = '';
  password = '';
  verPassword = signal(false);
  cargando = signal(false);
  error = signal('');

  async ingresar() {
    if (!this.usuario || !this.password) { this.error.set('Ingrese usuario y contraseña'); return; }
    this.cargando.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.usuario, this.password);
      this.router.navigate(['/']);
    } catch (e) {
      this.error.set(ApiService.message(e));
    } finally {
      this.cargando.set(false);
    }
  }
}
