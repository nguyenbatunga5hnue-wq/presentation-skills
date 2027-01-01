"""Packs the voices of the monsters into content/voices.js, one file for the game (an artifact holds 512 files at most).
  python3 tools/voices.py FOLDER     FOLDER has <id>-cry and <id>-blow as .wav, .mp3, .m4a or .ogg; ids: m02..m22, sau..final, guard-rung..guard-vuc
<id>-say1, -say2... are spoken lines; what they say and when is in content/lines.js.
A voice already in content/voices.js stays unless FOLDER brings a new one. Silence at both ends goes, loudness is made even. Needs ffmpeg."""
import base64, json, os, re, struct, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = os.path.join(root, 'content', 'voices.js')
V = json.loads(open(out).read().split('=', 1)[1].rstrip().rstrip(';')) if os.path.exists(out) else {}
trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
run = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', *a], check=True, capture_output=True).stdout
# a spoken line: the quiet before and after the words goes, the voice gets lower and fuller, to fit a boss
TONE = 'rubberband=pitch=0.84:tempo=1.06:formant=shifted,highpass=f=70,bass=g=5:f=140,acompressor=threshold=0.1:ratio=4:attack=5:release=90:makeup=2,aecho=0.9:0.5:45|80:0.16|0.09'
def level(x, n=1600): return [(sum(a * a for a in x[i:i + n]) / n) ** .5 for i in range(0, max(1, len(x) - n + 1), n)]
# length, the start of the last stressed words (the blow lands there) and how loud each 0.05 s is, 0 to 9, for the mouth
def beat(x): e = level(x); top = max(e); hi = [v > .7 * top for v in e]; i = len(hi) - 1 - hi[::-1].index(True); i -= next((n for n in range(i + 1) if not hi[i - n]), i + 1) - 1; return [round(len(x) / 32000, 2), round(i * .05, 2), ''.join(str(min(9, int(v / top * 10))) for v in e)]
def spoken(path):
    pcm = lambda b: struct.unpack(f'<{len(b) // 2}h', b); x = pcm(run('-i', path, '-ac', '1', '-ar', '32000', '-f', 's16le', '-')); e = level(x); on = [i for i, v in enumerate(e) if v > max(e) * .12]; a, z = max(0, on[0] * 1600 - 800), min(len(x), (on[-1] + 1) * 1600 + 3200)
    return run('-ss', f'{a / 32000:.3f}', '-t', f'{(z - a) / 32000:.3f}', '-i', path, '-af', TONE, '-ac', '1', '-ar', '32000', '-f', 's16le', '-')
for d, _, fs in os.walk(sys.argv[1]):
    for f in sorted(fs):
        m = re.fullmatch(r'([a-z0-9-]+)-(cry|blow|say\d)\.(wav|mp3|m4a|ogg)', f.lower())
        if not m: print('not used:', f); continue
        raw = spoken(os.path.join(d, f)) if 'say' in m[2] else run('-i', os.path.join(d, f), '-af', trim, '-t', '3', '-ac', '1', '-ar', '32000', '-f', 's16le', '-'); x = struct.unpack(f'<{len(raw) // 2}h', raw)
        if len(x) < 1600: print('empty:', f); continue
        # even loudness: the loudest tenth of a second is set to -11 dB, peaks stay under -1 dB
        n = 3200; rms = [(sum(a * a for a in x[i:i + n]) / n) ** .5 for i in range(0, max(1, len(x) - n), 800)]; top = max(rms); gain = min(.28 * 32768 / top, .89 * 32768 / max(map(abs, x))); peak = rms.index(top) * 800 / 32000 + .03
        mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', '32000', '-ac', '1', '-i', '-', '-af', f'volume={gain:.3f},afade=t=out:st={max(0, len(x) / 32000 - .08):.2f}:d=0.08', '-b:a', '56k', '-f', 'mp3', '-'], input=raw, check=True, capture_output=True).stdout
        V.setdefault(m[1], {})[m[2]] = [base64.b64encode(mp3).decode(), round(peak, 2)] + (beat(x) if 'say' in m[2] else [])
open(out, 'w').write('window.VOICES = ' + json.dumps(V, separators=(',', ':')) + ';\n')
print(len(V), 'with a voice,', os.path.getsize(out) // 1024, 'KB')
