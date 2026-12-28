#!/bin/sh
# Brings recordings into sound/: tools/sound.sh FOLDER_OF_WAV [name...]. Every file is raised to the same peak, since they arrive quiet for a classroom;
# how loud each one plays in the game is set in content/sounds.js.
set -eu
from=$1; shift; out=$(cd "$(dirname "$0")/.." && pwd)/sound; mkdir -p "$out"
[ $# -gt 0 ] || set -- $(cd "$from" && ls *.wav | sed 's/\.wav$//')
for n in "$@"; do
  peak=$(ffmpeg -hide_banner -nostdin -i "$from/$n.wav" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')
  ffmpeg -v error -nostdin -y -i "$from/$n.wav" -af "volume=$(awk "BEGIN{print -2-($peak)}")dB" -ac 1 -b:a 128k "$out/$n.mp3"
done
