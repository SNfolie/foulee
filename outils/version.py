"""À lancer après chaque modification : python3 outils/version.py

Met à jour dans sw.js la liste des fichiers gardés hors connexion et le numéro de version.
Sans ça, les téléphones déjà installés gardent l'ancienne appli.
"""
import hashlib, json, pathlib, re

racine = pathlib.Path(__file__).resolve().parent.parent
hors = {"sw.js", "README.md", "LICENCE.txt"}
fichiers = sorted(
    f.relative_to(racine).as_posix()
    for f in racine.rglob("*")
    if f.is_file() and f.name not in hors and not f.name.startswith(".")
    and not {".git", ".github", "outils"} & set(f.relative_to(racine).parts)
)
version = hashlib.sha256(b"".join((racine / f).read_bytes() for f in fichiers)).hexdigest()[:10]
sw = racine / "sw.js"
code = sw.read_text(encoding="utf-8")
code, a = re.subn(r"const V='foulee-\w+';", f"const V='foulee-{version}';", code)
code, b = re.subn(r"const FICHIERS=\[.*?\];", lambda _: "const FICHIERS=" + json.dumps(["./"] + fichiers, ensure_ascii=False) + ";", code)
assert a == b == 1, "sw.js n'a pas la forme attendue"
sw.write_text(code, encoding="utf-8")
print(f"version {version}, {len(fichiers)} fichiers")
