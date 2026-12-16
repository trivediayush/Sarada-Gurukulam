/**
 * Deterministic Web Audio API acoustic formant & cadence synthesizer for Sanskrit
 * phonemes, minimal pairs, and metered Sūtra/Śloka recitation, with optional Web Speech API reinforcement.
 */

let activeCtx: AudioContext | null = null;
let stopTimer: number | null = null;

function createAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  return new AudioCtx();
}

export function stopMeteredChant(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech synthesis cancellation errors
    }
  }
  if (activeCtx) {
    activeCtx.close().catch(() => {});
    activeCtx = null;
  }
}

export function playMeteredChant(
  syllableWeights: Array<'L' | 'G'>,
  onSyllableIndex?: (idx: number) => void,
  onFinished?: () => void,
): void {
  stopMeteredChant();
  const ctx = createAudioCtx();
  if (!ctx) {
    onFinished?.();
    return;
  }
  activeCtx = ctx;

  // Tanpura-like Sa (G3 = 196Hz) / Re (A3 = 220Hz) with warm soft octave harmonic
  const laghuFreq = 196.0;
  const guruFreq = 220.0;
  const baseBeatSec = 0.24;

  let offsetSec = 0.05;
  const weights =
    syllableWeights.length > 0 ? syllableWeights : (['G', 'L', 'G', 'G'] as Array<'L' | 'G'>);

  weights.forEach((w, idx) => {
    const dur = w === 'G' ? baseBeatSec * 1.65 : baseBeatSec;
    const f0 = w === 'G' ? guruFreq : laghuFreq;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(f0, ctx.currentTime + offsetSec);
    osc2.frequency.setValueAtTime(f0 * 2, ctx.currentTime + offsetSec);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime + offsetSec);
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + offsetSec + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offsetSec + dur - 0.015);

    gain2.gain.setValueAtTime(0.32, ctx.currentTime + offsetSec);

    osc1.connect(gain);
    osc2.connect(gain2);
    gain2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime + offsetSec);
    osc2.start(ctx.currentTime + offsetSec);
    osc1.stop(ctx.currentTime + offsetSec + dur);
    osc2.stop(ctx.currentTime + offsetSec + dur);

    const triggerMs = Math.round(offsetSec * 1000);
    window.setTimeout(() => {
      if (activeCtx === ctx) {
        onSyllableIndex?.(idx);
      }
    }, triggerMs);

    offsetSec += dur + 0.06;
  });

  stopTimer = window.setTimeout(() => {
    if (activeCtx === ctx) {
      onSyllableIndex?.(-1);
      onFinished?.();
      stopMeteredChant();
    }
  }, Math.round(offsetSec * 1000) + 120);
}

interface VowelFormantTarget {
  f1: number;
  f2: number;
  dur: number;
  glide?: { f1: number; f2: number };
}

const VOWEL_FORMANTS: Record<string, VowelFormantTarget> = {
  'अ': { f1: 720, f2: 1200, dur: 0.24 },
  'आ': { f1: 780, f2: 1180, dur: 0.44 },
  'इ': { f1: 310, f2: 2300, dur: 0.24 },
  'ई': { f1: 290, f2: 2420, dur: 0.44 },
  'उ': { f1: 320, f2: 860, dur: 0.24 },
  'ऊ': { f1: 300, f2: 800, dur: 0.44 },
  'ऋ': { f1: 480, f2: 1450, dur: 0.28 },
  'ॠ': { f1: 480, f2: 1450, dur: 0.44 },
  'ऌ': { f1: 450, f2: 1350, dur: 0.28 },
  'ए': { f1: 430, f2: 2080, dur: 0.42 },
  'ऐ': { f1: 680, f2: 1320, dur: 0.48, glide: { f1: 360, f2: 2220 } },
  'ओ': { f1: 440, f2: 880, dur: 0.42 },
  'औ': { f1: 680, f2: 1120, dur: 0.48, glide: { f1: 350, f2: 820 } },
};

