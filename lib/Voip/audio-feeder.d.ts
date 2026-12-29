export declare class AudioFeeder {
    constructor(sampleRate: any, channels: any, framesPerChunk: any, onChunk: any, source?: string, hooks?: {});
    get queuedChunks(): any;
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
    _takeChunk(): Float32Array<any>;
    _takeFromParts(): Buffer<ArrayBuffer>;
    _schedule(): void;
    _tick(): void;
}
export default AudioFeeder;
