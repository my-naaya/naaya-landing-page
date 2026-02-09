import React, { useState, useRef, useEffect } from 'react';
import { IconSparkles } from './Icons';

interface AudioPlayerProps {
    src: string;
    title?: string;
    durationSeconds?: number;
    className?: string;
    onPlay?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ src, title, durationSeconds = 0, className = '', onPlay }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(durationSeconds);

    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
            if (onPlay) onPlay();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (!audioRef.current) return;
        const current = audioRef.current.currentTime;
        const total = audioRef.current.duration || duration;
        setCurrentTime(current);
        setProgress((current / total) * 100);

        // Update duration if metadata loaded
        if (audioRef.current.duration && audioRef.current.duration !== Infinity) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!audioRef.current) return;
        const seekTime = (Number(e.target.value) / 100) * duration;
        audioRef.current.currentTime = seekTime;
        setProgress(Number(e.target.value));
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    // Icon components for the player (Play/Pause)
    const PlayIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 md:w-10 md:h-10 text-white ml-1">
            <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
        </svg>
    );

    const PauseIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 md:w-10 md:h-10 text-white">
            <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
        </svg>
    );

    return (
        <div className={`bg-naaya-sage rounded-2xl p-4 shadow-md border border-naaya-dark/10 ${className}`}>
            <audio
                ref={audioRef}
                src={src}
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => setIsPlaying(false)}
            />

            <div className="flex items-center gap-4">
                {/* Play/Pause Button */}
                <button
                    onClick={togglePlay}
                    className="flex-shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-full bg-naaya-terracotta hover:bg-naaya-terracotta-light shadow-lg flex items-center justify-center transition-transform active:scale-95 focus:outline-none focus:ring-4 focus:ring-naaya-terracotta/30"
                    aria-label={isPlaying ? "Pause preview" : "Play preview"}
                >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </button>

                {/* Info & Progress */}
                <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-naaya-terracotta uppercase tracking-wider flex items-center gap-1">
                            <IconSparkles className="w-3 h-3" /> Extrait Audio
                        </span>
                        <span className="text-xs font-mono text-naaya-dark/60 font-medium">
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                    </div>

                    {title && (
                        <h4 className="text-sm font-bold text-naaya-dark truncate mb-2 font-heading">
                            {title}
                        </h4>
                    )}

                    {/* Custom Range Slider */}
                    <div className="relative w-full h-2 bg-white/50 rounded-full overflow-hidden">
                        <div
                            className="absolute top-0 left-0 h-full bg-naaya-terracotta rounded-full transition-all duration-100"
                            style={{ width: `${progress}%` }}
                        ></div>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={progress}
                            onChange={handleSeek}
                            className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer z-10"
                            aria-label="Seek audio"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudioPlayer;
