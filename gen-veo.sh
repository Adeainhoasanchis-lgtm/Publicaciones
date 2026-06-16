#!/bin/bash
set -e
KEY="AIzaSyAnnqTUh8XdJ_9kK9kACjPo8SM6slUZ8hk"
MODEL="veo-3.1-generate-preview"
BASE="https://generativelanguage.googleapis.com/v1beta"

PROMPT='Cinematic FPV drone shot, ultra-realistic photorealistic 8K. Camera flies smoothly through a futuristic logistics warehouse: enters through a wide automated gate, glides down a long aisle between tall perfectly organized smart shelves with glowing digital labels, swoops past an autonomous mobile robot carrying boxes, banks left into a tech control room where operators in clean uniforms use sleek tablets in front of giant wall dashboards showing live KPIs and route maps with cyan and green data, then accelerates back out into the warehouse and ends locked on a massive holographic dashboard glowing green with synced operations. Style: cinematic premium SaaS aesthetic Apple Tesla Stripe, electric blue cyan white black palette, volumetric lighting, soft glossy reflections, shallow depth of field, smooth gimbal motion, high contrast cool color grade, futuristic but believable enterprise environment. Motion: fluid FPV travelling, banked turns through aisles, dynamic speed, no shake, single continuous take. Vertical 9:16.'

echo "=> Launching Veo 3.1..."
RESP=$(curl -s -X POST "$BASE/models/$MODEL:predictLongRunning?key=$KEY" \
  -H 'Content-Type: application/json' \
  -d "$(python3 -c "
import json,sys
print(json.dumps({
  'instances':[{'prompt':'''$PROMPT'''}],
  'parameters':{'aspectRatio':'9:16','negativePrompt':'slideshow, static photos, cartoon, low quality, shaky cam, messy warehouse, outdated tech, empty rooms, unrealistic humans, blurry UI, dark unreadable footage, motion artifacts'}
}))
")")
echo "$RESP" | tee /tmp/veo-launch.json
OP=$(echo "$RESP" | python3 -c "import json,sys;print(json.load(sys.stdin).get('name',''))")
echo "OP=$OP"
echo "$OP" > /tmp/veo-op.txt
