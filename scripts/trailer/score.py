"""Original stereo score. One film frame is exactly 800 audio samples."""
import json
import subprocess
from pathlib import Path
import numpy as np

out = Path('artifacts/trailer/work')
out.mkdir(parents=True, exist_ok=True)
sr = 48000
rng = np.random.default_rng(731)
mix = np.zeros((91*sr, 2))
hits = np.zeros(len(mix))
tau = 2*np.pi


def put(at, signal, pan=0):
    i = round(at*sr)
    mix[i:i+len(signal)] += signal[:, None]*np.sqrt([1-pan, 1+pan])


def voice(at, key, length, gain, kind='bell', pan=0):
    t = np.arange(round(sr*length))/sr
    f = 440*2**((key-69)/12)
    p = tau*f*t
    if kind == 'bow':
        p += .001*f*np.sin(32*t+key)
        y = sum(np.sin(p*r + phase) for r, phase in [(.996, .3), (1, 0), (1.004, 1)])/3
        y += .34*np.sin(2*p)+.19*np.sin(3*p)+.09*np.sin(4.01*p)
        y *= np.minimum(1, t/.21)*np.minimum(1, (length-t)/.35)
    elif kind == 'reed':
        y = (np.sin(p)+.23*np.sin(3*p)+.1*np.sin(2*p))*np.exp(-t*2)
        y *= np.minimum(1, t/.035)
    else:
        y = np.sin(p)+(.36*np.sin(2.006*p)+.18*np.sin(4.14*p))*np.exp(-6*t)
        y *= np.exp(-3.2*t)*np.minimum(1, t/.004)
    put(at, y*gain*np.minimum(1, (length-t)/.06), pan)


def air(at, duration, gain, width, peak=.6):
    t = np.arange(round(sr*duration))/sr
    for side in [-.8, .8]:
        y = np.convolve(rng.normal(size=len(t)), np.ones(width)/np.sqrt(width), 'same')
        env = np.interp(t/duration, [0, peak, 1], [0, 1, 0])**2
        put(at, y*gain*env, side)


def drum(at, gain):
    t = np.arange(sr)/sr
    y = (np.sin(tau*(52*t+2.4*(1-np.exp(-42*t))))*np.exp(-6*t)
         + .32*rng.normal(size=sr)*np.exp(-130*t))*gain
    put(at, y)
    i = round(at*sr)
    hits[i:i+sr] += y


# 3/4, 120 bpm. Raised fourth over the second phrase, then a minor answer.
fair = [(50,57,62,66,69), (47,54,62,66,71), (43,55,59,62,69), (45,52,61,64,71),
        (42,54,57,62,69), (43,55,59,62,66), (40,55,59,64,71), (45,55,61,64,69)]
theme = [[78,81,88,86], [85,83,78], [79,83,90,88], [85,81],
         [78,76,74,81], [83,86,85], [79,76,83,81], [73,76,81]]
for bar in range(21):
    a = bar*1.5
    c = fair[bar % 8]
    voice(a, c[0], 1.4, .21, 'reed')
    for j in [1, 2]:
        for k in c[2:]:
            voice(a+j*.5, k, .39, .049, 'reed', -.35)
    for j, k in enumerate(theme[bar % 8]):
        start = a+[0, .5, .75, 1.25][j]
        if start < 31:
            voice(start, k-(12 if 8 <= bar < 12 else 0), 1.45, .115, pan=.31*(-1)**j)
    if bar >= 4:
        for k in c[1:4]:
            voice(a, k, 1.81, .048, 'bow', rng.uniform(-.7, .7))
    drum(a, .24 if bar == 12 else .083)
for at in [6, 15, 18, 26, 28.5]:
    air(at-.42, .96, .022, 28)
    for j, k in enumerate([81, 86, 90, 97]):
        voice(at+.08*j, k, 1.6, .063, pan=j*.45-.7)

shared = mix.copy()


