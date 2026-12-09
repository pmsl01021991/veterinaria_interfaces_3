import { Component, OnDestroy, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, doc, getDoc} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { onAuthStateChanged, Unsubscribe } from 'firebase/auth';

interface DatosSueldo {
  name: string;
  email: string;
  rol: string;
  salario: number;
  estado: boolean;
}

@Component({
  selector: 'app-mi-sueldo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mi_sueldo.html',
  styleUrls: ['./mi_sueldo.css']
})
export class MiSueldo implements OnInit, OnDestroy {

  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private cdr = inject(ChangeDetectorRef);
  private cancelarObservador?: Unsubscribe;
  private destroyed = false;

  trabajador: DatosSueldo | null = null;
  cargando = true;
  error = '';

  ngOnInit(): void {
    
    this.cancelarObservador = onAuthStateChanged(
      
      this.auth,
      async usuario => {
        if (this.destroyed) return;
        if (!usuario) {
          this.trabajador = null;
          this.error = 'Debes iniciar sesión para consultar tu sueldo.';
          this.cargando = false;
          this.cdr.detectChanges();
          return;
        }

        await this.cargarSueldo(usuario.uid);
      }
    );
  }

  async cargarSueldo(uid: string): Promise<void> {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    try {
      const referencia = doc(this.firestore, 'usuarios', uid);
      const resultado = await getDoc(referencia);
      if (this.destroyed) return;

      if (!resultado.exists()) {
        this.error = 'No se encontró tu información laboral.';
        return;
      }

      const datos = resultado.data();

      if (
        !['veterinario', 'recepcionista', 'asistente'].includes(
          datos['rol']
        )
      ) {
        this.error = 'No tienes un perfil de trabajador habilitado.';
        return;
      }

      if (datos['estado'] === false) {
        this.error = 'Tu cuenta laboral se encuentra desactivada.';
        return;
      }

      this.trabajador = {
        name: datos['name'] || '',
        email: datos['email'] || datos['username'] || '',
        rol: datos['rol'] || '',
        salario: Number(datos['salario'] || 0),
        estado: datos['estado'] !== false
      };
      this.cdr.detectChanges();

    } catch (error) {
      console.error('Error al consultar sueldo:', error);
      this.error = 'No se pudo consultar tu información salarial.';
    } finally {
      if (!this.destroyed) {
        this.cargando = false;
        this.cdr.detectChanges();
      }
    }
  }

    ngOnDestroy(): void {
    this.destroyed = true;
    this.cancelarObservador?.();
  }
}
