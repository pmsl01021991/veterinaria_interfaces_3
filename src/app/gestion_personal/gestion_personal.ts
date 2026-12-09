import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, doc, getDocs, setDoc, updateDoc, serverTimestamp} from '@angular/fire/firestore';

import { SecondaryAuthService } from '.././services/secondary_auth';
import Swal from 'sweetalert2';

interface Trabajador {
  id: string;
  uid: string;
  name: string;
  email: string;
  rol: string;
  salario: number;
  estado: boolean;
}

@Component({
  selector: 'app-gestion-personal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion_personal.html',
  styleUrls: ['./gestion_personal.css']
})
export class GestionPersonal implements OnInit {

  private firestore = inject(Firestore);
  private secondaryAuth = inject(SecondaryAuthService);
  private cdr = inject(ChangeDetectorRef);

  trabajadores: Trabajador[] = [];

  nombre = '';
  correo = '';
  password = '';
  rol = 'veterinario';
  salario: number | null = null;

  editando = false;
  trabajadorId = '';
  cargandoFormulario = false;
  cargandoLista = false;

  roles = [
    { value: 'veterinario', label: 'Veterinario' },
    { value: 'recepcionista', label: 'Recepcionista' },
    { value: 'asistente', label: 'Asistente' }
  ];

  ngOnInit(): void {
    this.cargarTrabajadores();
  }

  async cargarTrabajadores(): Promise<void> {
    this.cargandoLista = true;

    try {
      const referencia = collection(this.firestore, 'usuarios');
      const resultado = await getDocs(referencia);

      this.trabajadores = resultado.docs
        .map(documento => {
          const datos = documento.data();

          return {
            id: documento.id,
            uid: datos['uid'] || documento.id,
            name: datos['name'] || '',
            email: datos['email'] || datos['username'] || '',
            rol: datos['rol'] || '',
            salario: Number(datos['salario'] || 0),
            estado: datos['estado'] !== false
          } as Trabajador;
        })
        .filter(usuario =>
          ['veterinario', 'recepcionista', 'asistente'].includes(usuario.rol)
        );

    } catch (error) {
      console.error('Error al cargar trabajadores:', error);

      Swal.fire(
        'Error',
        'No se pudo cargar la lista de trabajadores.',
        'error'
      );
    } finally {
      this.cargandoLista = false;
      this.cdr.detectChanges();
    }
  }

  validarFormulario(): boolean {
    if (
      !this.nombre.trim() ||
      !this.correo.trim() ||
      this.salario === null ||
      this.salario < 0 ||
      !this.rol
    ) {
      Swal.fire(
        'Campos incompletos',
        'Completa todos los campos correctamente.',
        'warning'
      );
      return false;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      this.correo.trim()
    );

    if (!emailValido) {
      Swal.fire('Correo inválido', 'Verifica el correo electrónico.', 'warning');
      return false;
    }

    if (!this.editando) {
      const passwordValida =
        /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{6,}$/.test(this.password);

      if (!passwordValida) {
        Swal.fire(
          'Contraseña inválida',
          'Debe tener al menos 6 caracteres, incluyendo letras y números.',
          'warning'
        );
        return false;
      }
    }

    return true;
  }

  async guardarTrabajador(): Promise<void> {
    if (!this.validarFormulario()) return;

    this.cargandoFormulario = true;

    try {
      if (this.editando) {
        await updateDoc(
          doc(this.firestore, 'usuarios', this.trabajadorId),
          {
            name: this.nombre.trim(),
            rol: this.rol,
            salario: Number(this.salario)
          }
        );

        await Swal.fire(
          'Actualizado',
          'Los datos del trabajador fueron actualizados.',
          'success'
        );

      } else {
        const correoLimpio = this.correo.trim().toLowerCase();

        // Crear la cuenta sin modificar la sesión principal
        const usuario = await this.secondaryAuth.crearUsuario(
          correoLimpio,
          this.password
        );

        // Guardar el perfil del trabajador en Firestore
        await setDoc(
          doc(this.firestore, 'usuarios', usuario.uid),
          {
            uid: usuario.uid,
            username: correoLimpio,
            email: correoLimpio,
            name: this.nombre.trim(),
            rol: this.rol,
            salario: Number(this.salario),
            estado: true,
            fechaRegistro: serverTimestamp()
          }
        );

        await Swal.fire(
          'Trabajador registrado',
          'La cuenta fue creada correctamente. Ya puedes entregarle sus credenciales.',
          'success'
        );
      }

      this.limpiarFormulario();
      await this.cargarTrabajadores();

    } catch (error: any) {
      console.error('Error al guardar trabajador:', error);

      let mensaje = 'No se pudo completar la operación.';

      if (error.code === 'auth/email-already-in-use') {
        mensaje = 'Este correo ya está registrado en Firebase Authentication.';
      } else if (error.code === 'auth/invalid-email') {
        mensaje = 'El correo electrónico no es válido.';
      } else if (error.code === 'auth/weak-password') {
        mensaje = 'La contraseña es demasiado débil.';
      } else if (error.code === 'permission-denied') {
        mensaje = 'No tienes permisos para realizar esta operación en Firestore.';
      }

      Swal.fire('Error', mensaje, 'error');

    } finally {
      this.cargandoFormulario = false;
      this.cdr.detectChanges();
    }
  }

  editarTrabajador(trabajador: Trabajador): void {
    this.editando = true;
    this.trabajadorId = trabajador.id;

    this.nombre = trabajador.name;
    this.correo = trabajador.email;
    this.rol = trabajador.rol;
    this.salario = trabajador.salario;
    this.password = '';
    this.cdr.detectChanges();
  }

  async cambiarEstado(trabajador: Trabajador): Promise<void> {
    const nuevoEstado = !trabajador.estado;

    const confirmacion = await Swal.fire({
      title: nuevoEstado ? '¿Activar trabajador?' : '¿Desactivar trabajador?',
      text: nuevoEstado
        ? 'El trabajador volverá a estar habilitado en el sistema.'
        : 'El trabajador ya no podrá acceder a las funciones protegidas cuando se compruebe su estado.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar'
    });

    if (!confirmacion.isConfirmed) return;

    try {
      await updateDoc(
        doc(this.firestore, 'usuarios', trabajador.id),
        { estado: nuevoEstado }
      );

      await this.cargarTrabajadores();

      Swal.fire(
        'Actualizado',
        `El trabajador fue ${nuevoEstado ? 'activado' : 'desactivado'}.`,
        'success'
      );

    } catch (error) {
      console.error('Error al cambiar estado:', error);
      Swal.fire('Error', 'No se pudo cambiar el estado.', 'error');
    }
  }

  limpiarFormulario(): void {
    this.nombre = '';
    this.correo = '';
    this.password = '';
    this.rol = 'veterinario';
    this.salario = null;

    this.editando = false;
    this.trabajadorId = '';
  }

}
