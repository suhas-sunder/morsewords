import json,pathlib
rows=[json.loads(l) for l in open('decoded.jsonl') if json.loads(l)['file']!='long.webm']+[json.loads(open('decoded-long.jsonl').read())]
for a in rows:
 p=pathlib.Path(a['file']);e=json.loads(p.with_suffix('.json').read_text())['expected'];v=a['video'];s=a['audio']
 ev=max(abs(x*1000-y) for vpair,epair in zip(v,e) for x,y in zip(vpair,epair)) if len(v)==len(e) else None
 ea=max(abs(x*1000-y) for vpair,epair in zip(s,e) for x,y in zip(vpair,epair)) if len(s)==len(e) else None
 print(p.name,'visual',len(v),len(e),'audio',len(s),'visual error ms',ev,'audio error ms',ea,'av error',a['av_max_edge_error_s'])
 assert len(v)==len(e) and ev<=1.1
 if p.stem=='silent':assert not s
 else:assert len(s)==len(e) and ea<=2.1
