import json,subprocess
from pathlib import Path
p=json.load(open('plan.json'))
total=0
for i,part in enumerate(p,1):
 f=f'part{i}.webm';d=json.load(open(f'decoded-part{i}.jsonl')); expected=part['expected']
 assert len(expected)==len(d['video'])==len(d['audio'])
 err={track:max(abs(x*1000-y) for a,b in zip(d[track],expected) for x,y in zip(a,b)) for track in ('video','audio')}
 meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,sample_rate','-of','json',f]))
 assert float(meta['format']['duration'])<=30 and int(meta['format']['size'])<=24*1024**2
 assert [s['codec_name'] for s in meta['streams']]==['vp8','opus']
 assert max(err.values())<3
 print(f, len(expected),err,'av ms',d['av_max_edge_error_s']*1000,'duration',meta['format']['duration'],'size',meta['format']['size'])
 total+=len(expected)
assert total==135
d=json.load(open('decoded-short.jsonl'));assert len(d['video'])==len(d['audio'])==9;assert d['av_max_edge_error_s']<.003
print('short',9,'av ms',d['av_max_edge_error_s']*1000)
