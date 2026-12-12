# Guía de activación de Firebase (Fase 2 · Registro de clase)

Esta guía conecta **Ortografía Socrática 5.º** con **Firebase Authentication (Google)** y **Cloud Firestore (región Europa)** manteniendo el alojamiento gratuito en GitHub Pages y sin necesidad de servidor Node.js.

> **Importante (Normativa escolar española / RGPD):** Crea la base de datos Firestore en una **región de la Unión Europea** (`eur3` Europe / `europe-southwest1` Madrid) para que los datos del alumnado permanezcan dentro del EEE.

---

## Paso 1 · Crear el proyecto en Firebase
1. Entra en [console.firebase.google.com](https://console.firebase.google.com/) con tu cuenta de Google.
2. Pulsa **Agregar proyecto** (ej. `ortografia-socratica-5-asb`). Puedes desactivar Google Analytics (no hace falta para el alumnado).

## Paso 2 · Activar inicio de sesión con Google (Firebase Auth)
1. En el menú lateral: **Compilación → Authentication → Comenzar**.
2. En **Sign-in method**, activa el proveedor **Google**.
3. En **Authentication → Settings → Authorized domains**, añade:
   - `jokintxu-bit.github.io`
   - `localhost` (ya suele venir añadido para pruebas locales).

## Paso 3 · Crear la base de datos Firestore en Europa
1. En el menú lateral: **Compilación → Firestore Database → Crear base de datos**.
2. Elige **Ubicación: `eur3 (europe-west)`** o **`europe-southwest1 (Madrid)`**.
3. Inicia en modo producción y ve a la pestaña **Reglas (Rules)**.
4. Copia y pega el contenido del archivo [`firestore.rules`](firestore.rules) de este repositorio (verificando que tu correo de Google docente está en la lista `isTeacher()`) y pulsa **Publicar**.

## Paso 4 · Obtener las claves públicas Web de Firebase
1. En la rueda dentada arriba a la izquierda: **Configuración del proyecto → Tus apps → Añadir app Web (`</>`)**.
2. Regístrala (no hace falta Firebase Hosting) y copia los valores de `firebaseConfig`:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

## Paso 5 · Añadir las variables en GitHub (para que GitHub Pages las use)
1. En tu repositorio `jokintxu-bit/ortografia-socratica-5`, ve a **Settings → Secrets and variables → Actions**.
2. En la pestaña **Variables** (son claves públicas de cliente Firebase, protegidas por las reglas de Firestore), crea estas variables:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_TEACHER_EMAILS` (ej. `jokintxu@gmail.com` o varios correos separados por coma)
   - *(Opcional)* `NEXT_PUBLIC_ALLOWED_STUDENT_DOMAIN` (ej. `asbilbao.org` si quieres aceptar solo cuentas del colegio)
3. Ve a **Actions → Desplegar en GitHub Pages → Run workflow** para recompilar con las nuevas variables.

A partir de ese momento:
- El alumnado inicia sesión con Google (1 clic) y su progreso se guarda en `students/{uid}` en Firestore.
- Al entrar tú en **Panel Docente** con tu cuenta autorizada, verás el resumen de **toda la clase**, el detalle alumno por alumno y el botón para descargar el informe en **CSV/Excel**.

