#!/usr/bin/env python3
import json, urllib.request, time, sys, os, base64

KEY = "AIzaSyAnnqTUh8XdJ_9kK9kACjPo8SM6slUZ8hk"
MODEL = "veo-3.1-fast-generate-preview"
BASE = "https://generativelanguage.googleapis.com/v1beta"
OUT = "/Users/ainhoasanchisgomez/claude/publicaciones/videos/almacen-veo3.mp4"

PROMPT = (
    "Real corporate ad footage, 8 seconds, smooth cinematic FPV drone shot inside a modern, "
    "clean, well-organized warehouse from year 2026. Looks like authentic real-world footage, "
    "not AI generated, not futuristic. Camera glides slowly down a wide aisle between tall "
    "industrial metal racks neatly stacked with labeled cardboard boxes and pallets. "
    "Polished concrete floor with yellow safety lines. Bright modern industrial lighting from "
    "ceiling LEDs and natural light from skylights. A worker in a navy polo and safety vest "
    "is scanning a package with a normal handheld barcode scanner — small green light, beep. "
    "A second worker holds a regular tablet, calmly checking inventory. A clean electric "
    "forklift moves a pallet in the background. The camera banks gently around a corner, "
    "passes a simple wall-mounted screen showing a discreet logistics dashboard (just charts "
    "and numbers, no neon, no holograms), and ends on a wide shot of the warehouse operating "
    "smoothly. Style: premium corporate commercial, minimal, clean, white grey black with subtle "
    "corporate blue, natural color grade, shallow depth of field, gimbal-smooth motion, "
    "single continuous take, vertical 9:16, photorealistic, authentic, no special effects. "
    "Audio: soft minimal corporate electronic background music, subtle real warehouse ambience "
    "(distant forklift hum, faint scanner beep), no dialogue, no voice over."
)
NEG = ("AI generated look, fake CGI, sci-fi, futuristic UI, holograms, hovering screens, "
       "floating dashboards, glowing labels, neon, cyberpunk, robots, autonomous robots, "
       "cartoon, slideshow, static photos, shaky cam, messy warehouse, dirty, dark, "
       "low quality, blurry, unrealistic humans, deformed hands, dialogue, voice over, "
       "narration, text artifacts, motion artifacts, exaggerated effects")

def http(method, url, body=None, raw=False):
    req = urllib.request.Request(url, method=method, headers={"Content-Type":"application/json"})
    data = json.dumps(body).encode() if body else None
    with urllib.request.urlopen(req, data) as r:
        return r.read() if raw else json.loads(r.read())

# 1) launch
print("=> Lanzando Veo 3.1...")
body = {
    "instances":[{"prompt": PROMPT}],
    "parameters":{"aspectRatio":"9:16","negativePrompt": NEG}
}
try:
    op = http("POST", f"{BASE}/models/{MODEL}:predictLongRunning?key={KEY}", body)
except urllib.error.HTTPError as e:
    print("ERROR:", e.code, e.read().decode()); sys.exit(1)

op_name = op["name"]
print("OP:", op_name)

# 2) poll
print("=> Polling...")
for i in range(120):  # up to ~20min
    time.sleep(10)
    st = http("GET", f"{BASE}/{op_name}?key={KEY}")
    done = st.get("done", False)
    print(f"  [{i*10:>4}s] done={done}")
    if done:
        if "error" in st:
            print("ERROR:", st["error"]); sys.exit(1)
        break
else:
    print("TIMEOUT"); sys.exit(1)

# 3) extract video
resp = st.get("response", {})
print("=> Respuesta:", json.dumps(resp, indent=2)[:600])

# find video uri or bytes
def find(obj, key):
    if isinstance(obj, dict):
        for k,v in obj.items():
            if k == key: return v
            r = find(v, key)
            if r is not None: return r
    elif isinstance(obj, list):
        for v in obj:
            r = find(v, key)
            if r is not None: return r
    return None

uri = find(resp, "uri") or find(resp, "videoUri") or find(resp, "fileUri")
b64 = find(resp, "bytesBase64Encoded") or find(resp, "videoBytes")

os.makedirs(os.path.dirname(OUT), exist_ok=True)
if uri:
    print("=> Descargando:", uri)
    sep = "&" if "?" in uri else "?"
    data = http("GET", f"{uri}{sep}key={KEY}", raw=True)
    open(OUT,"wb").write(data)
elif b64:
    open(OUT,"wb").write(base64.b64decode(b64))
else:
    print("No se encontró vídeo en la respuesta."); sys.exit(1)

print("OK ->", OUT, os.path.getsize(OUT), "bytes")
