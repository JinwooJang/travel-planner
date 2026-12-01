"""Build index.html: src/template.html + src/data/gdata.json + src/data/regions/*/{meta,pois}.json -> ../index.html (one self-contained file)."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
tpl = (ROOT / "src/template.html").read_text(encoding="utf-8")
data = json.loads((ROOT / "src/data/gdata.json").read_text(encoding="utf-8"))   # Oman built-in courses + road network
packs = []
for d in sorted((ROOT / "src/data/regions").iterdir()):
    if not (d / "meta.json").is_file(): continue
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
    assert meta["id"] == d.name, f"{d}: meta id must match the folder name"
    pois = json.loads((d / "pois.json").read_text(encoding="utf-8")) if (d / "pois.json").is_file() else []
    packs.append({**meta, "pois": pois})
packs.sort(key=lambda p: p.get("order", 99))
ids = [p["id"] for pk in packs for p in pk["pois"]]
assert len(ids) == len(set(ids)), "attraction ids must be unique across packs"
assert sum(1 for p in packs if p.get("courses")) == 1, "exactly one pack carries the built-in courses"
data["packs"] = packs
txt = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
out = tpl.replace("__DATA__", txt)
assert "AIza" not in txt, "data must never contain an API key"
(ROOT / "index.html").write_text(out, encoding="utf-8")
print("index.html", len(out.encode("utf-8")), "bytes ·", ", ".join(f"{p['id']} {len(p['pois'])}" for p in packs))
