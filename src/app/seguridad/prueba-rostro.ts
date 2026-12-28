
import {
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { ReconocimientoFacialService } from './reconocimiento-facial.service';

@Component({
  selector: 'app-prueba-rostro',
  standalone: true,
  template: `
    <div class="contenedor">
      <h2>Prueba de reconocimiento facial</h2>

      <p>Coloca tu rostro frente a la cámara.</p>

      <video #video autoplay muted playsinline></video>

      <div class="botones">
        <button
          (click)="iniciarCamara()"
          [disabled]="camaraActiva">
          Activar cámara
        </button>

        <button
          (click)="detectarRostro()"
          [disabled]="!camaraActiva">
          Detectar rostro
        </button>

        <button
          (click)="registrarRostro()"
          [disabled]="!descriptorActual">
          Registrar mi rostro
        </button>

        <button
          (click)="verificarRostro()"
          [disabled]="!descriptorActual">
          Verificar mi rostro
        </button>

        <button
          (click)="detenerCamara()"
          [disabled]="!camaraActiva">
          Apagar cámara
        </button>
      </div>

      <p class="mensaje">{{ mensaje }}</p>
    </div>
  `,
  styles: [`
    .contenedor {
      max-width: 650px;
      margin: 40px auto;
      padding: 25px;
      text-align: center;
      background: #ffffff;
      border-radius: 15px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.10);
    }

    video {
      width: 100%;
      max-width: 480px;
      background: #111;
      border-radius: 12px;
      margin: 20px 0;
    }

    .botones {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px;
    }

    button {
      padding: 12px 18px;
      border: none;
      border-radius: 8px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .mensaje {
      margin-top: 20px;
      font-weight: 600;
    }
  `]
})
export class PruebaRostro implements OnDestroy {

  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;

  private reconocimiento = inject(ReconocimientoFacialService);
  private stream: MediaStream | null = null;
  private cdr = inject(ChangeDetectorRef);

  camaraActiva = false;
  mensaje = 'Activa la cámara para comenzar.';
  descriptorActual: Float32Array | null = null;

  async iniciarCamara(): Promise<void> {
    try {
      this.mensaje = 'Cargando modelos y activando cámara...';
      this.cdr.detectChanges();

      await this.reconocimiento.cargarModelos();

      this.stream = await this.reconocimiento.iniciarCamara(
        this.video.nativeElement
      );

      this.camaraActiva = true;
      this.mensaje = 'Cámara activada. Ya puedes detectar tu rostro.';

    } catch (error) {
      console.error('Error al activar cámara:', error);
      this.mensaje = 'No se pudo activar la cámara o cargar los modelos.';
    }

    this.cdr.detectChanges();
  }

  async detectarRostro(): Promise<void> {
    try {
      this.mensaje = 'Analizando rostro...';
      this.cdr.detectChanges();

      const descriptor = await this.reconocimiento.obtenerDescriptor(
        this.video.nativeElement
      );

      if (descriptor) {
        this.descriptorActual = descriptor;
        this.mensaje = '¡Rostro detectado correctamente!';
      } else {
        this.descriptorActual = null;
        this.mensaje = 'No se detectó ningún rostro. Inténtalo nuevamente.';
      }

    } catch (error) {
      console.error('Error al detectar rostro:', error);
      this.descriptorActual = null;
      this.mensaje = 'Ocurrió un error durante el reconocimiento.';
    }

    this.cdr.detectChanges();
  }

  async registrarRostro(): Promise<void> {
    if (!this.descriptorActual) return;

    this.mensaje = 'Registrando rostro en Cloudflare...';
    this.cdr.detectChanges();

    const resultado = await this.reconocimiento.registrarRostro(
      this.descriptorActual
    );

    this.mensaje = resultado.success
      ? '¡Rostro registrado correctamente!'
      : resultado.message;

    this.cdr.detectChanges();
  }

  async verificarRostro(): Promise<void> {
    if (!this.descriptorActual) return;

    this.mensaje = 'Comparando rostro con el registro almacenado...';
    this.cdr.detectChanges();

    const resultado = await this.reconocimiento.verificarRostro(
      this.descriptorActual
    );

    this.mensaje = resultado.autorizado
      ? '¡Reconocimiento facial correcto!'
      : resultado.message;

    this.cdr.detectChanges();
  }

  detenerCamara(): void {
    this.reconocimiento.detenerCamara(this.stream);

    this.stream = null;
    this.camaraActiva = false;
    this.descriptorActual = null;
    this.mensaje = 'Cámara apagada.';

    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.detenerCamara();
  }
}
