
import { Injectable } from '@angular/core';
import {
  initializeApp,
  getApps,
  FirebaseApp
} from 'firebase/app';

import {
  getAuth,
  Auth,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';

import { firebaseConfig } from '../../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class SecondaryAuthService {

  private secondaryApp: FirebaseApp;
  private secondaryAuth: Auth;

  constructor() {
    const appExistente = getApps().find(
      app => app.name === 'secondary'
    );

    this.secondaryApp = appExistente
      ? appExistente
      : initializeApp(firebaseConfig, 'secondary');

    this.secondaryAuth = getAuth(this.secondaryApp);
  }

  async crearUsuario(email: string, password: string) {
    const credencial = await createUserWithEmailAndPassword(
      this.secondaryAuth,
      email,
      password
    );

    const usuario = credencial.user;

    await signOut(this.secondaryAuth);

    return usuario;
  }
}
