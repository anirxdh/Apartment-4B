#!/usr/bin/env bash
# Build the three "final outro" video cuts under final-videos/, plus the
# canonical no-subs MP4 used by EndingVideo at runtime.
#
#   final-videos/1.mp4 — hard cuts + subs
#   final-videos/2.mp4 — cross-fades + subs
#   final-videos/3.mp4 — cross-fades + Ken-Burns + grain + subs (canonical)
#   src/final-outro/outro.mp4 — same as v3 visuals, NO burned subs
#                               (HTML overlay subs are layered on top
#                               at runtime to match .cold-open-subtitle).
#
# Audio:
#   panels 1/2/3/5 — narrator, sped to 1.25x via atempo
#   panel 4         — scream SFX (1.0x)
#   panel 6         — Margaret/ghost line (1.0x)
#
# Subtitles are emitted as a single ASS file (final-videos/outro.ass)
# styled to match the in-game .cold-open-subtitle CSS — bone white
# italic Menlo with a soft black halo, bottom-centered, ~32px on a
# 1080p frame.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/src/final-outro"
OUT="$ROOT/final-videos"
TMP="$OUT/.tmp"
mkdir -p "$OUT" "$TMP"

# Per-panel atempo (1.0 = unchanged, 1.25 = 25% faster).
TEMPOS=( 1.25 1.25 1.25 1.0 1.25 1.0 )

# Tail silence (s) padding the end of each segment before the next cut.
PADS=( 0.4 0.4 0.4 0.4 0.4 1.5 )

W=1920; H=1080
XFADE_DUR=0.45

# Probe raw mp3 durations and apply tempo to compute per-panel
# AUDIO durations as they appear in the rendered video.
RAW=()
ADUR=()
for i in 1 2 3 4 5 6; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC/${i}.mp3")
  RAW+=("$d")
  t=${TEMPOS[$((i-1))]}
  ADUR+=( "$(awk -v d="$d" -v t="$t" 'BEGIN{printf "%.3f", d/t}')" )
done

# Per-panel TOTAL segment duration (audio + tail silence pad).
TOTAL=()
for i in 0 1 2 3 4 5; do
  TOTAL+=( "$(awk -v d="${ADUR[$i]}" -v p="${PADS[$i]}" 'BEGIN{printf "%.3f", d+p}')" )
done

echo "Raw audio durs:    ${RAW[*]}"
echo "Tempo'd durs:      ${ADUR[*]}"
echo "Segment totals:    ${TOTAL[*]}"

# Cumulative panel start in OUTPUT timeline (after xfades). Matches the
# offsets used for chained xfade later.
START=( 0 0 0 0 0 0 )
sum=0
for i in 0 1 2 3 4 5; do
  if [ "$i" -eq 0 ]; then
    START[$i]=0
  else
    sum=$(awk -v s="$sum" -v t="${TOTAL[$((i-1))]}" 'BEGIN{printf "%.3f", s+t}')
    START[$i]=$(awk -v s="$sum" -v x="$XFADE_DUR" -v i="$i" 'BEGIN{printf "%.3f", s-i*x}')
  fi
done
echo "Panel starts:      ${START[*]}"

# ----- Generate subtitle files -----
# Captions per panel — panel 4 (scream) gets none.
CAPS=(
  "Joe was puzzled to find himself back on his couch. He noticed the clock was two AM again,"
  "the same time he had heard the scream last time."
  "For a moment, he thought it had all been a nightmare — then the sound came again."
  ""
  "He started panicking again. Looks like he was not alone."
  "JOE. You are never leaving this place. Never!"
)

fmt_ass () {  # seconds → H:MM:SS.cc
  awk -v s="$1" 'BEGIN{
    h=int(s/3600); s-=h*3600;
    m=int(s/60);   s-=m*60;
    cs=int((s-int(s))*100+0.5);
    printf "%d:%02d:%02d.%02d", h, m, int(s), cs;
  }'
}
fmt_srt () {  # seconds → HH:MM:SS,mmm
  awk -v s="$1" 'BEGIN{
    h=int(s/3600); s-=h*3600;
    m=int(s/60);   s-=m*60;
    ms=int((s-int(s))*1000+0.5);
    printf "%02d:%02d:%02d,%03d", h, m, int(s), ms;
  }'
}

