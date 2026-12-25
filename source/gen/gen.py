import sys, json, wave, hashlib, os, subprocess
from piper import PiperVoice, SynthesisConfig
sys.path.insert(0,'.')
part, nparts = int(sys.argv[1]), int(sys.argv[2])
texts = json.load(open('/home/claude/gen/texts.json'))
voice = PiperVoice.load('/home/claude/voice/de_DE-thorsten-high.onnx')
cfg = SynthesisConfig(length_scale=1.12, noise_scale=0.6, noise_w_scale=0.7)
out = '/home/claude/app/www/audio'; os.makedirs(out, exist_ok=True)
for i, t in enumerate(texts):
    if i % nparts != part: continue
    h = hashlib.md5(t.encode()).hexdigest()[:10]
    dst = f'{out}/{h}.ogg'
    if os.path.exists(dst): continue
    w = f'/tmp/a{part}.wav'
    with wave.open(w, 'wb') as wf: voice.synthesize_wav(t, wf, syn_config=cfg)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.15','-ac','1','-ar','24000','-c:a','libopus','-b:a','28k',dst], check=True)
print('done', part)
