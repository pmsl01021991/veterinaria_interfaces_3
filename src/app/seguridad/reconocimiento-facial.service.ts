
import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import * as faceapi from '@vladmandic/face-api';

interface ResultadoFacial {
  success: boolean;
  autorizado?: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReconocimientoFacialService {

  private auth = inject(Auth);

  private modelosCargados = false;
  private readonly rutaModelos = '/assets/models';

  private readonly API_URL =
    'https://veterinaria-seguridad.micanalxiexie.workers.dev';

  // CARGAR MODELOS FACIALES
  async cargarModelos(): Promise<void> {
    if (this.modelosCargados) return;

    await Promise.all([
      faceapi.nets.ssdMobilenetv1.loadFromUri(this.rutaModelos),
      faceapi.nets.faceLandmark68Net.loadFromUri(this.rutaModelos),
      faceapi.nets.faceRecognitionNet.loadFromUri(this.rutaModelos)
    ]);

    this.modelosCargados = true;

    console.log('Modelos faciales cargados correctamente.');
  }

  // ACTIVAR CÁMARA
  async iniciarCamara(video: HTMLVideoElement): Promise<MediaStream> {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 }
      },
      audio: false
    });

    video.srcObject = stream;
    await video.play();

    return stream;
  }

  // OBTENER DESCRIPTOR FACIAL
async obtenerDescriptor(
  video: HTMLVideoElement
): Promise<Float32Array | null> {

  await this.cargarModelos();

  // Esperar a que el video tenga dimensiones disponibles
  if (video.readyState < 2) {
    await new Promise<void>((resolve) => {
      video.addEventListener('loadeddata', () => resolve(), { once: true });
    });
  }

  // Comprobar que la cámara esté entregando imagen
  if (!video.videoWidth || !video.videoHeight) {
    console.warn('El video todavía no tiene dimensiones válidas.');
    return null;
  }

  const resultado = await faceapi
    .detectSingleFace(
      video,
      new faceapi.SsdMobilenetv1Options({
        minConfidence: 0.4
      })
    )
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!resultado) {
  console.log('NO SE DETECTÓ EL ROSTRO');
  console.log('Dimensiones del video:', video.videoWidth, video.videoHeight);
  return null;
}

console.log('ROSTRO DETECTADO');
console.log('Descriptor generado:', resultado.descriptor.length);

return resultado.descriptor;
}

  // OBTENER TOKEN DE FIREBASE
  private async obtenerToken(): Promise<string> {
    const usuario = this.auth.currentUser;

    if (!usuario) {
      throw new Error('No existe una sesión autenticada.');
    }

    return await usuario.getIdToken(true);
  }

  // REGISTRAR ROSTRO EN CLOUDFLARE D1
  async registrarRostro(
    descriptor: Float32Array
  ): Promise<ResultadoFacial> {

    try {
      const token = await this.obtenerToken();

      const response = await fetch(
        `${this.API_URL}/api/admin/face/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            descriptor: Array.from(descriptor)
          })
        }
      );

      const resultado: ResultadoFacial = await response.json();

      return resultado;

    } catch (error) {
      console.error('Error registrando rostro:', error);

      return {
        success: false,
        message: 'No se pudo registrar el rostro.'
      };
    }
  }

  // VERIFICAR ROSTRO CONTRA EL REGISTRO EN D1
  async verificarRostro(
    descriptor: Float32Array
  ): Promise<ResultadoFacial> {

    try {
      const token = await this.obtenerToken();

      const response = await fetch(
        `${this.API_URL}/api/admin/face/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            descriptor: Array.from(descriptor)
          })
        }
      );

      const resultado: ResultadoFacial = await response.json();

      return resultado;

    } catch (error) {
      console.error('Error verificando rostro:', error);

      return {
        success: false,
        autorizado: false,
        message: 'No se pudo verificar el rostro.'
      };
    }
  }

  // COMPARAR DOS ROSTROS LOCALMENTE
  compararRostros(
    rostroRegistrado: Float32Array,
    rostroActual: Float32Array
  ): number {

    return faceapi.euclideanDistance(
      rostroRegistrado,
      rostroActual
    );
  }

  // DETENER CÁMARA
  detenerCamara(stream: MediaStream | null): void {
    if (!stream) return;

    stream.getTracks().forEach(track => track.stop());
  }
}
