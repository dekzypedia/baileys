import { EventEmitter } from 'node:events';
import { CallState } from './types.js';
export { CallState };
export declare class ActiveCall extends EventEmitter {
    constructor(callId: any, engine: any, durationMs: any);
    get state(): any;
}
export declare class VoipClient {
    constructor(config?: {});
}
export { VideoFeeder, VIDEO_FORMAT_I420 } from './video-feeder.js';
export { AudioFeeder } from './audio-feeder.js';
export declare const makeVoipClient: (socket: any, config?: {}) => Promise<VoipClient>;
export default VoipClient;
