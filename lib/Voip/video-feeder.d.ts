export declare const VIDEO_FORMAT_I420 = 1;
export declare class VideoFeeder {
    constructor(width: any, height: any, fps: any, onFrame: any, source?: null, hooks?: {});
    get queuedFrames(): any;
    get playlistLength(): any;
    get currentTrack(): any;
    get idle(): any;
    enqueue(source: any): any;
    clearPlaylist(): void;
    skip(): boolean;
    start(playlist: any): void;
    stop(): void;
    _stopSource(): void;
    _advance(): void;
    _spawn(source: any): void;
    _resolveInputArgs(source?: any): any[];
    _absorb(chunk: any): void;
    _takeFrame(): any;
    _takeFromParts(): Buffer<ArrayBuffer>;
    _schedule(): void;
    _tick(): void;
}
export default VideoFeeder;
