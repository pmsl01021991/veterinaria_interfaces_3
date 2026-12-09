
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

const serviceAccount = require('./serviceAccountKey.json');

// Inicializar Firebase Admin
const app = initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore(app);
const auth = getAuth(app);

async function migrarUsuarios() {

  console.log('Iniciando migración de clientes...\n');

  const usuariosRef = db.collection('usuarios');
  const snapshot = await usuariosRef.get();

  let migrados = 0;
  let omitidos = 0;
  let errores = 0;

  for (const documento of snapshot.docs) {

    const usuario = documento.data();

    // Migrar solamente clientes
    if (usuario.rol !== 'cliente') {
      continue;
    }

    // Evitar duplicaciones
    if (usuario.uid) {
      omitidos++;
      console.log('Ya migrado:', usuario.username);
      continue;
    }

    if (!usuario.username || !usuario.password) {
      errores++;
      console.log('Datos incompletos:', documento.id);
      continue;
    }

    try {

      // Crear usuario en Firebase Authentication
      const nuevoUsuario = await auth.createUser({
        email: usuario.username,
        password: usuario.password
      });

      // Actualizar documento existente
      await documento.ref.update({
        uid: nuevoUsuario.uid,
        password: FieldValue.delete()
      });

      migrados++;

      console.log('Migrado correctamente:', usuario.username);

    } catch (error) {

      errores++;

      console.error(
        'Error migrando:',
        usuario.username,
        error.code || error.message
      );
    }
  }

  console.log('\n================================');
  console.log('RESUMEN DE MIGRACIÓN');
  console.log('================================');
  console.log('Migrados:', migrados);
  console.log('Omitidos:', omitidos);
  console.log('Errores:', errores);
  console.log('================================');
}

migrarUsuarios()
  .catch(error => {
    console.error('Error general:', error);
    process.exitCode = 1;
  });
