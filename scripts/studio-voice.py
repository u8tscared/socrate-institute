"""Génère les voix d'une leçon narrée de la Socrate Academy.

Entrée  : src/academy/studio/<id>.script.json (texte EN/FR, phrase par phrase)
Sorties : public/studio/<id>/*.mp3 (une piste par séquence et par langue, plus le podcast)
          src/academy/studio/<id>.audio.json (durées et début de chaque phrase, pour caler
          sous-titres et animations)

Moteur : Kokoro-82M (open source, Apache 2.0), hors ligne.
  pip install kokoro-onnx soundfile
  modèles : https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Usage : python3 scripts/studio-voice.py peak-end --models /chemin/vers/modeles
"""
import argparse, json, os, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ap = argparse.ArgumentParser()
ap.add_argument("id"); ap.add_argument("--models", default="/tmp/tts")
a = ap.parse_args()
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = json.load(open(f"{root}/src/academy/studio/{a.id}.script.json"))
out = f"{root}/public/studio/{a.id}"; os.makedirs(out, exist_ok=True)
k = Kokoro(f"{a.models}/kokoro-v1.0.onnx", f"{a.models}/voices-v1.0.bin")
SR = 24000
LANG = {"en": "en-us", "fr": "fr-fr"}

def say(text, voice, lang, speed):
    s, sr = k.create(text, voice=voice, speed=speed, lang=lang)
    assert sr == SR
    nz = np.where(np.abs(s) > 0.004)[0]  # retire les silences du moteur, on pose les nôtres
    return s[max(0, nz[0] - 600): nz[-1] + 1200] if len(nz) else s

def pad(sec): return np.zeros(int(sec * SR), dtype=np.float32)

def track(parts, name, lead=0.35, gap=0.42, tail=0.7):
    """parts: liste de (texte, voix, langue, vitesse, pause_avant_supp)."""
    buf, cues, t = [pad(lead)], [], lead
    for i, (text, voice, lang, speed, extra) in enumerate(parts):
        if i: g = pad(gap + extra); buf.append(g); t += len(g) / SR
        cues.append(round(t, 3)); s = say(text, voice, lang, speed); buf.append(s); t += len(s) / SR
    buf.append(pad(tail)); t += tail
    wav = np.concatenate(buf)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: sf.write(f.name, wav, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f.name, "-af", "loudnorm=I=-18:TP=-1.5:LRA=7",
                    "-ar", "44100", "-ac", "1", "-b:a", "80k", f"{out}/{name}.mp3"], check=True)
    os.unlink(f.name)
    print(f"{name}: {t:.1f}s")
    return {"file": f"studio/{a.id}/{name}.mp3", "dur": round(t, 3), "cues": cues}

res = {"segments": {}, "quiz": {}}
V = spec["voices"]
for seg in spec["segments"]:
    if seg["kind"] == "pauline": continue
    res["segments"][seg["id"]] = {L: track([(l[L], V[L], LANG[L], 0.94 if L == "en" else 0.98, 0) for l in seg["lines"]], f"{seg['id']}.{L}") for L in ("en", "fr")}
    if seg["kind"] == "quiz":
        for key in ("right", "wrong"):
            res["quiz"][key] = {L: track([(seg[key][L], V[L], LANG[L], 0.94 if L == "en" else 0.98, 0)], f"quiz-{key}.{L}", lead=0.2, tail=0.5) for L in ("en", "fr")}

pc = spec["podcast"]; S = pc["speakers"]
prev = None; parts = []
for l in pc["lines"]:
    parts.append((l["en"], S[l["who"]]["voice"], "en-us", 1.0, 0.08 if prev and prev != l["who"] else 0)); prev = l["who"]
res["podcast"] = track(parts, "podcast", lead=0.6, gap=0.32, tail=1.2)
json.dump(res, open(f"{root}/src/academy/studio/{a.id}.audio.json", "w"), indent=1)
