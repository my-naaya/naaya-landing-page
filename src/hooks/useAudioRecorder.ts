import { useState, useRef, useCallback } from 'react';
import { toast } from 'sonner';

export type AudioRecorderStatus = "ready" | "recording" | "review";

export function useAudioRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0); // secondes
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [audioExt, setAudioExt] = useState<string>(".webm");
    
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Détection dynamique du meilleur type MIME supporté
    const getSupportedMimeType = () => {
        const possibleTypes = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/mp4',
            'audio/aac',
            'audio/ogg;codecs=opus'
        ];
        
        for (const type of possibleTypes) {
            if (typeof MediaRecorder !== 'undefined' && 
                typeof MediaRecorder.isTypeSupported === 'function' && 
                MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }
        return ''; // Fallback, laissera le navigateur choisir par défaut
    };

    const startRecording = useCallback(async () => {
        if (!navigator.mediaDevices) {
            toast.error("Votre navigateur ne supporte pas l'enregistrement audio ou vous n'êtes pas sur une connexion sécurisée.");
            return false;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            const mimeType = getSupportedMimeType();
            const options = mimeType ? { mimeType } : undefined;
            
            const recorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];
            setRecordingDuration(0);

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const type = recorder.mimeType || "audio/webm";
                const blob = new Blob(chunksRef.current, { type });
                setAudioBlob(blob);
                
                const url = URL.createObjectURL(blob);
                setAudioUrl(url);
                
                const ext = type.includes("mp4") ? ".mp4" : (type.includes("aac") ? ".aac" : ".webm");
                setAudioExt(ext);
                
                stream.getTracks().forEach((t) => t.stop());
            };

            recorder.start(250); // chunk toutes les 250ms
            setIsRecording(true);

            timerRef.current = setInterval(() => {
                setRecordingDuration((d) => d + 1);
            }, 1000);
            
            return true;
        } catch (err) {
            const error = err instanceof Error ? err : new Error(String(err));
            console.error("[AudioRecorder] Accès micro refusé ou erreur :", error);
            
            if (error.name === "NotAllowedError" || error.message.includes("Permission denied")) {
                toast.error("L'accès au microphone a été refusé, veuillez l'autoriser dans les paramètres.");
            } else if (error.name === "NotFoundError" || error.message.includes("Requested device not found")) {
                toast.error("Aucun microphone n'a été détecté, veuillez en brancher un pour continuer.");
            } else {
                toast.error("Impossible d'accéder au microphone. Vérifiez vos autorisations.");
            }
            return false;
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    }, [isRecording]);

    const resetRecording = useCallback(() => {
        setAudioBlob(null);
        if (audioUrl) {
            URL.revokeObjectURL(audioUrl);
            setAudioUrl(null);
        }
        setRecordingDuration(0);
        setIsRecording(false);
    }, [audioUrl]);

    const formatDuration = useCallback((seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, "0");
        const s = (seconds % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    }, []);

    // Cleanup à la destruction
    const cleanup = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
        }
    }, [audioUrl]);

    return {
        isRecording,
        recordingDuration,
        audioBlob,
        audioUrl,
        audioExt,
        startRecording,
        stopRecording,
        resetRecording,
        formatDuration,
        cleanup
    };
}