const FRICATIVE_CENTER_HZ: Record<string, { freq: number; q: number }> = {
  'श्': { freq: 3100, q: 3.4 },
  'श': { freq: 3100, q: 3.4 },
  'ष्': { freq: 2350, q: 4.0 },
  'ष': { freq: 2350, q: 4.0 },
  'स्': { freq: 5200, q: 3.2 },
  'स': { freq: 5200, q: 3.2 },
  'ह्': { freq: 1150, q: 1.6 },
  'ह': { freq: 1150, q: 1.6 },
  'ः': { freq: 1350, q: 1.8 },
};

function scheduleFormantVowel(
  ctx: AudioContext,
  startSec: number,
  target: VowelFormantTarget,
  f0 = 152,
): void {
  const source = ctx.createOscillator();
  source.type = 'sawtooth';
  source.frequency.setValueAtTime(f0, startSec);

  const filter1 = ctx.createBiquadFilter();
  filter1.type = 'bandpass';
  filter1.Q.value = 6.5;
  filter1.frequency.setValueAtTime(target.f1, startSec);

  const filter2 = ctx.createBiquadFilter();
  filter2.type = 'bandpass';
  filter2.Q.value = 7.5;
  filter2.frequency.setValueAtTime(target.f2, startSec);

  if (target.glide) {
    filter1.frequency.linearRampToValueAtTime(target.glide.f1, startSec + target.dur * 0.85);
    filter2.frequency.linearRampToValueAtTime(target.glide.f2, startSec + target.dur * 0.85);
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startSec);
  master.gain.exponentialRampToValueAtTime(0.18, startSec + 0.04);
  master.gain.exponentialRampToValueAtTime(0.0001, startSec + target.dur);

  source.connect(filter1);
  source.connect(filter2);
  filter1.connect(master);
  filter2.connect(master);
  master.connect(ctx.destination);

  source.start(startSec);
  source.stop(startSec + target.dur + 0.02);
}

function scheduleNoiseBurst(
  ctx: AudioContext,
  startSec: number,
  durSec: number,
  centerHz: number,
  q: number,
  level = 0.14,
): void {
  const bufferSize = Math.max(256, Math.floor(ctx.sampleRate * durSec));
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(centerHz, startSec);
  bandpass.Q.value = q;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startSec);
  gain.gain.exponentialRampToValueAtTime(level, startSec + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startSec + durSec);

  src.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(ctx.destination);
  src.start(startSec);
  src.stop(startSec + durSec + 0.02);
}

function trySpeakSanskrit(textDeva: string, rate = 0.82, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices?.() ?? [];
    const saOrHi =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (!saOrHi) return false;

    const clean = textDeva.replace(/्$/, 'अ');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.voice = saOrHi;
    utter.lang = saOrHi.lang;
    utter.rate = rate;
    if (onEnd) {
      utter.onend = () => onEnd();
      utter.onerror = () => onEnd();
    }
    synth.cancel();
    synth.speak(utter);
    return true;
  } catch {
    return false;
  }
}

/**
 * Synthesizes an individual phoneme or short word using acoustic formant/fricative Web Audio
 * synthesis, reinforced by native SpeechSynthesis (sa-IN/hi-IN) when voices are installed.
 */
