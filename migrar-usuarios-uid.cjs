
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

const serviceAccount = require('./serviceAccountKey.json');

const app = initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore(app);
const auth = getAuth(app);

async function migrarUsuarios() {
  let migrados = 0;
  let omitidos = 0;
  let errores = 0;

  try {
    console.log('Iniciando migración de usuarios...\n');

    const snapshot = await db.collection('usuarios').get();

    for (const documento of snapshot.docs) {
      const datos = documento.data();
      const uid = datos.uid;

      if (!uid) {
        console.log(`Omitido: ${documento.id} (sin UID)`);
        omitidos++;
        continue;
      }

      // Ya tiene el UID como identificador
      if (documento.id === uid) {
        console.log(`Correcto: ${datos.username || uid}`);
        omitidos++;
        continue;
      }

      try {
        // Comprobar que la cuenta existe en Firebase Authentication
        await auth.getUser(uid);

        const documentoAntiguo = db.collection('usuarios')
          .doc(documento.id);

        const documentoNuevo = db.collection('usuarios')
          .doc(uid);

        const resultado = await db.runTransaction(async (transaction) => {
          const origen = await transaction.get(documentoAntiguo);
          const destino = await transaction.get(documentoNuevo);

          if (!origen.exists) {
            return 'no-existe';
          }

          // No sobrescribir documentos existentes
          if (destino.exists) {
            return 'destino-existente';
          }

          // Copiar todos los campos y eliminar el documento anterior
          transaction.set(documentoNuevo, origen.data());
          transaction.delete(documentoAntiguo);

          return 'migrado';
        });

        if (resultado === 'migrado') {
          console.log(`Migrado correctamente: ${datos.username || uid}`);
          migrados++;
        } else {
          console.log(`Omitido: ${datos.username || uid} (${resultado})`);
          omitidos++;
        }

      } catch (error) {
        console.error(
          `Error con ${datos.username || uid}:`,
          error.message
        );
        errores++;
      }
    }

    console.log('\n========== RESUMEN ==========');
    console.log('Migrados:', migrados);
    console.log('Omitidos:', omitidos);
    console.log('Errores:', errores);
    console.log('=============================');

  } catch (error) {
    console.error('Error general:', error);
  }
}

migrarUsuarios();
