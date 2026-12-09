import { Component, inject, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../services/toast.service';
import { Firestore, collection, doc, setDoc, query, where, getDocs} from '@angular/fire/firestore';
import { Auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, deleteUser} from '@angular/fire/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-authentication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './authentication.html',
  styleUrls: ['./authentication.css']
})
export class Authentication {

  @Output() cerrar = new EventEmitter<void>();

  username = '';
  password = '';
  password1 = '';
  password2 = '';
  error = '';
  showRegister = false;
  termsAccepted = false;
  mostrarAuth = true;

  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  validarEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  validarPassword(pass: string): boolean {
    return /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{6,}$/.test(pass);
  }

  handleShowRegister() {
    this.showRegister = !this.showRegister;
    this.error = '';
  }

  cerrarAuth() {
  this.mostrarAuth = false;
  this.cerrar.emit();
  }

  mostrarModal(
    titulo: string,
    mensaje: string,
    tipo: 'success' | 'error' | 'warning' | 'info'
  ) {
    Swal.fire({
      title: titulo,
      html: `<div style="font-size: 16px;">${mensaje}</div>`,
      icon: tipo,
      showConfirmButton: false,
      timer: 1300,
      timerProgressBar: true
    });
  }

  // -----------------------------------------------------
  // LOGIN CON FIREBASE AUTHENTICATION
  // -----------------------------------------------------
  async handleLogin(event: Event) {
    event.preventDefault();

    if (!this.validarEmail(this.username)) {
      this.error = 'Correo inválido.';
      return;
    }

    if (!this.validarPassword(this.password)) {
      this.error = 'Contraseña inválida.';
      return;
    }

    try {
      // Autenticar usuario con Firebase Authentication
      const credencial = await signInWithEmailAndPassword(
        this.auth,
        this.username.trim(),
        this.password
      );

      // Buscar su perfil en Firestore mediante el UID
      const ref = collection(this.firestore, 'usuarios');
      const filtro = query(
        ref,
        where('uid', '==', credencial.user.uid)
      );

      const resultado = await getDocs(filtro);

      if (resultado.empty) {
        await signOut(this.auth);

        this.mostrarModal(
          'Perfil no encontrado',
          'Tu cuenta no tiene un perfil registrado. Comunícate con el administrador.',
          'error'
        );
        return;
      }

      const documento = resultado.docs[0];
      const user = documento.data();
      // Verificar si el trabajador se encuentra desactivado
      const rolesPersonal = [
        'veterinario',
        'recepcionista',
        'asistente'
      ];

      if (
        rolesPersonal.includes(user['rol']) &&
        user['estado'] === false
      ) {
        await signOut(this.auth);

        this.mostrarModal(
          'Acceso restringido',
          'Tu cuenta laboral se encuentra desactivada. Comunícate con el administrador.',
          'warning'
        );

        return;
      }

      const nombreLimpio = this.username.split('@')[0];

      const usuarioLogueado = {
        ...user,
        id: documento.id,
        uid: credencial.user.uid,
        username: this.username.trim(),
        email: this.username.trim(),
        name: user['name'] || nombreLimpio,
        rol: user['rol']
      };

      // Guardar solamente los datos de sesión, nunca la contraseña
      localStorage.setItem('user', JSON.stringify(usuarioLogueado));

      window.dispatchEvent(new Event('usuario-actualizado'));

      this.mostrarModal(
        'Inicio de sesión exitoso ✅',
        `¡Bienvenido ${usuarioLogueado.name}!`,
        'success'
      );

      this.cerrarAuth();
      window.dispatchEvent(new Event('storage'));

    } catch (error: any) {
      console.error('Error en login:', error);

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        this.mostrarModal(
          'Error ❌',
          'Correo o contraseña incorrectos.',
          'error'
        );
      } else if (error.code === 'auth/too-many-requests') {
        this.mostrarModal(
          'Demasiados intentos',
          'Inténtalo nuevamente más tarde.',
          'warning'
        );
      } else {
        this.mostrarModal(
          'Error de conexión',
          'No se pudo completar el inicio de sesión.',
          'error'
        );
      }
    }
  }

  // -----------------------------------------------------
  // REGISTRO CON FIREBASE AUTHENTICATION + FIRESTORE
  // -----------------------------------------------------
  async handleRegister(event: Event) {
    event.preventDefault();

    if (!this.validarEmail(this.username)) {
      this.error = 'Correo inválido.';
      return;
    }

    if (!this.validarPassword(this.password1)) {
      this.error = 'Contraseña inválida.';
      return;
    }

    if (this.password1 !== this.password2) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    let usuarioCreado: any = null;

    try {
      // Crear cuenta en Firebase Authentication
      const credencial = await createUserWithEmailAndPassword(
        this.auth,
        this.username.trim(),
        this.password1
      );

      usuarioCreado = credencial.user;

      // Guardar perfil en Firestore sin almacenar la contraseña
      await setDoc(
      doc(this.firestore, 'usuarios', usuarioCreado.uid),
      {
        uid: usuarioCreado.uid,
        username: this.username.trim(),
        name: this.username.split('@')[0],
        rol: 'cliente'
      }
    );

      // Cerrar sesión después del registro
      await signOut(this.auth);

      // Limpiar los campos
      this.username = '';
      this.password = '';
      this.password1 = '';
      this.password2 = '';
      this.error = '';
      this.termsAccepted = false;

      // Regresar al formulario de inicio de sesión
      this.showRegister = false;

      // Forzar actualización de la interfaz
      this.cdr.detectChanges();

      // Mostrar confirmación
      this.mostrarModal(
        'Registro completado ✅',
        'Tu cuenta ha sido creada correctamente. Ahora puedes iniciar sesión.',
        'success'
      );

    } catch (error: any) {
      console.error('Error al registrar:', error);

      // Si se creó la cuenta pero falló Firestore, eliminarla
      if (usuarioCreado) {
        try {
          await deleteUser(usuarioCreado);
        } catch (errorEliminacion) {
          console.error(
            'No se pudo eliminar la cuenta incompleta:',
            errorEliminacion
          );
        }
      }

      if (error.code === 'auth/email-already-in-use') {
        this.error = 'Este correo ya está registrado.';
      } else if (error.code === 'auth/weak-password') {
        this.error = 'La contraseña no cumple los requisitos.';
      } else if (error.code === 'auth/invalid-email') {
        this.error = 'El correo electrónico no es válido.';
      } else {
        this.mostrarModal(
          'Error',
          'No se pudo completar el registro.',
          'error'
        );
      }
    }
  }

  handleCheckboxChange() {
    this.termsAccepted = !this.termsAccepted;
  }
}
