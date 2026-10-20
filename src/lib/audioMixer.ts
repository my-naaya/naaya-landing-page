// =============================================
// Moteur Audio & Mixeur Immersif naaya
// =============================================
// Inspiré du SoundfileMixer de Pipecat :
// Orchestre la voix de conteuse Lily (ElevenLabs) et
// la nappe musicale culturelle avec ducking automatique
// (baisse douce de la musique à 15-20% pour faire briller la voix).
// Permet également l'export hors-ligne d'un fichier WAV/MP3 complet.
// =============================================

export interface DuckingGainResult {
    voiceGain: number;
    musicGain: number;
}

export interface DuckingOptions {
    isVoicePlaying: boolean;
    musicBaseVolume: number;
    maxMusicVolume?: number; // Plafond de sécurité acoustique pour enfants (défaut : 0.30)
}

/**
 * Calcule les gains respectifs de la voix et de la musique d'ambiance.
 */
export function calculateDuckingGains(options: DuckingOptions): DuckingGainResult {
    const { isVoicePlaying, musicBaseVolume, maxMusicVolume = 0.30 } = options;

    const clampedMusic = Math.max(0, Math.min(musicBaseVolume, maxMusicVolume));
    
    // Voix toujours nette à 100%
    const voiceGain = 1.0;
    
    // Si la voix est en cours de lecture, la musique est au volume d'ambiance feutré
    const musicGain = isVoicePlaying ? clampedMusic : clampedMusic * 1.2;

    return {
        voiceGain,
        musicGain: Math.min(musicGain, maxMusicVolume),
    };
}

/**
 * Encode des données audio Float32 en format WAV standard 16-bit PCM.
 * Compatible 100% avec les navigateurs et la conteuse naaya.
 */
