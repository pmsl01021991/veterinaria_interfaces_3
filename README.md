# 🐶 Huellitas Programadoras – Aplicación Web para una Clínica Veterinaria

## 🧩 Descripción general

**Huellitas Programadoras** es una aplicación web desarrollada con **Angular** para la gestión de los procesos de una clínica veterinaria. Su objetivo es optimizar la administración de información, facilitar la atención a los clientes y proporcionar herramientas para el control interno del personal.

La aplicación integra **Firebase Authentication** para la autenticación de usuarios y **Cloud Firestore** como base de datos en la nube, permitiendo gestionar información de manera centralizada.

El sistema cuenta con una interfaz moderna, responsiva e intuitiva, con módulos diferenciados según el tipo de usuario y sus permisos de acceso.

Entre sus funcionalidades se encuentran la gestión de mascotas, propietarios, citas, adopciones, servicios y administración del personal de la clínica.

---

## 🎯 Objetivos del proyecto

- Desarrollar una aplicación web dinámica y responsiva utilizando Angular.
- Implementar un sistema de autenticación de usuarios mediante Firebase Authentication.
- Almacenar y administrar información utilizando Cloud Firestore.
- Gestionar registros de mascotas, propietarios y citas veterinarias.
- Implementar roles y restricciones de acceso según el tipo de usuario.
- Incorporar un módulo administrativo para gestionar al personal de la clínica.
- Permitir que los trabajadores consulten su información laboral y salarial.
- Mejorar la experiencia del usuario mediante una interfaz visual moderna e intuitiva.
- Aplicar buenas prácticas de desarrollo frontend, organización de componentes y servicios.

---

## ⚙️ Tecnologías utilizadas

| Tecnología | Descripción |
|---|---|
| **Angular 20** | Framework principal utilizado para desarrollar la aplicación web. |
| **TypeScript** | Lenguaje utilizado para implementar la lógica de los componentes y servicios. |
| **HTML5** | Estructura de las páginas y componentes de la aplicación. |
| **CSS3** | Diseño visual, estilos personalizados, animaciones y adaptación a diferentes pantallas. |
| **Firebase Authentication** | Servicio de autenticación y administración de sesiones de usuarios. |
| **Cloud Firestore** | Base de datos NoSQL utilizada para almacenar la información del sistema. |
| **AngularFire** | Integración de Firebase con Angular. |
| **Node.js** | Entorno necesario para ejecutar Angular CLI y administrar las dependencias. |
| **Firebase Hosting** | Servicio utilizado para publicar la aplicación web en Internet. |
| **Git / GitHub** | Control de versiones y almacenamiento remoto del código fuente. |
| **Visual Studio Code** | Editor de código utilizado durante el desarrollo. |

---

## 🏗️ Estructura del proyecto

El proyecto está organizado mediante componentes, servicios, vistas y archivos de configuración de Angular.

```text
mi-proyecto01-integrado-huellitas/
│
├── src/
│   ├── app/
│   │   ├── components/
│   │   │
│   │   ├── services/
│   │   │   ├── secondary_auth.ts
│   │   │   └── ...
│   │   │
│   │   ├── authentication.ts
│   │   ├── gestion_personal.ts
│   │   ├── gestion_personal.html
│   │   ├── gestion_personal.css
│   │   ├── mi_sueldo.ts
│   │   ├── mi_sueldo.html
│   │   ├── mi_sueldo.css
│   │   └── ...
│   │
│   ├── assets/
│   ├── environments/
│   ├── index.html
│   ├── main.ts
│   └── styles.css
│
├── angular.json
├── firebase.json
├── .firebaserc
├── package.json
├── package-lock.json
└── README.md
```

*Nota: La estructura mostrada es referencial y destaca los archivos y módulos trabajados. El proyecto puede contener otros componentes, servicios y archivos adicionales.*

---

## 🔐 Autenticación y administración de usuarios

La aplicación utiliza **Firebase Authentication** para permitir el inicio de sesión de los usuarios registrados.

Se implementó la consulta de información del usuario en la colección `usuarios` de Cloud Firestore, utilizando su identificador UID para relacionar su cuenta de autenticación con su perfil dentro del sistema.

