
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { ToastService } from '../services/toast.service';

// Protección para verificar que el usuario haya iniciado sesión
export const authGuard: CanActivateFn = async () => {
  const toast = inject(ToastService);

  const usuario = JSON.parse(
    localStorage.getItem('user') || 'null'
  );

  if (!usuario) {
    const confirmado = await toast.solicitarInicioSesion();

    if (confirmado) {
      window.dispatchEvent(new Event('abrir-auth'));
    }

    return false;
  }

  return true;
};

// Protección para verificar los roles permitidos
export const roleGuard = (rolesPermitidos: string[]): CanActivateFn => {
  return () => {
    const router = inject(Router);

    const usuario = JSON.parse(
      localStorage.getItem('user') || 'null'
    );

    if (!usuario) {
      window.dispatchEvent(new Event('abrir-auth'));
      return false;
    }

    if (!rolesPermitidos.includes(usuario.rol)) {
      router.navigateByUrl('/');
      return false;
    }

    return true;
  };
};
