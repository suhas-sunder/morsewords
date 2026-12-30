import {buildMorseVideoTimelineFromMorse,renderMorseVideoFrame,getMorseVideoFrameSize,scheduleMorseVideoAudio} from '/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoRenderer.ts';
import {DEFAULT_MORSE_VIDEO_SETTINGS} from '/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoTypes.ts';
import {textToMorse} from '/tmp/morse-w16-recovery-20261229/app/client/components/shared/morseUtils.ts';
Object.assign(window,{w16:{buildMorseVideoTimelineFromMorse,renderMorseVideoFrame,getMorseVideoFrameSize,scheduleMorseVideoAudio,DEFAULT_MORSE_VIDEO_SETTINGS,textToMorse}});