### Roles de usuario

El sistema contempla los siguientes roles:

| Rol | Descripción |
|---|---|
| **Administrador (admin)** | Tiene acceso a las funciones administrativas y a la gestión del personal. |
| **Cliente (cliente)** | Usuario que accede a las funcionalidades destinadas a los clientes. |
| **Veterinario (veterinario)** | Personal encargado de las funciones correspondientes a su perfil. |
| **Recepcionista (recepcionista)** | Personal que accede a las funciones correspondientes a recepción. |
| **Asistente (asistente)** | Personal que accede a las funciones correspondientes a su perfil. |

### Control de acceso

Se implementaron mecanismos de protección de rutas mediante `authGuard` y `roleGuard`, con el propósito de controlar la navegación según la sesión y el rol del usuario.

- Los usuarios deben iniciar sesión para acceder a las secciones protegidas.
- El administrador puede ingresar al módulo de gestión de personal.
- Los trabajadores pueden acceder a su módulo de información salarial.
- Los usuarios que no tienen permisos para una sección no deben acceder a ella mediante la navegación de la aplicación.

---

## 👨‍💼 Módulo de gestión de personal

Se desarrolló el módulo **Gestión del Personal**, destinado al administrador de la clínica veterinaria.

Este módulo permite administrar los trabajadores registrados en el sistema.

### Funcionalidades implementadas

- **Registro de trabajadores:** permite registrar nuevos integrantes del personal.
- **Asignación de roles:** permite seleccionar entre veterinario, recepcionista y asistente.
- **Registro de salario:** permite establecer la remuneración correspondiente a cada trabajador.
- **Visualización del personal:** muestra los trabajadores registrados en una tabla organizada.
- **Edición de información:** permite modificar el nombre, rol y salario de un trabajador.
- **Activación y desactivación:** permite cambiar el estado de las cuentas laborales.
- **Validación de formularios:** controla los datos ingresados antes de guardar la información.
- **Limpieza del formulario:** permite restablecer los campos después de las operaciones.

### Diseño de interfaz

El módulo cuenta con:

- Encabezado de administración.
- Tarjetas informativas.
- Formulario de registro y edición.
- Tabla de trabajadores.
- Indicadores de estado.
- Iconografía e ilustraciones relacionadas con el entorno veterinario.
- Animaciones y efectos visuales al interactuar con los elementos.
- Diseño adaptable a diferentes tamaños de pantalla.

---

## 💰 Módulo de consulta de sueldo del trabajador

Se implementó el módulo **Mi Sueldo**, destinado al personal de la clínica.

Su finalidad es permitir que cada trabajador consulte su propia información laboral y salarial sin necesidad de acceder al módulo administrativo.

### Funcionalidades implementadas

- **Identificación del trabajador:** obtiene el UID de la sesión activa mediante Firebase Authentication.
- **Consulta de información:** recupera los datos del trabajador desde la colección `usuarios` de Firestore.
- **Visualización del sueldo:** muestra el salario registrado por el administrador.
- **Información personal:** presenta el nombre y correo electrónico del trabajador.
- **Información laboral:** muestra el rol asignado.
- **Validación del perfil:** verifica que el usuario tenga un rol laboral permitido.
- **Validación del estado:** impide mostrar la información laboral si la cuenta se encuentra desactivada.
- **Control de carga y errores:** presenta mensajes cuando no se encuentra información o no se puede completar la consulta.

### Diseño de interfaz

La pantalla incluye:

- Saludo personalizado.
- Tarjeta principal con el sueldo mensual.
- Información del puesto de trabajo.
- Estado de la cuenta.
- Datos personales y laborales.
- Elementos gráficos e ilustraciones de mascotas.
- Iconos SVG y animaciones interactivas.
- Estilos responsivos para mejorar la experiencia de usuario.

---

## 🔑 Gestión de cuentas del personal

Para registrar las cuentas de los trabajadores se implementó el servicio `SecondaryAuthService`, ubicado en:

```text
src/app/services/secondary_auth.ts
```

Este servicio utiliza una instancia secundaria de Firebase Authentication para crear cuentas laborales sin reemplazar la sesión activa del administrador.