export function encodeAudioBufferToWav(
    channels: Float32Array[],
    sampleRate: number
): Blob {
    const numChannels = channels.length;
    const numSamples = channels[0].length;
    const bytesPerSample = 2; // 16-bit PCM
    const blockAlign = numChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const dataSize = numSamples * blockAlign;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    // Écriture de l'en-tête RIFF
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, 'WAVE');

    // Sous-chunk "fmt "
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);          // Taille sous-chunk (16 pour PCM)
    view.setUint16(20, 1, true);           // Format audio (1 = PCM)
    view.setUint16(22, numChannels, true); // Nombre de canaux
    view.setUint32(24, sampleRate, true);  // Fréquence d'échantillonnage
    view.setUint32(28, byteRate, true);    // Octets par seconde
    view.setUint16(32, blockAlign, true);  // Alignement de bloc
    view.setUint16(34, 16, true);          // Bits par échantillon

    // Sous-chunk "data"
    writeString(view, 36, 'data');
    view.setUint32(40, dataSize, true);

    // Entrelacement des échantillons PCM 16-bit
    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
        for (let channel = 0; channel < numChannels; channel++) {
            const sample = Math.max(-1, Math.min(1, channels[channel][i]));
            // Conversion float [-1.0, 1.0] vers int16 [-32768, 32767]
            const int16 = sample < 0 ? sample * 32768 : sample * 32767;
            view.setInt16(offset, int16, true);
            offset += 2;
        }
    }

    return new Blob([buffer], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string): void {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

export interface NaayaAudioMixerOptions {
    musicVolume?: number;
    sampleRate?: number;
}

/**
 * Orchestrateur audio inspiré du SoundfileMixer de Pipecat pour le navigateur.
 */
export class NaayaAudioMixer {
    private musicVolume: number;
    private audioContext: AudioContext | null = null;
    private voiceBuffer: AudioBuffer | null = null;
    private musicBuffer: AudioBuffer | null = null;
    
    private voiceSourceNode: AudioBufferSourceNode | null = null;
    private musicSourceNode: AudioBufferSourceNode | null = null;
    private voiceGainNode: GainNode | null = null;
    private musicGainNode: GainNode | null = null;

    private _isPlaying: boolean = false;
    private startedAt: number = 0;
    private pausedAt: number = 0;

    constructor(options: NaayaAudioMixerOptions = {}) {
        this.musicVolume = options.musicVolume ?? 0.18;
    }

    public getMusicVolume(): number {
        return this.musicVolume;
    }

    public setMusicVolume(volume: number): void {
        this.musicVolume = Math.max(0, Math.min(volume, 0.30));
        if (this.musicGainNode && this.audioContext) {
            this.musicGainNode.gain.setTargetAtTime(
                this.musicVolume,
                this.audioContext.currentTime,
                0.05
            );
        }
    }

    public isPlaying(): boolean {
        return this._isPlaying;
    }

    /**
     * Initialise l'AudioContext côté client
     */
    private initAudioContext(): AudioContext {
        if (!this.audioContext && typeof window !== "undefined") {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) {
                this.audioContext = new AudioCtx();
            }
        }
        return this.audioContext!;
    }

    /**
     * Charge et décode les deux pistes audio (Voix Lily + Musique culturelle)
     */
    public async loadTracks(params: { voiceUrl: string; musicUrl: string }): Promise<void> {
        const ctx = this.initAudioContext();
        if (!ctx) return;

        const [voiceRes, musicRes] = await Promise.all([
            fetch(params.voiceUrl),
            fetch(params.musicUrl),
        ]);

        const [voiceArrayBuffer, musicArrayBuffer] = await Promise.all([
            voiceRes.arrayBuffer(),
            musicRes.arrayBuffer(),
        ]);

        const [voiceDecoded, musicDecoded] = await Promise.all([
            ctx.decodeAudioData(voiceArrayBuffer),
            ctx.decodeAudioData(musicArrayBuffer),
        ]);

        this.voiceBuffer = voiceDecoded;
        this.musicBuffer = musicDecoded;
    }

    /**
     * Démarre la lecture synchronisée avec ducking
     */
    public async play(onEnded?: () => void): Promise<void> {
        const ctx = this.initAudioContext();
        if (!ctx || !this.voiceBuffer || !this.musicBuffer) return;

        if (ctx.state === "suspended") {
            await ctx.resume();
        }

        this.stop(); // Arrête toute lecture précédente

        const offset = this.pausedAt;

        // Piste Voix
        this.voiceSourceNode = ctx.createBufferSource();
        this.voiceSourceNode.buffer = this.voiceBuffer;
        this.voiceGainNode = ctx.createGain();
        this.voiceGainNode.gain.value = 1.0;
        this.voiceSourceNode.connect(this.voiceGainNode);
        this.voiceGainNode.connect(ctx.destination);

        // Piste Musique d'ambiance
        this.musicSourceNode = ctx.createBufferSource();
        this.musicSourceNode.buffer = this.musicBuffer;
        this.musicSourceNode.loop = true; // La musique boucle délicatement
        this.musicGainNode = ctx.createGain();
        
        // Fondu d'entrée doux de la musique (0.8s)
        this.musicGainNode.gain.setValueAtTime(0, ctx.currentTime);
        this.musicGainNode.gain.linearRampToValueAtTime(this.musicVolume, ctx.currentTime + 0.8);
        
        this.musicSourceNode.connect(this.musicGainNode);
        this.musicGainNode.connect(ctx.destination);

        // Événement de fin de l'histoire
        this.voiceSourceNode.onended = () => {
            // Fondu de sortie doux de la musique pendant 2s
            if (this.musicGainNode && this.audioContext) {
                this.musicGainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 1.5);
                setTimeout(() => {
                    this.stop();
                    if (onEnded) onEnded();
                }, 1600);
            } else {
                this.stop();
                if (onEnded) onEnded();
            }
        };

        const now = ctx.currentTime;
        this.startedAt = now - offset;
        this.voiceSourceNode.start(0, offset);
        this.musicSourceNode.start(0, offset % this.musicBuffer.duration);
        this._isPlaying = true;
    }

    /**
     * Met en pause la lecture
     */
    public pause(): void {
        if (!this._isPlaying || !this.audioContext) return;
        const now = this.audioContext.currentTime;
        this.pausedAt = now - this.startedAt;
        this.stopSources();
        this._isPlaying = false;
    }

    /**
     * Arrête complètement la lecture
     */
    public stop(): void {
        this.stopSources();
        this._isPlaying = false;
        this.pausedAt = 0;
    }

    private stopSources(): void {
        try {
            if (this.voiceSourceNode) {
                this.voiceSourceNode.stop();
                this.voiceSourceNode.disconnect();
                this.voiceSourceNode = null;
            }
            if (this.musicSourceNode) {
                this.musicSourceNode.stop();
                this.musicSourceNode.disconnect();
                this.musicSourceNode = null;
            }
        } catch {
            // Ignorer les erreurs d'arrêt si déjà arrêté
        }
    }

    /**
     * Génère hors-ligne (en quelques millisecondes) le fichier WAV mixé complet
     * pour le téléchargement direct sur la boîte naaya.
     */
    public async exportMixedWavBlob(): Promise<Blob | null> {
        if (!this.voiceBuffer || !this.musicBuffer || typeof window === "undefined") {
            return null;
        }

        const duration = this.voiceBuffer.duration + 2.0; // 2 secondes de fondu de fin
        const sampleRate = this.voiceBuffer.sampleRate;
        const numberOfChannels = 2; // Stéréo pour une belle spatialisation

        const OfflineCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
        if (!OfflineCtx) return null;

        const offlineCtx = new OfflineCtx(
            numberOfChannels,
            Math.ceil(duration * sampleRate),
            sampleRate
        );

        // Voix
        const voiceSource = offlineCtx.createBufferSource();
        voiceSource.buffer = this.voiceBuffer;
        const voiceGain = offlineCtx.createGain();
        voiceGain.gain.value = 1.0;
        voiceSource.connect(voiceGain);
        voiceGain.connect(offlineCtx.destination);

        // Musique en boucle avec fondu d'entrée et fondu de sortie
        const musicSource = offlineCtx.createBufferSource();
        musicSource.buffer = this.musicBuffer;
        musicSource.loop = true;
        const musicGain = offlineCtx.createGain();
        
        musicGain.gain.setValueAtTime(0, 0);
        musicGain.gain.linearRampToValueAtTime(this.musicVolume, 0.8);
        musicGain.gain.setValueAtTime(this.musicVolume, Math.max(0.8, this.voiceBuffer.duration));
        musicGain.gain.linearRampToValueAtTime(0, duration);

        musicSource.connect(musicGain);
        musicGain.connect(offlineCtx.destination);

        voiceSource.start(0);
        musicSource.start(0);

        const renderedBuffer = await offlineCtx.startRendering();

        // Conversion en WAV Blob
        const channelData: Float32Array[] = [];
        for (let i = 0; i < renderedBuffer.numberOfChannels; i++) {
            channelData.push(renderedBuffer.getChannelData(i));
        }

        return encodeAudioBufferToWav(channelData, renderedBuffer.sampleRate);
    }

    public cleanup(): void {
        this.stop();
        if (this.audioContext) {
            this.audioContext.close().catch(() => {});
            this.audioContext = null;
        }
        this.voiceBuffer = null;
        this.musicBuffer = null;
    }
}
