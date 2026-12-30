import {probeSoftwareMorseVideo} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoSoftwareCapability";
Object.assign(window,{probe:async (options:any)=>{
 const c=new AbortController();if(options.cancel)setTimeout(()=>c.abort(),100);
 const begin=performance.now();
 return {...await probeSoftwareMorseVideo({resolution:options.resolution??"720p",includeAudioTrack:options.audio??true,signal:c.signal}),elapsed:performance.now()-begin};
}});
