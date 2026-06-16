#!/usr/bin/env python3
import json, urllib.request, base64, struct, sys, os

KEY = "AIzaSyAnnqTUh8XdJ_9kK9kACjPo8SM6slUZ8hk"
MODEL = "gemini-2.5-flash-preview-tts"
BASE = "https://generativelanguage.googleapis.com/v1beta"
OUT_WAV = "/tmp/voz.wav"

# Voz: Aoede (femenina, natural, cálida) en español
VOICE = "Aoede"
TEXT = (
    "Menos caos. "
    "Más control. "
    "Automatización en tiempo real. "
    "Tu logística, funcionando sola. "
    "Logística PYMES. Digitaliza tu operación."
)

body = {
    "contents": [{"parts":[{"text": TEXT}]}],
    "generationConfig": {
        "responseModalities": ["AUDIO"],
        "speechConfig": {
            "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}
        }
    }
}

req = urllib.request.Request(
    f"{BASE}/models/{MODEL}:generateContent?key={KEY}",
    method="POST",
    headers={"Content-Type":"application/json"},
    data=json.dumps(body).encode()
)
try:
    resp = json.loads(urllib.request.urlopen(req).read())
except urllib.error.HTTPError as e:
    print("ERROR:", e.code, e.read().decode()); sys.exit(1)

# extract base64 audio
parts = resp["candidates"][0]["content"]["parts"]
pcm = None
for p in parts:
    if "inlineData" in p:
        pcm = base64.b64decode(p["inlineData"]["data"])
        mime = p["inlineData"]["mimeType"]
        break

print("MIME:", mime, "bytes:", len(pcm))
# mime: audio/L16;codec=pcm;rate=24000
rate = 24000
for tok in mime.split(";"):
    if tok.strip().startswith("rate="):
        rate = int(tok.strip().split("=")[1])

# wrap PCM in WAV header (mono, 16-bit, rate)
n = len(pcm)
hdr = b"RIFF" + struct.pack("<I", 36+n) + b"WAVE" + b"fmt " + struct.pack("<IHHIIHH", 16, 1, 1, rate, rate*2, 2, 16) + b"data" + struct.pack("<I", n)
open(OUT_WAV, "wb").write(hdr + pcm)
print("OK ->", OUT_WAV)