De esta manera, el administrador puede registrar trabajadores desde el módulo de gestión de personal y mantener su propia sesión iniciada.

---

## 🗄️ Base de datos: Cloud Firestore

La aplicación utiliza **Cloud Firestore**, una base de datos NoSQL en la nube.

Entre las colecciones utilizadas por el sistema se encuentran:

| Colección | Propósito |
|---|---|
| `usuarios` | Almacena los perfiles, roles, correos, estados y datos laborales de los usuarios. |
| `mascotas` | Almacena información relacionada con las mascotas. |
| `citas` | Almacena información de las citas veterinarias. |
| `adopciones` | Gestiona información relacionada con las adopciones. |
| `servicios` | Almacena información de los servicios de la clínica. |
| `duenos` | Almacena información de los propietarios. |
| `mascotas-huellitas` | Colección adicional utilizada en el sistema. |

### Seguridad de Firestore

Se configuraron reglas de seguridad para controlar el acceso a los documentos.

En la colección `usuarios` se establecieron restricciones para que:

- Cada usuario pueda consultar su propio documento.
- El administrador pueda consultar los perfiles del personal.
- Los clientes puedan registrarse con el rol correspondiente.
- El administrador pueda registrar y modificar perfiles laborales.
- Las operaciones de eliminación de perfiles estén restringidas al administrador.

Las demás colecciones cuentan con reglas de acceso para usuarios autenticados, de acuerdo con la configuración actual del proyecto.

---

## 🧭 Funcionalidades principales de la aplicación

- **Autenticación:** inicio de sesión mediante Firebase Authentication.
- **Gestión de usuarios:** administración de perfiles y roles.
- **Registro de mascotas:** permite gestionar información de las mascotas.
- **Gestión de citas:** permite administrar información de citas veterinarias.
- **Adopciones:** módulo destinado a la información relacionada con adopciones.
- **Gestión de servicios:** organización de los servicios ofrecidos por la clínica.
- **Gestión de personal:** registro, edición y control del estado de los trabajadores.
- **Consulta de sueldo:** permite a los trabajadores visualizar su información salarial.
- **Control de acceso:** protección de rutas según la autenticación y el rol.
- **Interfaz responsiva:** adaptación de la aplicación a diferentes dispositivos.
- **Diseño interactivo:** uso de iconos, ilustraciones, animaciones y efectos visuales.

---

## 🚀 Instalación y ejecución del proyecto

### 1. Requisitos previos

Antes de ejecutar el proyecto, es necesario contar con:

- Node.js 18 o superior.
- Angular CLI 20.
- Git.
- Visual Studio Code.
- Una cuenta de Firebase con acceso al proyecto.

Para verificar las instalaciones:

```bash
node -v
npm -v
ng version
```

### 2. Clonar el repositorio

```bash
git clone https://github.com/pmsl01021991/veterinaria_interfaces_3
```

Ingresar a la carpeta del proyecto:

```bash
cd veterinaria_interfaces_3
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Ejecutar la aplicación en desarrollo

```bash
ng serve
```

Abrir el navegador en:

```text
http://localhost:4200
```

---

## 🌐 Despliegue en Firebase Hosting

La aplicación se encuentra desplegada mediante **Firebase Hosting**, permitiendo acceder al sistema desde Internet.

**Enlace de la aplicación:**

https://veterinariainterfaces3.web.app/

### Actualizar la aplicación publicada

Cuando se realizan cambios en el código fuente, es necesario generar una nueva compilación y publicarla en Firebase Hosting.

**1. Compilar el proyecto Angular**

Desde la terminal de Visual Studio Code, ubicada en la carpeta principal del proyecto, ejecutar:

```bash
npx ng build
```

Este comando genera los archivos optimizados de producción dentro de la carpeta `dist/`.

**2. Publicar los cambios en Firebase Hosting**

```bash
firebase deploy --only hosting
```

Este comando publica la versión compilada de la aplicación en Firebase Hosting.

**3. Verificar la publicación**

Ingresar al enlace de la aplicación y actualizar el navegador para comprobar que los cambios se encuentren disponibles.

---

## 🧑‍💻 Herramientas de desarrollo

| Herramienta | Uso |
|---|---|
| **Visual Studio Code** | Desarrollo y edición del código fuente. |
| **Angular CLI** | Creación, ejecución y compilación del proyecto. |
| **Firebase Console** | Administración de Authentication, Firestore y Hosting. |
| **Git** | Control de versiones. |
| **GitHub** | Repositorio remoto del proyecto. |
| **Navegador web** | Pruebas y validación de la aplicación. |

---

## 🧾 Conclusión

El proyecto **Huellitas Programadoras** representa la implementación de una aplicación web para una clínica veterinaria utilizando Angular y los servicios de Firebase.

Durante su desarrollo se implementaron funcionalidades para la gestión de información, autenticación de usuarios, control de acceso mediante roles, administración de trabajadores y consulta de información salarial.

Asimismo, se trabajó en la mejora de la experiencia visual mediante interfaces responsivas, componentes organizados, ilustraciones y animaciones interactivas.

La integración de Angular con Firebase permite contar con una solución web que centraliza la información y facilita la administración de los procesos de la clínica veterinaria.

---

## ✍️ Autores

- **Grupo:** 2
- **Curso:** Desarrollo de Interfaces 3
- **Institución:** IDAT
- **Año:** 2026

---

## 📚 Licencia

Este proyecto fue desarrollado con fines educativos y académicos.

El código fuente puede ser utilizado con fines didácticos, respetando la autoría correspondiente.

---

## 🛡️ Sistema de seguridad adicional para administradores

Se implementó un segundo nivel de verificación de identidad para las cuentas con rol de **administrador (admin)**, utilizando reconocimiento facial y verificación mediante una frase de seguridad.

Este mecanismo se ejecuta después del inicio de sesión mediante Firebase Authentication, con el objetivo de añadir una comprobación adicional antes de permitir el acceso a la interfaz administrativa.

### 🔐 Métodos de verificación

El sistema contempla dos métodos:

**1. Reconocimiento facial**

- Activación de la cámara del dispositivo.
- Detección del rostro mediante la biblioteca `@vladmandic/face-api`.
- Obtención de un descriptor facial para representar las características del rostro.
- Envío del descriptor al servicio de seguridad de Cloudflare Workers.
- Comparación con el descriptor facial previamente registrado.
- Autorización cuando la verificación cumple el umbral de similitud establecido.

**2. Verificación mediante frase de seguridad**

Si el reconocimiento facial no permite verificar la identidad, el sistema ofrece una segunda alternativa mediante una frase de seguridad.

- Activación del reconocimiento de voz del navegador.
- Captura de la frase pronunciada por el administrador.
- Transcripción del audio a texto mediante Web Speech API.
- Envío del texto al servicio de seguridad para comprobar si coincide con la frase registrada.
- Control de intentos fallidos, con un máximo de tres intentos de verificación.

*Nota: La verificación de voz implementada compara el texto reconocido con una frase secreta registrada. No realiza identificación biométrica de la voz de la persona.*

### 🔊 Asistente de voz JARVIS

Se incorporó una función de asistencia por voz mediante Web Speech Synthesis.

El sistema reproduce mensajes hablados durante el proceso de autenticación:

- Informa al administrador cuando se activa la cámara.
- Solicita que mire directamente hacia ella para verificar su identidad.
- Solicita pronunciar la frase de seguridad cuando la verificación facial no resulta exitosa.
- Reproduce un mensaje de bienvenida cuando se verifica correctamente la identidad del administrador.

La bienvenida se ejecuta tanto cuando la verificación facial es exitosa como cuando se completa correctamente la verificación mediante la frase de seguridad.

### 🔄 Flujo de autenticación del administrador

1. El administrador ingresa su correo electrónico y contraseña.
2. Firebase Authentication valida sus credenciales.
3. El sistema consulta su perfil y comprueba que tenga el rol `admin`.
4. Se inicia el reconocimiento facial.
5. Si el rostro es verificado correctamente, se autoriza el acceso.
6. Si no se consigue verificar el rostro, se solicita la frase de seguridad.
7. Si la frase coincide, se autoriza el acceso.
8. Si se agotan los tres intentos de verificación de la frase, se cierra la sesión de Firebase y se deniega el acceso a la interfaz.

Los demás roles mantienen su flujo de inicio de sesión habitual.

---

## ☁️ Servicio de seguridad con Cloudflare

Para gestionar las verificaciones adicionales del administrador se implementó un servicio independiente mediante **Cloudflare Workers**, conectado a una base de datos **Cloudflare D1**.

Esta arquitectura permite separar las operaciones de seguridad del frontend desarrollado en Angular.

### Componentes implementados

| Componente | Función |
|---|---|
| **Cloudflare Worker** | Procesa las solicitudes de registro y verificación de seguridad. |
| **Cloudflare D1** | Almacena los registros faciales, la información de las frases de seguridad y los intentos de verificación. |
| **Firebase Authentication** | Proporciona los tokens de autenticación utilizados para validar la identidad de la cuenta. |
| **Cloud Firestore** | Permite comprobar el rol del usuario antes de realizar las operaciones administrativas. |

### Endpoints de seguridad

El Worker implementa los siguientes endpoints:

| Endpoint | Método | Función |
|---|---|---|
| `/api/admin/verify` | POST | Verificación de autenticación y permisos administrativos. |
| `/api/admin/face/register` | POST | Registro del descriptor facial del administrador. |
| `/api/admin/face/verify` | POST | Verificación del rostro registrado. |
| `/api/admin/voice/register` | POST | Registro de la frase de seguridad. |
| `/api/admin/voice/verify` | POST | Verificación de la frase pronunciada. |

Las operaciones protegidas requieren un token de Firebase Authentication y una comprobación del rol administrativo.

### Protección de los registros

Se implementaron mecanismos adicionales:

- Cifrado AES-GCM para almacenar el descriptor facial.
- Generación de hash de la frase de seguridad mediante PBKDF2 con SHA-256.
- Utilización de salt para el procesamiento de la frase.
- Control de hasta tres intentos de verificación de voz por sesión de autenticación.
- Eliminación del registro de intentos de la sesión cuando la frase se verifica correctamente.
- Limpieza automática de registros antiguos de intentos mediante un activador Cron de Cloudflare.

### Limpieza automática de registros

Se configuró una tarea programada en Cloudflare Workers para eliminar los registros de intentos de verificación con más de 30 días de antigüedad.

La tarea se ejecuta diariamente mediante el siguiente cron:

```text
0 5 * * *
```

Esta configuración corresponde a las 05:00 UTC, equivalente a la medianoche en Perú.

La limpieza afecta únicamente a los registros antiguos de intentos y no elimina los registros faciales ni las frases de seguridad almacenadas.

---

## 🗃️ Base de datos Cloudflare D1

Se crearon las siguientes tablas para administrar la información relacionada con la seguridad adicional del administrador:

| Tabla | Propósito |
|---|---|
| `administradores_biometria` | Almacena los descriptores faciales cifrados y el estado de registro facial. |
| `administradores_voz` | Almacena el salt y el hash de la frase de seguridad, además del estado del registro. |
| `administradores_voz_intentos` | Controla los intentos de verificación asociados al UID y al momento de autenticación de Firebase. |

Esta base de datos funciona de manera independiente de Cloud Firestore y es administrada por el servicio Cloudflare Worker.

---

## 📁 Servicios de seguridad en Angular

Se organizaron los servicios encargados de integrar las funciones de seguridad con el frontend.

| Archivo | Responsabilidad |
|---|---|
| `src/app/seguridad/reconocimiento-facial.service.ts` | Carga los modelos faciales, activa la cámara, obtiene descriptores y realiza las solicitudes de verificación facial. |
| `src/app/seguridad/voz.service.ts` | Gestiona la captura de la frase de seguridad y las solicitudes de registro y verificación mediante Cloudflare Worker. |
| `src/app/components/authentication/authentication.ts` | Integra los métodos de seguridad con el proceso de inicio de sesión y gestiona los mensajes hablados de JARVIS. |

La integración permite mantener separada la lógica de reconocimiento facial y verificación de voz de la lógica principal de autenticación.

