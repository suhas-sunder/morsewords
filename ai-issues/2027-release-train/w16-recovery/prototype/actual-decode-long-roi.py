import subprocess,json,pathlib,sys,numpy as np

def ff(*a): return subprocess.check_output(['ffmpeg','-v','error',*map(str,a)])
def probe(f,stream):
  raw=subprocess.check_output(['ffprobe','-v','error','-select_streams',stream,'-show_frames','-show_entries','frame=best_effort_timestamp_time,nb_samples,pkt_duration_time','-of','json',str(f)])
  return json.loads(raw)['frames']
def runs(mask,t,stop):
  mask=np.asarray(mask,dtype=np.int8);s=np.flatnonzero(np.diff(np.r_[0,mask,0])==1);e=np.flatnonzero(np.diff(np.r_[0,mask,0])==-1);return [(float(t[i]),float(t[j]) if j<len(t) else stop) for i,j in zip(s,e)]
def decode(f):
  frames=probe(f,'v:0'); t=np.array([float(x['best_effort_timestamp_time']) for x in frames]); rgb=np.frombuffer(ff('-i',f,'-vf','scale=320:180','-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'),np.uint8).reshape(-1,180,320,3).astype(np.int16);assert len(rgb)==len(t)
  # Cyan fill of the bulb, not the cyan Morse text box lower down. The
  # initial E contact sheet independently establishes this ROI; SOS checked separately.
  roi=rgb[:,18:60,135:178]; mask=((roi[:,:,:,1]-roi[:,:,:,0]>45)&(roi[:,:,:,2]-roi[:,:,:,0]>70)); pix=mask.sum((1,2)); v=runs(pix>120,t,float(t[-1]+np.median(np.diff(t))))
  a=[]; af=probe(f,'a:0');
  if af:
   samples=np.frombuffer(ff('-i',f,'-vn','-ar','48000','-ac','1','-f','f32le','-'),np.float32); win=48; count=len(samples)//win; rms=np.sqrt((samples[:count*win].reshape(-1,win)**2).mean(axis=1)); threshold=max(.0005,float(rms.max())*.08); offset=float(af[0]['best_effort_timestamp_time']); a=runs(rms>threshold,np.arange(count)/1000+offset,count/1000+offset); a=[(s,e) for s,e in a if e-s>.003]
  return {'file':str(f),'video':v,'audio':a,'max_cyan_pixels':int(pix.max()),'min_cyan_pixels':int(pix.min()),'frame_count':len(t),'audio_frame_count':len(af),'av_max_edge_error_s':max((max(abs(s-x),abs(e-y)) for (s,e),(x,y) in zip(v,a)),default=None)}
if __name__=='__main__':
 for f in sys.argv[1:]: print(json.dumps(decode(f)))
