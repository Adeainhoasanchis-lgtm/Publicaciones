# Publicación automática en Instagram (gratis)

Cada día a las 10:00 (España) GitHub publica sola la siguiente foto **aprobada** de `cola.json`.
No necesitas tener el Mac encendido: corre en la nube con GitHub Actions (gratis).

## Cómo funciona el día a día

1. En `cola.json` cada foto tiene `caption` y `estado`.
2. Estados:
   - `borrador` → la IA propuso el texto, falta que tú lo apruebes.
   - `aprobado` → listo. El siguiente día se publica.
   - `publicado` → ya subido.
3. Tu única tarea: repasar el `caption`, editarlo si quieres y cambiar `"estado": "borrador"` por `"estado": "aprobado"`. Aprueba un lote (ej. 7) y se irá publicando una al día.
4. Si no hay ninguna aprobada, ese día no publica nada (no da error).

## Puesta en marcha (solo una vez)

### 1. Subir el proyecto a GitHub
- Crea un repo **público** en github.com (el contenido de las fotos se publica igual; el token NUNCA va en el repo, va en Secrets).
- Sube esta carpeta:
  ```
  git init && git add . && git commit -m "init"
  git branch -M main
  git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
  git push -u origin main
  ```

### 2. Obtener el token y el ID de Instagram (Meta)
- Entra en https://developers.facebook.com → crea una app tipo **Business**.
- Añade el producto **Instagram Graph API**.
- En el **Graph API Explorer** genera un token con permisos:
  `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`.
- Conviértelo en **token de larga duración** (60 días) y apunta tu **IG User ID**.
  (Guía: https://developers.facebook.com/docs/instagram-api/getting-started)

### 3. Guardar los secretos en GitHub
En el repo → Settings → Secrets and variables → Actions → New repository secret:
- `IG_TOKEN` = tu token de larga duración
- `IG_USER_ID` = tu IG User ID

### 4. Probar
En GitHub → pestaña **Actions** → "Publicar en Instagram" → **Run workflow**.
Si hay una foto aprobada, se publica al instante.

## Mantenimiento
- El token caduca a los ~60 días: renuévalo y actualiza el secret `IG_TOKEN`.
- Para añadir fotos nuevas: súbelas a `posts/` y añade su entrada en `cola.json`.
