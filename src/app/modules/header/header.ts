
import { Component, OnInit, ElementRef, HostListener } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Authentication } from '../authentication/authentication';
import { filter } from 'rxjs/operators';
import { ToastService } from '../../services/toast.service';
import { Auth, signOut } from '@angular/fire/auth';

type UserRole =
  | 'admin'
  | 'cliente'
  | 'veterinario'
  | 'recepcionista'
  | 'asistente';

type UserStored = {
  name: string;
  rol: UserRole;
  email?: string;
  username?: string;
  uid?: string;
  id?: string;
};

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, Authentication, RouterLink],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {
  mostrarAuth = false;
  mostrarCalendario = false;
  mostrarSubmenu = false;
  user: UserStored | null = null;
  menuAbierto = false;

  constructor(
    private router: Router,
    private el: ElementRef<HTMLElement>,
    private toast: ToastService,
    private auth: Auth
  ) {}

  ngOnInit(): void {
    this.cargarUsuario();

    window.addEventListener('abrir-auth', () => {
    this.mostrarAuth = true;
    this.mostrarCalendario = false;
  });

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        this.menuAbierto = false;
        window.scrollTo({ top: 0, behavior: 'auto' });
      });

    window.addEventListener('storage', () => this.cargarUsuario());

    window.addEventListener('usuario-actualizado', () => {
      this.cargarUsuario();
    });
  }

  toggleNavbar(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  closeMenu(): void {
    this.menuAbierto = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;

    const anchorHash = target.closest('a[href="#"]') as HTMLAnchorElement | null;
    if (anchorHash) e.preventDefault();

    if (this.menuAbierto) {
      const clickedInsidePanel = !!target.closest('#navbarNav');
      const clickedToggler = !!target.closest('.navbar-toggler');

      if (!clickedInsidePanel && !clickedToggler) {
        this.menuAbierto = false;
      }
    }
  }

  private cargarUsuario(): void {
    const raw = localStorage.getItem('user');

    if (!raw) {
      this.user = null;
      return;
    }

    try {
      const u = JSON.parse(raw);

      const name =
        u.name ??
        u.username ??
        (u.email ? u.email.split('@')[0] : '');

      const rol: UserRole = u.rol ?? 'cliente';

      this.user = name
        ? {
            name,
            rol,
            email: u.email,
            username: u.username,
            uid: u.uid,
            id: u.id
          }
        : null;

    } catch {
      this.user = null;
    }
  }

  // Verificar si es administrador
  esAdmin(): boolean {
    return this.user?.rol === 'admin';
  }

  // Verificar si pertenece al personal
  esPersonal(): boolean {
    return !!this.user &&
      ['veterinario', 'recepcionista', 'asistente'].includes(this.user.rol);
  }

  // Cerrar sesión en Firebase Authentication y localStorage
  async logout(): Promise<void> {
    try {
      await signOut(this.auth);

      localStorage.removeItem('user');

      window.dispatchEvent(new Event('usuario-actualizado'));

      this.user = null;
      this.menuAbierto = false;

      await this.router.navigate(['/']);

      window.location.reload();

    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      this.toast.error('No se pudo cerrar la sesión. Inténtalo nuevamente.');
    }
  }

  abrirAuth(): void {
    this.mostrarAuth = true;
    this.mostrarCalendario = false;
  }

  cerrarAuth(): void {
    this.mostrarAuth = false;
  }

  abrirCalendario(event?: Event): void {
    if (event) event.preventDefault();

    const usuarioRegistrado = localStorage.getItem('user');

    if (!usuarioRegistrado) {
      this.toast.warning(
        'Debes iniciar sesión o registrarte antes de separar una cita.'
      );
      this.mostrarAuth = true;
      return;
    }

    this.router.navigate(['/calendario']).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  onRegister(form: any): void {
    if (form.valid) {
      const { password, confirmPassword } = form.value;

      if (password !== confirmPassword) {
        this.toast.error('Las contraseñas no coinciden.');
        return;
      }

      this.toast.success(
        '✅ Cuenta creada correctamente. Ahora puedes iniciar sesión.'
      );
    } else {
      this.toast.warning('Por favor completa todos los campos.');
    }
  }

  irAlAdmin(event?: Event): void {
    if (event) event.preventDefault();

    this.mostrarSubmenu = false;
    this.router.navigate(['/admin']);
  }
}
