"""Carga el .env de la raíz del repo (solo en local; en la nube la key la inyecta el proxy).
Lo que ya esté en el entorno manda sobre el .env, y los valores vacíos se ignoran."""
import os
from pathlib import Path


def cargar_env(ruta: Path = Path(__file__).resolve().parent.parent / ".env") -> None:
    if not ruta.exists():
        return
    for linea in ruta.read_text(encoding="utf-8").splitlines():
        linea = linea.strip().removeprefix("export ")
        if linea.startswith("#") or "=" not in linea:
            continue
        k, v = linea.split("=", 1)
        v = v.strip().strip("\"'")
        if v:
            os.environ.setdefault(k.strip(), v)
