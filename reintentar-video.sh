#!/bin/bash
cd /Users/ainhoasanchisgomez/claude/publicaciones
MAX=24   # 24 intentos x 15 min = 6 h esperando cuota
n=0
while true; do
  n=$((n+1))
  LOG=$(python3 gen-veo-multi.py 2>&1)
  CODE=$?
  echo "$LOG"
  if [ $CODE -eq 0 ]; then
    bash montar-multi.sh
    cp videos/almacen-largo.mp4 ~/Desktop/"video correcto-sin-letras.mp4"
    echo "RESULTADO=OK"
    exit 0
  fi
  if ! echo "$LOG" | grep -q "429"; then
    echo "RESULTADO=ERROR_REAL"
    exit 1
  fi
  if [ $n -ge $MAX ]; then
    echo "RESULTADO=SIN_CUOTA_6H"
    exit 2
  fi
  echo "Sin cuota (intento $n/$MAX), reintento en 15 min..."
  sleep 900
done
