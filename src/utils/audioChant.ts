/**
 * Deterministic Web Audio API cadence synthesizer for Sūtra and Śloka metered recitation,
 * plus microphone waveform recorder utilities with zero external API dependency.
 */

let activeCtx: AudioContext | null = null;
let stopTimer: number | null = null;

export function stopMeteredChant(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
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
  if (typeof window === 'undefined') return;

  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    onFinished?.();
    return;
  }

  const ctx = new AudioCtx();
  activeCtx = ctx;

  // Soft Sa-Pa harmonic reference frequencies (C3 = 130.81Hz, G3 = 196.00Hz, D3 = 146.83Hz)
  const laghuFreq = 196.0;
  const guruFreq = 220.0;
  const baseBeatSec = 0.24;

  let offsetSec = 0.05;
  const weights = syllableWeights.length > 0 ? syllableWeights : (['G', 'L', 'G', 'G'] as Array<'L' | 'G'>);

  weights.forEach((w, idx) => {
    const dur = w === 'G' ? baseBeatSec * 1.65 : baseBeatSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(w === 'G' ? guruFreq : laghuFreq, ctx.currentTime + offsetSec);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime + offsetSec);
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + offsetSec + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offsetSec + dur - 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + offsetSec);
    osc.stop(ctx.currentTime + offsetSec + dur);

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
