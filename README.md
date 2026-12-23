# Santa robado

Juego de intercambio de regalos para una pantalla grande, con el teléfono como control.
Es una página estática: el código de la partida conecta los aparatos por Supabase Realtime, sin tablas.

## 1. Supabase

1. Copia la URL y la clave pública (`publishable` o `anon`) de tu proyecto. **Nunca uses `secret` ni `service_role`.**
2. Si el proyecto tiene tablas, confirma que todas tengan RLS activado y políticas correctas.
3. En Realtime → Settings, confirma que "Enable Realtime service" y "Allow public access" estén activos.

## 2. GitHub Pages

1. Crea un repositorio y sube todo el contenido de esta carpeta, incluida la carpeta oculta `.github`.
2. En Settings → Secrets and variables → Actions, crea dos secrets: `SUPABASE_URL` y `SUPABASE_KEY`.
3. En Settings → Pages → Source, elige **GitHub Actions**.
4. En la pestaña Actions, abre "Publicar en GitHub Pages" y toca "Run workflow".

Los secrets mantienen la clave fuera del repositorio, pero no la ocultan: el sitio publicado la incluye en `config.js`,
porque el navegador la necesita. Por eso debe ser la pública.

## 3. Jugar

1. En el computador, toca **Crear partida**.
2. En el teléfono, escanea el QR o escribe el código.

La pantalla grande solo muestra el juego; se controla desde el teléfono. Si no hay teléfono, aparece el QR
y la opción de controlar desde ahí. La tecla F activa la pantalla completa.

Cualquiera que tenga el código puede controlar la partida. Los nombres y regalos viajan por Supabase y se guardan
en el navegador de cada aparato.

## Probar en tu computador

```
python3 -m http.server 8000
```

Abre `http://localhost:8000`.

## Sonido

`lib/sonido.js` genera los efectos y cuatro villancicos tradicionales, sin archivos de audio. Suena solo en la pantalla
grande y se activa o desactiva desde el teléfono. El navegador exige un clic o una tecla en esa pantalla antes de sonar.

## Versión

La constante `APP` de `index.html` se ve en la esquina inferior derecha. Súbela en cada publicación: si un aparato
tiene una versión anterior, se recarga solo.

## Librerías incluidas

- `lib/supabase.js`: @supabase/supabase-js 2.121.0 (MIT)
- `lib/qrcode.js`: qrcode-generator 2.0.4 (MIT)
