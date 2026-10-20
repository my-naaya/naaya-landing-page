const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const sampleRate = 44100;
const durationSeconds = 12; // 12 secondes de boucle douce
const totalSamples = sampleRate * durationSeconds;

// Gammes et motifs mélodiques par univers culturel
const cultures = {
    afrique: {
        // Pentatonique majeure kora / balafon (F3, G3, A3, C4, D4, F4)
        notes: [174.61, 196.00, 220.00, 261.63, 293.66, 349.23],
        timbre: 'kora', // Attaque franche, déclin doux et harmonique percussive
    },
    asie: {
        // Pentatonique chinoise guzheng / flûte (D4, E4, G4, A4, B4, D5)
        notes: [293.66, 329.63, 392.00, 440.00, 493.88, 587.33],
        timbre: 'guzheng', // Ondulation douce et résonance aérienne
    },
    caraibes: {
        // Majeur ensoleillé doux guitare insulaire (C3, E3, G3, B3, C4, D4, E4)
        notes: [130.81, 164.81, 196.00, 246.94, 261.63, 293.66, 329.63],
        timbre: 'guitar', // Rondeur acoustique
    },
    maghreb: {
        // Gamme oud / bayati douce (D3, Eb3, F#3, G3, A3, Bb3, D4)
        notes: [146.83, 155.56, 185.00, 196.00, 220.00, 233.08, 293.66],
        timbre: 'oud', // Harmoniques orientales chaudes
    },
    europe: {
        // Harpe celtique / forêt (A3, C4, D4, E4, G4, A4, C5)
        notes: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25],
        timbre: 'harp', // Arpèges cristallins et doux
    },
    ameriques: {
        // Flûte des Andes (E3, G3, A3, B3, D4, E4)
        notes: [164.81, 196.00, 220.00, 246.94, 293.66, 329.63],
        timbre: 'flute', // Souffle doux et harmonique chaude
    },
    oceanie: {
        // Ukulélé & clapotis (G3, C4, E4, A4, C5)
        notes: [196.00, 261.63, 329.63, 440.00, 523.25],
        timbre: 'ukulele', // Sonorité sautillante mais très calme
    },
};

function createWavHeader(dataLength) {
    const buffer = Buffer.alloc(44);
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + dataLength, 4);
    buffer.write('WAVE', 8);
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
    buffer.writeUInt16LE(1, 20);  // AudioFormat (1 for PCM)
    buffer.writeUInt16LE(1, 22);  // NumChannels (1: Mono)
    buffer.writeUInt32LE(sampleRate, 24); // SampleRate
    buffer.writeUInt32LE(sampleRate * 2, 28); // ByteRate (SampleRate * NumChannels * BitsPerSample/8)
    buffer.writeUInt16LE(2, 32);  // BlockAlign
    buffer.writeUInt16LE(16, 34); // BitsPerSample
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataLength, 40);
    return buffer;
}

function synthesizeCulture(id, config) {
    const rawBuffer = Buffer.alloc(totalSamples * 2);
    const { notes, timbre } = config;
    
    // Pattern d'arpèges doux répétés toutes les 3 secondes (4 cycles dans 12s)
    const cycleLength = 3; // secondes par phrase musicale
    const notesPerCycle = 6;
    const noteDuration = cycleLength / notesPerCycle;

    for (let i = 0; i < totalSamples; i++) {
        const t = i / sampleRate;
        const noteIndex = Math.floor((t % cycleLength) / noteDuration) % notes.length;
        const noteFreq = notes[noteIndex];
        const noteTime = t % noteDuration;

        // Enveloppe ADSR douce pour conte d'enfant (attaque feutrée, déclin doux)
        const attackTime = 0.08;
        const releaseTime = noteDuration * 0.4;
        let env = 1.0;
        if (noteTime < attackTime) {
            env = noteTime / attackTime;
        } else {
            env = Math.max(0.15, Math.exp(-(noteTime - attackTime) * 3));
        }

        // Fondu d'entrée et de sortie sur l'ensemble du cycle de 12s (pour boucler en continu sans clic)
        let loopFade = 1.0;
        if (t < 0.5) loopFade = t / 0.5;
        if (t > durationSeconds - 0.5) loopFade = (durationSeconds - t) / 0.5;

        // Synthèse avec harmoniques selon le timbre
        let sample = 0;
        if (timbre === 'kora' || timbre === 'harp') {
            // Fondamentale + 2ème harmonique + brillance douce
            sample = Math.sin(2 * Math.PI * noteFreq * t) * 0.6 +
                     Math.sin(2 * Math.PI * (noteFreq * 2) * t) * 0.25 +
                     Math.sin(2 * Math.PI * (noteFreq * 3) * t) * 0.1;
        } else if (timbre === 'guzheng' || timbre === 'flute') {
            // Flûté avec vibrato doux
            const vibrato = Math.sin(2 * Math.PI * 4 * t) * 1.5;
            sample = Math.sin(2 * Math.PI * (noteFreq + vibrato) * t) * 0.75 +
                     Math.sin(2 * Math.PI * (noteFreq * 2) * t) * 0.15;
        } else {
            // Guitare / Oud acoustique
            sample = Math.sin(2 * Math.PI * noteFreq * t) * 0.55 +
                     Math.sin(2 * Math.PI * (noteFreq * 2) * t) * 0.25 +
                     Math.sin(2 * Math.PI * (noteFreq * 0.5) * t) * 0.15;
        }

        // Bruit rose très doux d'ambiance (souffle de vent ou ressac lointain)
        const pinkNoise = (Math.random() * 2 - 1) * 0.015;

        // Mix final adouci (gain max ~0.35 pour ne jamais saturer)
        const finalSample = (sample * env + pinkNoise) * loopFade * 0.35;
        
        // Conversion en PCM 16-bit signé
        const pcmValue = Math.max(-32768, Math.min(32767, Math.floor(finalSample * 32767)));
        rawBuffer.writeInt16LE(pcmValue, i * 2);
    }

    const wavHeader = createWavHeader(rawBuffer.length);
    const wavFile = Buffer.concat([wavHeader, rawBuffer]);
    
    const finalWavPath = path.join(__dirname, `../public/audio/ambiances/${id}.wav`);
    const finalM4aPath = path.join(__dirname, `../public/audio/ambiances/${id}.m4a`);
    
    fs.writeFileSync(finalWavPath, wavFile);
    
    try {
        // Encodage en AAC haute qualité (m4a) ultra léger via afconvert macOS
        execSync(`/usr/bin/afconvert -f m4af -d aac "${finalWavPath}" "${finalM4aPath}"`);
        console.log(`✅ Ambiance m4a générée : ${finalM4aPath}`);
    } catch (e) {
        console.error(`⚠️ afconvert échoué pour ${id} :`, e.message);
    }
}

Object.entries(cultures).forEach(([id, config]) => {
    synthesizeCulture(id, config);
});
