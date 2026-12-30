import sys, json, subprocess, pathlib, numpy as np
from PIL import Image
sys.path.insert(0,'/tmp')
from importlib.machinery import SourceFileLoader
d=SourceFileLoader('decoder','/tmp/morse-w16-recovery-decode.py').load_module()
def error(expected,actual):
 if len(expected)!=len(actual):return None
 return max((max(abs(a-x),abs(b-y)) for (a,b),(x,y) in zip(expected,actual)), default=0)
for file in sys.argv[1:]:
 p=pathlib.Path(file); receipt=json.loads(p.with_suffix('.json').read_text()); expected=receipt['expected']['marks']; result=d.decode(p)
 video=result['video']; audio=result['audio']; visualError=error(expected,video); audioError=error(expected,audio)
 colors={}
 frames=d.probe(p,'v:0'); ts=[float(f['best_effort_timestamp_time']) for f in frames]
 for key,ms in receipt['referenceFrames'].items():
  index=min(range(len(ts)), key=lambda i:abs(ts[i]-ms/1000))
  raw=d.ff('-i',p,'-vf',f'select=eq(n\\,{index})','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-')
  a=np.asarray(Image.open(p.with_name(p.stem+'-'+key+'.png')).convert('RGB')).astype(np.float32)
  b=np.frombuffer(raw,np.uint8).reshape(a.shape).astype(np.float32); mae=float(np.abs(a-b).mean()); mse=float(((a-b)**2).mean())
  colors[key]={'pts':ts[index],'mae_rgb':mae,'psnr_db':float(10*np.log10(255**2/mse)) if mse>0 else None}
 print(json.dumps({'case':p.stem,'marksExpected':len(expected),'marksVideo':len(video),'marksAudio':len(audio),'visualMaxMs':None if visualError is None else visualError*1000,'audioMaxMs':None if audioError is None else audioError*1000,'avMaxMs':None if result['av_max_edge_error_s'] is None else result['av_max_edge_error_s']*1000,'color':colors,'playback':receipt['playback'],'encodeMs':receipt['totalMs'],'silent':receipt['expected']['silent']}),flush=True)
