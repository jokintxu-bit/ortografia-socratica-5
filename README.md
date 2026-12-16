# Ortografía Socrática 5.º · American School of Bilbao

Entrenador ortográfico interactivo para **5.º de Educación Primaria (Tercer Ciclo, LOMLOE)** basado en un **Motor Socrático Determinista** local, sin conexión a APIs de IA generativa en tiempo real para garantizar la privacidad del alumnado.

- **Autoría y dirección pedagógica:** Jokin Bitorika · American School of Bilbao
- **Transparencia IA:** Desarrollo técnico y estructuración curricular asistidos por Inteligencia Artificial (Gemini / Antigravity) bajo supervisión docente. En el aula funciona 100 % en local y de forma determinista.

## Características principales

- **Mapa de Saberes LOMLOE completo (8 módulos activos · 82 retos):** *Acentuación desde Cero* (12 retos), *Interrogativos y Exclamativos*, *Diptongos e Hiatos*, *Grafías Dudosas: B/V y G/J*, *Tilde Diacrítica*, *Uso de H e H Intercalada*, *Signos de Puntuación* y *Palabras Homófonas* (10 retos cada uno).
- **Ciclo Socrático («¡Pensemos juntos!»):** Ante un error, evita el rojo agresivo y despliega un diálogo guiado de 2–3 micropasos con pistas suaves en tonos ámbar y orden de opciones aleatorizado por sesión.
- **Repetición adaptativa:** Los retos resueltos con ayuda socrática regresan más adelante en la sesión con una oración diferente.
- **Panel Docente (`/docente`):** Integración con **Firebase Auth (Google)** y **Cloud Firestore** para seguimiento multi-alumno y exportación CSV (con respaldo automático en `localStorage` en modo local).

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Publicación automática en GitHub Pages

El repositorio incluye el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que compila automáticamente la exportación estática (`out/`) cada vez que haces `push` a `main`.

1. Crea un repositorio vacío llamado `ortografia-socratica-5` en GitHub (`jokintxu-bit`).
2. Enlaza tu carpeta local y sube el código:
   ```powershell
   git branch -M main
   git remote add origin https://github.com/jokintxu-bit/ortografia-socratica-5.git
   git push -u origin main
   ```
3. En GitHub, entra en **Settings → Pages** y en **Source** selecciona **GitHub Actions**.
4. En ~1 minuto quedará publicada en `https://jokintxu-bit.github.io/ortografia-socratica-5/`.
