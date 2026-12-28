
import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';

interface ResultadoVerificacion {
  success: boolean;
  autorizado?: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeguridadAdminService {

  private auth = inject(Auth);

  private readonly API_URL =
    'https://veterinaria-seguridad.micanalxiexie.workers.dev';

  // Verificar que la cuenta autenticada sea administradora
  async verificarAdministrador(): Promise<ResultadoVerificacion> {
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
        `${this.API_URL}/api/admin/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({})
        }
      );

      const resultado: ResultadoVerificacion =
        await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: resultado.message || 'Acceso no autorizado.'
        };
      }

      return resultado;

    } catch (error) {
      console.error('Error verificando administrador:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servicio de seguridad.'
      };
    }
  }

  // Registrar el rostro del administrador en Cloudflare D1
  async registrarRostro(
    descriptor: number[]
  ): Promise<ResultadoVerificacion> {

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
        `${this.API_URL}/api/admin/face/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ descriptor })
        }
      );

      const resultado: ResultadoVerificacion =
        await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: resultado.message || 'No se pudo registrar el rostro.'
        };
      }

      return resultado;

    } catch (error) {
      console.error('Error registrando rostro:', error);

      return {
        success: false,
        message: 'No se pudo conectar con el servicio de seguridad.'
      };
    }
  }
}
