import { Component, inject, Output, EventEmitter, ChangeDetectorRef, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../services/toast.service';
import { Firestore, collection, doc, setDoc, query, where, getDocs} from '@angular/fire/firestore';
import { Auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, deleteUser} from '@angular/fire/auth';
import Swal from 'sweetalert2';
import { ReconocimientoFacialService } from '../../seguridad/reconocimiento-facial.service';
import { VozService } from '../../seguridad/voz.service';

@Component({
  selector: 'app-authentication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './authentication.html',
  styleUrls: ['./authentication.css']
})
export class Authentication implements OnDestroy {

  @ViewChild('videoRostro')
  videoRostro?: ElementRef<HTMLVideoElement>;

  private reconocimientoFacial = inject(ReconocimientoFacialService);
  private vozService = inject(VozService);

  private streamCamara: MediaStream | null = null;

  estadoSeguridad: 'inactivo' | 'rostro' | 'voz' | 'procesando' = 'inactivo';

  mensajeSeguridad = '';
  intentosVoz = 0;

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


  // VOZ DEL ASISTENTE DE SEGURIDAD
  private hablar(texto: string): Promise<void> {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      const mensaje = new SpeechSynthesisUtterance(texto);

      mensaje.lang = 'es-PE';
      mensaje.rate = 0.95;
      mensaje.pitch = 1;
      mensaje.volume = 1;

      const voces = window.speechSynthesis.getVoices();

      const vozEspanol = voces.find(voz =>
        voz.lang.toLowerCase().startsWith('es-pe')
      ) || voces.find(voz =>
        voz.lang.toLowerCase().startsWith('es')
      );

      if (vozEspanol) {
        mensaje.voice = vozEspanol;
      }

      mensaje.onend = () => resolve();
      mensaje.onerror = () => resolve();

      window.speechSynthesis.speak(mensaje);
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

    // ADMINISTRADOR: exigir reconocimiento facial y voz
    if (usuarioLogueado['rol'] === 'admin') {
      this.intentosVoz = 0;
      await this.iniciarSeguridadAdmin(usuarioLogueado);
      return;
    }

   
    // DEMÁS USUARIOS: acceso normal
    await this.finalizarAcceso(usuarioLogueado);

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
  
    private async finalizarAcceso(usuarioLogueado: any): Promise<void> {

      if (usuarioLogueado['rol'] === 'admin') {
        await this.hablar('Bienvenido administrador. Identidad verificada. Acceso autorizado.');
      }

      // 2. Después se guarda la sesión
      localStorage.setItem('user', JSON.stringify(usuarioLogueado));
      window.dispatchEvent(new Event('usuario-actualizado'));

      // 3. Finalmente se muestra el mensaje y se cierra el login
      this.mostrarModal(
        usuarioLogueado['rol'] === 'admin' ? '¡Bienvenido, administrador!' : '¡Bienvenido!',
        'Inicio de sesión exitoso.',
        'success'
      );

      this.cerrarAuth();
      window.dispatchEvent(new Event('storage'));
    }


private async iniciarSeguridadAdmin(usuarioLogueado: any): Promise<void> {

  this.estadoSeguridad = 'rostro';
  this.mensajeSeguridad = 'Preparando reconocimiento facial...';
  this.cdr.detectChanges();

  try {
    await new Promise(resolve => setTimeout(resolve, 300));

    const video = this.videoRostro?.nativeElement;

    if (!video) {
      throw new Error('No se encontró el elemento de video.');
    }

    this.mensajeSeguridad = 'Activando cámara...';
    this.cdr.detectChanges();

    this.streamCamara =
      await this.reconocimientoFacial.iniciarCamara(video);

    await this.hablar(
      'Hola administrador. La cámara está activada. Por favor, mira directamente hacia ella para verificar tu identidad.'
    );

    this.mensajeSeguridad = 'Cargando modelos de reconocimiento facial...';
    this.cdr.detectChanges();

    await this.reconocimientoFacial.cargarModelos();

    // Esperar a que la cámara entregue imágenes
    await new Promise(resolve => setTimeout(resolve, 1000));

    for (let intento = 1; intento <= 20; intento++) {

      this.mensajeSeguridad =
        `Buscando tu rostro... Intento ${intento} de 20.`;

      this.cdr.detectChanges();

      const descriptor =
        await this.reconocimientoFacial.obtenerDescriptor(video);

      if (!descriptor) {
        await new Promise(resolve => setTimeout(resolve, 700));
        continue;
      }

      this.estadoSeguridad = 'procesando';
      this.mensajeSeguridad = 'Rostro detectado. Verificando identidad...';
      this.cdr.detectChanges();

      const resultado =
        await this.reconocimientoFacial.verificarRostro(descriptor);

      if (resultado.success && resultado.autorizado === true) {
        this.detenerCamara();
        await this.finalizarAcceso(usuarioLogueado);
        return;
      }

      this.estadoSeguridad = 'rostro';
      this.mensajeSeguridad =
        'Rostro detectado, pero no coincide con el registrado. Reintentando...';

      this.cdr.detectChanges();

      await new Promise(resolve => setTimeout(resolve, 700));
    }

    this.mensajeSeguridad =
      'No se pudo identificar tu rostro. Continuando con verificación por voz.';

    this.cdr.detectChanges();

  } catch (error) {

    console.error('Error en reconocimiento facial:', error);

    this.mensajeSeguridad =
      'Ocurrió un problema con el reconocimiento facial.';

    this.cdr.detectChanges();

    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  this.detenerCamara();

  await this.iniciarVerificacionVoz(usuarioLogueado);
}

private async iniciarVerificacionVoz(usuarioLogueado: any): Promise<void> {
  this.estadoSeguridad = 'voz';
  this.mensajeSeguridad = 'Di tu frase de seguridad para continuar.';
  this.cdr.detectChanges();
  await this.hablar(
  'No he podido verificar tu rostro. Ahora necesito que pronuncies tu frase de seguridad.'
);

  while (this.intentosVoz < 3) {
    try {
      await this.hablar(
        'Por favor, pronuncia tu frase de seguridad.'
      );
      const captura = await this.vozService.escucharFrase();

      // Si no se pudo reconocer la voz, volver a escuchar.
      if (!captura.success || !captura.texto.trim()) {
        this.mensajeSeguridad =
          captura.message || 'No se pudo reconocer tu voz. Inténtalo nuevamente.';

        this.estadoSeguridad = 'voz';
        this.cdr.detectChanges();

        // Evitar repetir inmediatamente ante errores del micrófono.
        await new Promise(resolve => setTimeout(resolve, 800));
        continue;
      }

      this.estadoSeguridad = 'procesando';
      this.mensajeSeguridad = 'Verificando frase de seguridad...';
      this.cdr.detectChanges();

      const resultado = await this.vozService.verificarFrase(
        captura.texto
      );

      if (resultado.success && resultado.autorizado === true) {
        await this.finalizarAcceso(usuarioLogueado);
        return;
      }

      this.intentosVoz++;

      if (this.intentosVoz < 3) {
        this.estadoSeguridad = 'voz';
        this.mensajeSeguridad =
          `Frase incorrecta. Intento ${this.intentosVoz} de 3.`;
        this.cdr.detectChanges();
      }

    } catch (error) {
      console.error('Error en verificación de voz:', error);
      this.intentosVoz++;
    }
  }

  await signOut(this.auth);

  this.estadoSeguridad = 'inactivo';
  this.mensajeSeguridad = '';
  this.intentosVoz = 0;

  this.error = 'No se pudo verificar tu identidad. Acceso denegado.';
  this.cdr.detectChanges();

  await Swal.fire({
    icon: 'error',
    title: 'Acceso denegado',
    text: 'No se pudo verificar tu identidad. Se ha cerrado la sesión.',
    confirmButtonText: 'Aceptar'
  });
}

private detenerCamara(): void {
  this.reconocimientoFacial.detenerCamara(this.streamCamara);
  this.streamCamara = null;
}

ngOnDestroy(): void {
  this.detenerCamara();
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
