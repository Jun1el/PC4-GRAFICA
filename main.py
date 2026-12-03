# Servidor opcional en Flask, con la misma estructura de despliegue que los demos del curso
# (WebXR-demo2 / WebXR-demo3): gunicorn + Procfile, para Railway, Render o Heroku.
# La página también funciona sin Python (GitHub Pages o "python -m http.server").
import os
from flask import Flask, abort, send_from_directory

BASE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder=None)


@app.route("/")
def inicio():
    return send_from_directory(BASE, "index.html")


@app.route("/<path:ruta>")
def archivos(ruta):
    # no se sirven archivos ocultos (.git, .env, ...)
    if any(parte.startswith(".") for parte in ruta.split("/")):
        abort(404)
    return send_from_directory(BASE, ruta)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5050)))
