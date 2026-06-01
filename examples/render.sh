#!/usr/bin/env bash
# Demo: render every examples/*.json onto a black clip. Needs ffmpeg + `npm run build`.
set -euo pipefail

cd "$(dirname "$0")/.."

mkdir -p out

if [ ! -f out/black.mp4 ]; then
  ffmpeg -y \
    -f lavfi -i "color=c=#0a0a0e:s=1920x1080:d=8" \
    -f lavfi -i "anullsrc=channel_layout=stereo:sample_rate=44100" \
    -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac \
    out/black.mp4
fi

for ex in examples/title-card.json examples/scrolling-lower-third.json examples/lyric-track.json examples/on-beat-pulse.json; do
  name=$(basename "$ex" .json)
  echo "==> rendering $name"
  node dist/cli.js render --spec "$ex" --in out/black.mp4 --out "out/$name.mp4"
done

echo "Done. See out/*.mp4"
