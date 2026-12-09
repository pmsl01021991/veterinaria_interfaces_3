
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

const serviceAccount = require('./serviceAccountKey.json');

const app = initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore(app);
const auth = getAuth(app);

async function crearAdministrador() {
  try {
    const email = 'admin@gmail.com';
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 6) {
      throw new Error('Debes proporcionar una contraseña válida.');
    }

    // Crear cuenta en Firebase Authentication
    const usuario = await auth.createUser({
      email,
      password,
      displayName: 'Administrador',
      emailVerified: true
    });

    // Crear perfil en Firestore
    await db.collection('usuarios').add({
      uid: usuario.uid,
      username: email,
      name: 'Administrador',
      rol: 'admin'
    });

    console.log('Administrador creado correctamente.');
    console.log('Correo:', email);
    console.log('UID:', usuario.uid);

  } catch (error) {
    console.error('Error al crear administrador:', error.message);
  }
}

crearAdministrador();
