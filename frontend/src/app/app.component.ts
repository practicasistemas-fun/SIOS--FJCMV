import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastService } from './core/toast.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    <div class="toasts">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.tipo" (click)="toast.dismiss(t.id)">
          <span class="icon fill">{{ t.tipo === 'ok' ? 'check_circle' : t.tipo === 'error' ? 'error' : 'info' }}</span>
          {{ t.texto }}
        </div>
      }
    </div>
  `,
  styles: [`
    .toasts { position: fixed; right: 20px; bottom: 20px; display: flex; flex-direction: column; gap: 10px; z-index: 1000; }
    .toast { display: flex; align-items: center; gap: 10px; max-width: 420px; padding: 12px 16px; border-radius: 12px;
             background: var(--ink); color: #fff; font-weight: 500; box-shadow: var(--shadow); cursor: pointer;
             animation: in .2s ease-out; }
    .toast.ok .icon { color: #4ADE80; } .toast.error { background: #7F1D1D; } .toast.info .icon { color: #5EEAD4; }
    @keyframes in { from { transform: translateY(8px); opacity: 0; } }
  `],
})
export class AppComponent {
  toast = inject(ToastService);
}
