
const admin = require('firebase-admin');

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

async function migrarUsuarios() {

  console.log('Iniciando migración de clientes...');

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

    // Evitar migrar cuentas que ya tienen UID
    if (usuario.uid) {
      omitidos++;
      continue;
    }

    if (!usuario.username || !usuario.password) {
      console.log('Datos incompletos:', documento.id);
      errores++;
      continue;
    }

    try {

      // Crear cuenta en Firebase Authentication
      const nuevoUsuario = await auth.createUser({
        email: usuario.username,
        password: usuario.password
      });

      // Vincular UID y eliminar contraseña antigua
      await documento.ref.update({
        uid: nuevoUsuario.uid,
        password: admin.firestore.FieldValue.delete()
      });

      migrados++;

      console.log('Migrado:', usuario.username);

    } catch (error) {

      console.error(
        'Error migrando:',
        usuario.username,
        error.message
      );

      errores++;
    }
  }

  console.log('-----------------------------');
  console.log('Migración finalizada');
  console.log('Migrados:', migrados);
  console.log('Omitidos:', omitidos);
  console.log('Errores:', errores);
}

migrarUsuarios()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error general:', error);
    process.exit(1);
  });