def master(name, duration):
    dry = mix[:duration*sr].copy()
    wet = dry.copy()
    for lag in [.053, .111, .197, .313, .467, .691, .889]:
        n = round(sr*lag)
        wet[n:] += dry[:-n, ::-1]*.18*np.exp(-lag*2.6)
    wet[-2*sr:] *= np.linspace(1, 0, 2*sr)[:, None]**2
    pcm = np.tanh(wet*1.3).astype('<f4').tobytes()
    cmd = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-']
    norm = 'loudnorm=I=-14:TP=-1.0:LRA=11'
    log = subprocess.run(cmd+['-af', norm+':print_format=json', '-f', 'null', '-'],
                         input=pcm, stderr=subprocess.PIPE, check=True).stderr.decode()
    m = json.loads(log[log.rindex('{'):])
    filt = norm+f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    subprocess.run(cmd+['-v', 'error', '-af', filt, '-ar', '48000', '-c:a', 'aac', '-b:a', '256k',
                         str(out/f'{name}.m4a')], input=pcm, check=True)


for a, c in zip([31, 32.5, 34, 35.5, 37], [fair[2], fair[6], fair[3], fair[0], fair[0]]):
    for j, k in enumerate(c):
        voice(a, k, 2.4, .071, 'bow', (j-2)*.32)
        voice(a+j*.105, k+12, 2, .12, pan=(j-2)*.34)
master('SpoilerFree', 40)
mix[:] = shared
for a, c in [(31, fair[1]), (33, fair[6]), (35, fair[3])]:
    for j, k in enumerate(c):
        voice(a, k, 2.4, .064, 'bow')
        voice(a+j*.27, k+12, 2, .088)
for a in [36, 37, 38, 39]:
    voice(a, 78, 1.6, .09)
    voice(a, 38, 1.5, .15, 'bow')
air(37, 3.7, .065, 83, .8)
mix[36*sr:40*sr] = np.stack([np.convolve(x, np.ones(42)/42, 'same')
                             for x in mix[36*sr:40*sr].T], axis=1)

# 4/4: low ostinato, divided strings, rising brass-like doubled lead.
road = [(38,50,57,62,65), (34,53,58,62,69), (41,53,60,65,69), (36,55,60,64,67),
        (31,50,58,62,67), (34,53,58,62,65), (33,52,57,61,67), (33,52,57,64,69)]
for i in range(24):
    a = 40+2*i
    c = road[i % 8] if i < 20 else [fair[2], fair[3], fair[0], fair[0]][i-20]
    power = .67+.33*min(1, i/19)
    for j, k in enumerate(c):
        voice(a, k, 2.69, power*(.16 if not j else .082), 'bow', (j-2)*.31)
    for j in range(8 if i < 22 else 1):
        voice(a+j*.25, c[[1,2,3,2,4,3,2,3][j]], .38, .083*power, 'reed', -.36)
        if j % 2 == 0:
            drum(a+j*.25, .15 if j else .21)
    for j, k in enumerate([c[4], c[3], c[4]+(12 if i >= 19 else 0)]):
        voice(a+[0,.75,1][j], k, [.96,.49,1.38][j], .109*power, 'bow', .26)
        if i >= 18:
            voice(a+[0,.75,1][j], k+12, 1.4, .076, pan=-.45)
for at in [26, 28.5, 36, 40, 47, 51, 52, 53, 56, 60, 65, 71, 73, 74.5, 76, 77.5, 79, 82, 85]:
    drum(at, .29)
    air(at-.35, .81, .028, 19, .43)
for at in [51, 52, 53, 63, 68, 82, 83.5]:
    air(at-.09, .24, .034, 7, .4)
air(65, 4.6, .087, 480, .12)
air(71, 1.87, .053, 17, .08)
for j in range(38):
    air(71+rng.random()*1.6, .04, .018, 3, .1)
master('Full', 90)

# Detect transients in the isolated percussion stem at 60 Hz.
energy = np.mean(hits.reshape(-1, 800)**2, axis=1)
peaks = np.where((energy > .017) & (energy > np.roll(energy, 1)) & (energy > np.roll(energy, -1)))[0]
print('Accent frames:', peaks)
(out/'beats.json').write_text(json.dumps(peaks.tolist()))
