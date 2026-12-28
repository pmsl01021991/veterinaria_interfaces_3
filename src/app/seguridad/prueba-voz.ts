
import {
  Component,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { VozService } from './voz.service';

@Component({
  selector: 'app-prueba-voz',
  standalone: true,
  template: `
    <section style="max-width:650px;margin:40px auto;padding:30px;text-align:center;">

      <h2>Autenticación por voz de JARVIS</h2>

      <p>Primero registra tu frase de seguridad.</p>

      <button
        (click)="escuchar()"
        [disabled]="escuchando">
        {{ escuchando ? 'Escuchando...' : 'Activar micrófono' }}
      </button>

      @if (textoReconocido) {
        <h3>Frase reconocida:</h3>
        <p>{{ textoReconocido }}</p>
      }

      <div style="margin-top:25px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">

        <button
          (click)="registrarFrase()"
          [disabled]="!textoReconocido || procesando">
          Registrar frase
        </button>

        <button
          (click)="verificarFrase()"
          [disabled]="!textoReconocido || procesando">
          Verificar frase
        </button>

      </div>

      <p style="margin-top:25px;">{{ mensaje }}</p>

    </section>
  `
})
export class PruebaVoz {

  private voz = inject(VozService);
  private cdr = inject(ChangeDetectorRef);

  escuchando = false;
  procesando = false;

  textoReconocido = '';
  mensaje = 'Activa el micrófono para comenzar.';

  async escuchar(): Promise<void> {
    this.escuchando = true;
    this.textoReconocido = '';
    this.mensaje = 'Escuchando tu frase...';
    this.cdr.detectChanges();

    const resultado = await this.voz.escucharFrase();

    this.escuchando = false;

    if (resultado.success) {
      this.textoReconocido = resultado.texto;
      this.mensaje = 'Frase capturada correctamente.';
    } else {
      this.mensaje = resultado.message || 'No se pudo reconocer la voz.';
    }

    this.cdr.detectChanges();
  }

  async registrarFrase(): Promise<void> {
    if (!this.textoReconocido || this.procesando) return;

    this.procesando = true;
    this.mensaje = 'Registrando frase de seguridad...';
    this.cdr.detectChanges();

    const resultado = await this.voz.registrarFrase(
      this.textoReconocido
    );

    this.procesando = false;
    this.mensaje = resultado.message;

    this.cdr.detectChanges();
  }

  async verificarFrase(): Promise<void> {
    if (!this.textoReconocido || this.procesando) return;

    this.procesando = true;
    this.mensaje = 'Verificando frase de seguridad...';
    this.cdr.detectChanges();

    const resultado = await this.voz.verificarFrase(
      this.textoReconocido
    );

    this.procesando = false;
    this.mensaje = resultado.message;

    this.cdr.detectChanges();
  }
}