ASS="$OUT/outro.ass"
SRT="$OUT/outro.srt"
{
  echo "[Script Info]"
  echo "ScriptType: v4.00+"
  echo "PlayResX: ${W}"
  echo "PlayResY: ${H}"
  echo "WrapStyle: 0"
  echo "ScaledBorderAndShadow: yes"
  echo
  echo "[V4+ Styles]"
  echo "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding"
  # Bone #D8D2C2 → BGR &H00C2D2D8&. Outline = soft semi-transparent black halo.
  echo "Style: Default,Menlo,32,&H00C2D2D8,&H00C2D2D8,&HAA000000,&H00000000,0,1,0,0,100,100,0,0,1,1.5,2,2,260,260,80,1"
  echo
  echo "[Events]"
  echo "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
} > "$ASS"
: > "$SRT"

srt_idx=1
for i in 0 1 2 3 4 5; do
  cap="${CAPS[$i]}"
  [ -z "$cap" ] && continue
  start=$(awk -v s="${START[$i]}" 'BEGIN{printf "%.3f", s+0.30}')
  end=$(awk -v s="${START[$i]}" -v d="${ADUR[$i]}" 'BEGIN{printf "%.3f", s+d-0.05}')
  ass_s=$(fmt_ass "$start")
  ass_e=$(fmt_ass "$end")
  srt_s=$(fmt_srt "$start")
  srt_e=$(fmt_srt "$end")
  echo "Dialogue: 0,${ass_s},${ass_e},Default,,0,0,0,,${cap}" >> "$ASS"
  {
    echo "$srt_idx"
    echo "${srt_s} --> ${srt_e}"
    echo "$cap"
    echo
  } >> "$SRT"
  srt_idx=$((srt_idx+1))
done

echo "Subtitle files: $ASS / $SRT"

# ----- Per-panel base segments -----
# We feed each panel's image looped for TOTAL seconds, paired with its
# audio (tempo-scaled), with optional Ken-Burns crop animation + grain.
build_segments () {
  local mode="$1"   # plain | zoom
  for idx in 0 1 2 3 4 5; do
    local i=$((idx+1))
    local total=${TOTAL[$idx]}
    local tempo=${TEMPOS[$idx]}

    local vf
    case "$mode" in
      plain)
        vf="scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,format=yuv420p,setsar=1"
        ;;
      zoom)
        local nframes
        nframes=$(awk -v t="$total" 'BEGIN{printf "%d", t*25}')
        vf="scale=${W}*1.10:${H}*1.10:force_original_aspect_ratio=increase,zoompan=z='min(1.0+0.06*on/${nframes},1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=25,noise=alls=6:allf=t+u,format=yuv420p,setsar=1"
        ;;
    esac

    # Audio chain: optional atempo + pad to TOTAL with silence.
    local af
    if awk -v t="$tempo" 'BEGIN{exit !(t>1.001 || t<0.999)}'; then
      af="atempo=${tempo},apad=whole_dur=${total}"
    else
      af="apad=whole_dur=${total}"
    fi

    ffmpeg -y -hide_banner -loglevel error \
      -loop 1 -t "$total" -i "$SRC/${i}.png" \
      -i "$SRC/${i}.mp3" \
      -vf "$vf" \
      -af "$af" \
      -c:v libx264 -preset medium -crf 20 -tune stillimage -r 25 \
      -c:a aac -b:a 192k -ac 2 -ar 44100 \
      -shortest \
      "$TMP/${mode}-${i}.mp4"
    printf '  segment %s/%s built (%.2fs)\n' "$mode" "$i" "$total"
  done
}

write_concat () {
  local mode="$1"; local out="$2"
  : > "$out"
  for i in 1 2 3 4 5 6; do
    echo "file '$TMP/${mode}-${i}.mp4'" >> "$out"
  done
}

burn_subs () {
  local in="$1"; local out="$2"
  ffmpeg -y -hide_banner -loglevel error \
    -i "$in" \
    -vf "ass='$ASS'" \
    -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
    -c:a copy \
    "$out"
}

