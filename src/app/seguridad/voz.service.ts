import { Auth } from '@angular/fire/auth';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';

interface ResultadoVoz {
  texto: string;
  success: boolean;
  message?: string;
}

interface ReconocimientoVoz {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface ConstructorReconocimientoVoz {
  new (): ReconocimientoVoz;
}

@Injectable({
  providedIn: 'root'
})
export class VozService {

      private auth = inject(Auth);

  private readonly API_URL =
    'https://veterinaria-seguridad.micanalxiexie.workers.dev';

  private async enviarFrase(
    endpoint: string,
    frase: string
  ): Promise<any> {

    const usuario = this.auth.currentUser;

    if (!usuario) {
      return {
        success: false,
        message: 'No existe una sesión autenticada.'
      };
    }

    try {
      const token = await usuario.getIdToken(true);

      const response = await fetch(
        `${this.API_URL}${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ frase })
        }
      );

      const resultado = await response.json();

      return resultado;

    } catch (error) {
      console.error('Error en autenticación por voz:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servicio de seguridad.'
      };
    }
  }

  async registrarFrase(frase: string): Promise<any> {
    return this.enviarFrase('/api/admin/voice/register', frase);
  }

  async verificarFrase(frase: string): Promise<any> {
    return this.enviarFrase('/api/admin/voice/verify', frase);
  }

  escucharFrase(): Promise<ResultadoVoz> {
    return new Promise((resolve) => {
      const navegador = window as any;

      const SpeechRecognition: ConstructorReconocimientoVoz | undefined =
        navegador.SpeechRecognition || navegador.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        resolve({
          success: false,
          texto: '',
          message: 'Tu navegador no admite reconocimiento de voz.'
        });
        return;
      }

      const reconocimiento = new SpeechRecognition();

      reconocimiento.lang = 'es-PE';
      reconocimiento.continuous = false;
      reconocimiento.interimResults = false;
      reconocimiento.maxAlternatives = 1;

      let finalizado = false;

      const finalizar = (resultado: ResultadoVoz) => {
        if (finalizado) return;
        finalizado = true;
        resolve(resultado);
      };

      reconocimiento.onresult = (event: any) => {
        const texto = event.results[0][0].transcript.trim();

        finalizar({
          success: true,
          texto
        });
      };

      reconocimiento.onerror = (event: any) => {
        finalizar({
          success: false,
          texto: '',
          message: event.error === 'not-allowed'
            ? 'No se concedió permiso para utilizar el micrófono.'
            : 'No se pudo reconocer la voz.'
        });
      };

      reconocimiento.onend = () => {
        finalizar({
          success: false,
          texto: '',
          message: 'No se detectó ninguna frase.'
        });
      };

      try {
        reconocimiento.start();
      } catch {
        finalizar({
          success: false,
          texto: '',
          message: 'No se pudo iniciar el reconocimiento de voz.'
        });
      }
    });
  }
}