export function playPhonemeAudio(phonemeDeva: string, onFinished?: () => void): void {
  stopMeteredChant();
  const clean = phonemeDeva.trim();
  const spoke = trySpeakSanskrit(clean, 0.84, onFinished);

  const ctx = createAudioCtx();
  if (!ctx) {
    if (!spoke) onFinished?.();
    return;
  }
  activeCtx = ctx;

  const now = ctx.currentTime + 0.02;
  const vowelTarget = VOWEL_FORMANTS[clean];
  const fric = FRICATIVE_CENTER_HZ[clean];

  let totalDur = 0.36;
  if (vowelTarget) {
    scheduleFormantVowel(ctx, now, vowelTarget);
    totalDur = vowelTarget.dur + 0.06;
  } else if (fric) {
    scheduleNoiseBurst(ctx, now, 0.28, fric.freq, fric.q, 0.16);
    if (!clean.endsWith('्') && clean !== 'ः') {
      scheduleFormantVowel(ctx, now + 0.2, VOWEL_FORMANTS['अ']);
      totalDur = 0.48;
    } else {
      totalDur = 0.32;
    }
  } else if (clean === 'ं' || ['ङ्', 'ञ्', 'ण्', 'न्', 'म्'].includes(clean)) {
    // Nasal resonance murmur (low F1 ~280Hz, dampened higher formants)
    scheduleFormantVowel(ctx, now, { f1: 280, f2: 920, dur: 0.32 }, 144);
    totalDur = 0.36;
  } else if (clean === 'व्' || clean === 'व') {
    scheduleFormantVowel(ctx, now, { f1: 350, f2: 760, dur: 0.28, glide: { f1: 700, f2: 1200 } });
    totalDur = 0.34;
  } else if (['ख', 'ख्', 'छ', 'छ्', 'ठ', 'ठ्', 'थ', 'थ्', 'फ', 'फ्', 'घ', 'झ', 'ढ', 'ध', 'भ'].some((c) => clean.startsWith(c))) {
    // Mahāprāṇa burst + aspiration noise + vowel release
    scheduleNoiseBurst(ctx, now, 0.09, 1750, 1.5, 0.17);
    scheduleFormantVowel(ctx, now + 0.07, VOWEL_FORMANTS['अ'], 154);
    totalDur = 0.36;
  } else {
    // Consonant onset + vowel release contour
    const isRetroflex = ['ट', 'ठ', 'ड', 'ढ', 'ण', 'र', 'ष'].some((c) => clean.includes(c));
    const isPalatal = ['च', 'छ', 'ज', 'झ', 'ञ', 'य', 'श'].some((c) => clean.includes(c));
    const onsetF2 = isPalatal ? 2050 : isRetroflex ? 1550 : 1220;
    scheduleNoiseBurst(ctx, now, 0.035, onsetF2, 2.2, 0.11);
    scheduleFormantVowel(ctx, now + 0.03, { f1: 580, f2: onsetF2, dur: 0.24, glide: { f1: 720, f2: 1200 } });
    totalDur = 0.34;
  }

  stopTimer = window.setTimeout(() => {
    if (activeCtx === ctx) {
      if (!spoke) onFinished?.();
      stopMeteredChant();
    }
  }, Math.round(totalDur * 1000) + 80);
}

/**
 * Plays spoken recitation via native SpeechSynthesis (sa-IN/hi-IN) if available,
 * paired with subtle syllable cadence tones if SpeechSynthesis is silent.
 */
export function playSpokenSanskrit(
  textDeva: string,
  syllableWeights: Array<'L' | 'G'>,
  onFinished?: () => void,
): void {
  stopMeteredChant();
  const spoke = trySpeakSanskrit(textDeva, 0.78, onFinished);
  if (!spoke) {
    playMeteredChant(syllableWeights, undefined, onFinished);
  }
}

/**
 * Plays two contrastive Sanskrit minimal-pair words sequentially (e.g. शरः vs सरः, वनम् vs बलम्)
 * and notifies UI highlight step (1 -> 2 -> 0).
 */
export function playMinimalPairContrast(
  firstDeva: string,
  secondDeva: string,
  onStep?: (step: 1 | 2 | 0) => void,
): void {
  stopMeteredChant();
  onStep?.(1);
  playPhonemeAudio(firstDeva);
  window.setTimeout(() => {
    onStep?.(2);
    playPhonemeAudio(secondDeva, () => onStep?.(0));
    window.setTimeout(() => onStep?.(0), 650);
  }, 580);
}