build_xfade_chain () {  # mode → emits filter graph string on stdout
  local mode="$1"
  local fc=""
  local prev_v="0:v"
  local prev_a="0:a"
  local sum=0
  for idx in 1 2 3 4 5; do
    local pd=${TOTAL[$((idx-1))]}
    sum=$(awk -v s="$sum" -v p="$pd" 'BEGIN{printf "%.3f", s+p}')
    local off
    off=$(awk -v s="$sum" -v x="$XFADE_DUR" -v i="$idx" 'BEGIN{printf "%.3f", s-i*x}')
    fc+="[${prev_v}][${idx}:v]xfade=transition=fade:duration=${XFADE_DUR}:offset=${off}[v${idx}];"
    fc+="[${prev_a}][${idx}:a]acrossfade=d=${XFADE_DUR}[a${idx}];"
    prev_v="v${idx}"
    prev_a="a${idx}"
  done
  printf '%s|%s|%s' "${fc%;}" "$prev_v" "$prev_a"
}

# ---------- v1 — hard cuts ----------
echo
echo "[1/3] Hard-cuts version"
build_segments plain
write_concat plain "$TMP/list-plain.txt"
ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i "$TMP/list-plain.txt" \
  -c copy "$TMP/v1-no-subs.mp4"
burn_subs "$TMP/v1-no-subs.mp4" "$OUT/1.mp4"
echo "  -> $OUT/1.mp4"

# ---------- v2 — cross-fades ----------
echo
echo "[2/3] Cross-fade version"
inputs=()
for i in 1 2 3 4 5 6; do inputs+=( -i "$TMP/plain-${i}.mp4" ); done
parts=$(build_xfade_chain plain)
fc=${parts%%|*}; rest=${parts#*|}; outv=${rest%%|*}; outa=${rest##*|}
ffmpeg -y -hide_banner -loglevel error \
  "${inputs[@]}" \
  -filter_complex "$fc" \
  -map "[${outv}]" -map "[${outa}]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 25 \
  -c:a aac -b:a 192k \
  "$TMP/v2-no-subs.mp4"
burn_subs "$TMP/v2-no-subs.mp4" "$OUT/2.mp4"
echo "  -> $OUT/2.mp4"

# ---------- v3 — polished (Ken Burns + grain + xfade) ----------
echo
echo "[3/3] Polished version"
build_segments zoom
zinputs=()
for i in 1 2 3 4 5 6; do zinputs+=( -i "$TMP/zoom-${i}.mp4" ); done
parts=$(build_xfade_chain zoom)
fc=${parts%%|*}; rest=${parts#*|}; outv=${rest%%|*}; outa=${rest##*|}
ffmpeg -y -hide_banner -loglevel error \
  "${zinputs[@]}" \
  -filter_complex "$fc" \
  -map "[${outv}]" -map "[${outa}]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 25 \
  -c:a aac -b:a 192k \
  "$TMP/v3-no-subs.mp4"
burn_subs "$TMP/v3-no-subs.mp4" "$OUT/3.mp4"
echo "  -> $OUT/3.mp4"

# Canonical in-game outro: v3 visuals WITHOUT burned subs. EndingVideo
# overlays HTML subs synced to video.currentTime using the cues below.
cp "$TMP/v3-no-subs.mp4" "$ROOT/src/final-outro/outro.mp4"
echo "  -> $ROOT/src/final-outro/outro.mp4 (no-subs, HTML overlay used in-game)"

# Emit the in-game cue list so EndingVideo.tsx can be kept in sync by
# copy-paste. Format: start_seconds end_seconds   text
echo
echo "Cues for EndingVideo.tsx (paste into CUES array):"
for i in 0 1 2 3 4 5; do
  cap="${CAPS[$i]}"
  [ -z "$cap" ] && continue
  start=$(awk -v s="${START[$i]}" 'BEGIN{printf "%.3f", s+0.30}')
  end=$(awk -v s="${START[$i]}" -v d="${ADUR[$i]}" 'BEGIN{printf "%.3f", s+d-0.05}')
  printf '  { start: %s, end: %s, text: "%s" },\n' "$start" "$end" "$cap"
done

rm -rf "$TMP"
echo
echo "Done. Three cuts under $OUT/"
