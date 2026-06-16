#!/usr/bin/env python3
import json, urllib.request, time, sys, os, base64

KEY = "AIzaSyAnnqTUh8XdJ_9kK9kACjPo8SM6slUZ8hk"
MODEL = "veo-3.1-fast-generate-preview"
BASE = "https://generativelanguage.googleapis.com/v1beta"
OUT_DIR = "/Users/ainhoasanchisgomez/claude/publicaciones/videos"

NEG = ("AI generated look, fake CGI, sci-fi, futuristic UI, holograms, hovering screens, "
       "floating dashboards, glowing labels, neon, cyberpunk, robots, autonomous robots, "
       "cartoon, slideshow, static photos, shaky cam, messy warehouse, dirty, dark, "
       "low quality, blurry, unrealistic humans, deformed hands, dialogue, voice over, "
       "narration, text artifacts, motion artifacts, exaggerated effects, videogame look, "
       "text on screen, UI text labels, written words, letters, readable text, captions, "
       "menus with words, paragraphs, lists of words, SKU codes, typography on the monitor")

SCENES = [
    {
        "name": "01-control",
        "prompt": (
            "Authentic documentary footage, 8 seconds, real working logistics warehouse year 2026, "
            "looks like genuine corporate B-roll, not staged, not AI. "
            "Camera enters at a moderate confident pace (not too slow) through a regular industrial "
            "doorway, then settles into a smooth gimbal travelling shot down a long aisle between "
            "tall metal racks loaded with assorted cardboard boxes (different sizes, real labels, "
            "slightly imperfect placement). Polished concrete floor with faded yellow safety lines, "
            "minor scuff marks. Moderate warm-neutral lighting from overhead fluorescent strips, "
            "not bright, some natural shadows on shelves and floor, slightly contrasty real "
            "industrial atmosphere. Two real-looking workers (normal builds, normal faces, "
            "no plastic skin, natural hands, ordinary work clothes — navy blue polo shirt with "
            "the white text 'LogisticaPYMES' clearly embroidered across the upper back, visible "
            "when the worker turns or walks away from camera, plus a high-visibility safety vest) "
            "move calmly and slowly: one is patiently scanning a barcode on a box with a "
            "regular handheld scanner, the other walks unhurried holding a tablet, checking it. "
            "They look like real employees mid-shift, not actors. A regular Toyota electric forklift "
            "moves a pallet slowly in the deep background. Style: documentary realism, like an "
            "Amazon or DHL behind-the-scenes piece, photorealistic, faithful skin tones, restrained "
            "color grade with subtle cool tone, shallow depth of field, gimbal-smooth motion, "
            "single continuous take, vertical 9:16. "
            "Audio: soft minimal corporate background music low in the mix, real warehouse ambience "
            "(distant forklift hum, faint scanner beep, light footsteps), no dialogue, no voice over."
        )
    },
    {
        "name": "02-rutas",
        "prompt": (
            "Real corporate documentary footage, 8 seconds, smooth cinematic camera move inside a "
            "modern logistics control office. Camera dollies forward toward a large desk where a "
            "calm professional in business casual works on a regular laptop. On the screen, a "
            "realistic web-based logistics SaaS dashboard shows ONLY clean graphics with NO text "
            "whatsoever: a stylized city map with colored route lines and small moving truck icons, "
            "circular progress gauges, simple bar charts and line charts, colored status dots. "
            "Absolutely no words, no labels, no readable text anywhere on the screen — purely visual "
            "charts, maps and icons. Looks like a real software UI but text-free. Camera then "
            "transitions smoothly to an exterior shot of a clean modern logistics hub where three "
            "white delivery trucks pull out of loading bays one after another in the early morning "
            "soft light. Style: premium corporate ad, photorealistic, authentic, minimal, "
            "natural cinematic color grade, gimbal-smooth, single continuous take, vertical 9:16. "
            "Audio: soft minimal corporate background music, faint keyboard clicks and engines, "
            "no dialogue, no voice over."
        )
    },
    {
        "name": "03-stock",
        "prompt": (
            "Real corporate documentary footage, 8 seconds, smooth cinematic camera inside a "
            "perfectly organized modern warehouse. Tight gimbal shot follows a worker's hands "
            "scanning a barcode on a labeled cardboard box — green scanner light, soft beep. "
            "Camera then pulls back smoothly to reveal long aisles of immaculate shelving filled "
            "with neatly placed boxes. Camera ends on a wall-mounted regular flat screen displaying "
            "a clean inventory dashboard with ONLY graphics and NO text whatsoever: colorful bar "
            "charts, line charts, donut charts, circular progress gauges and colored status dots. "
            "Absolutely no words, no labels, no SKU codes, no readable text anywhere on the screen — "
            "purely visual charts and graphs. Realistic software UI but text-free, no holograms, "
            "no neon. A second worker walks past calmly. Style: premium corporate ad, "
            "photorealistic, authentic, white grey black corporate blue, natural lighting, "
            "shallow depth of field, single continuous take, vertical 9:16. "
            "Audio: soft minimal corporate background music, subtle scanner beep and footsteps, "
            "no dialogue, no voice over."
        )
    }
]

def http(method, url, body=None, raw=False):
    req = urllib.request.Request(url, method=method, headers={"Content-Type":"application/json"})
    data = json.dumps(body).encode() if body else None
    with urllib.request.urlopen(req, data) as r:
        return r.read() if raw else json.loads(r.read())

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

for sc in SCENES:
    out = os.path.join(OUT_DIR, f"escena-{sc['name']}.mp4")
    if os.path.exists(out) and os.path.getsize(out) > 100000:
        print(f"=> {sc['name']} ya existe, salto")
        continue
    print(f"\n=== {sc['name']} ===")
    body = {"instances":[{"prompt": sc["prompt"]}], "parameters":{"aspectRatio":"9:16","negativePrompt": NEG}}
    try:
        op = http("POST", f"{BASE}/models/{MODEL}:predictLongRunning?key={KEY}", body)
    except urllib.error.HTTPError as e:
        print("ERROR:", e.code, e.read().decode()); sys.exit(1)
    print("OP:", op["name"])
    for i in range(120):
        time.sleep(8)
        st = http("GET", f"{BASE}/{op['name']}?key={KEY}")
        done = st.get("done", False)
        print(f"  [{i*8:>4}s] done={done}")
        if done:
            if "error" in st:
                print("ERROR:", st["error"]); sys.exit(1)
            break
    resp = st.get("response", {})
    uri = find(resp, "uri") or find(resp, "videoUri")
    if not uri:
        print("Sin URI:", json.dumps(resp)[:400]); sys.exit(1)
    sep = "&" if "?" in uri else "?"
    data = http("GET", f"{uri}{sep}key={KEY}", raw=True)
    open(out, "wb").write(data)
    print(f"OK -> {out} ({len(data)} bytes)")

print("\nTODAS LAS ESCENAS LISTAS")
