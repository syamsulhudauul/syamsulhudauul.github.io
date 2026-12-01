#!/bin/bash
# encode-wann.sh — highest cwebp quality that keeps each sprite within the
# 16 KB cap (16384 B), reporting the PSNR of the chosen encode.
cd /Users/syamsulhudauul/.orca/bots/googleai-master/assets/visuals/enterprise/site || exit 1
: > /tmp/wann-encode.txt
for f in wann-idle wann-blink wann-greet-1 wann-greet-2 wann-point wann-hold wann-inspect; do
  ok=0
  for q in 80 74 68 64 60 56 52; do
    cwebp -print_psnr -q "$q" -alpha_q 70 -m 6 -sharp_yuv -af "$f.png" -o "$f.webp" > /tmp/psnr.txt 2>&1
    s=$(stat -f%z "$f.webp")
    if [ "$s" -le 16384 ]; then
      p=$(grep -i 'psnr' /tmp/psnr.txt | head -1 | sed 's/^[[:space:]]*//')
      echo "$f q=$q ${s}B $p" | tee -a /tmp/wann-encode.txt
      ok=1
      break
    fi
  done
  if [ "$ok" = "0" ]; then
    echo "$f OVER at q52 ${s}B" | tee -a /tmp/wann-encode.txt
  fi
done
