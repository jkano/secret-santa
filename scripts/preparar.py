"""Copia el sitio a _site y escribe config.js con SUPABASE_URL y SUPABASE_KEY."""
import base64, json, os, shutil, sys

url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
key = os.environ.get("SUPABASE_KEY", "").strip()


def secreta(k):
    if k.startswith("sb_secret_"):
        return True
    try:
        cuerpo = k.split(".")[1]
        datos = base64.urlsafe_b64decode(cuerpo + "=" * (-len(cuerpo) % 4))
        return json.loads(datos).get("role") == "service_role"
    except (IndexError, ValueError):
        return False


if not url.startswith("https://") or not key:
    sys.exit("Faltan los secrets SUPABASE_URL (con https://) o SUPABASE_KEY.")
if secreta(key):
    sys.exit("SUPABASE_KEY es una clave secreta. Usa la pública: publishable o anon.")

shutil.rmtree("_site", ignore_errors=True)
os.makedirs("_site")
shutil.copy("index.html", "_site")
shutil.copytree("lib", "_site/lib")
with open("_site/config.js", "w") as f:
    f.write("window.SANTA_CONFIG = " + json.dumps({"url": url, "key": key}) + ";\n")
print("Sitio listo en _site")
