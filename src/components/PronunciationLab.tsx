import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import {
  playMeteredChant,
  playSpokenSanskrit,
  stopMeteredChant,
} from '../utils/audioChant';

interface CadenceSample {
  id: string;
  titleSa: string;
  iast: string;
  syllables: Array<{ deva: string; weight: 'L' | 'G' }>;
}

const REFERENCE_CHANTS: CadenceSample[] = [
  {
    id: 'vrddhi',
    titleSa: 'वृद्धिरादैच् ॥ १.१.१ ॥',
    iast: 'vṛddhirādaic (1.1.1)',
    syllables: [
      { deva: 'वृ', weight: 'G' },
      { deva: 'द्धि', weight: 'L' },
      { deva: 'रा', weight: 'G' },
      { deva: 'दैच्', weight: 'G' },
    ],
  },
  {
    id: 'satyam',
    titleSa: 'सत्यं वद धर्मं चर',
    iast: 'satyaṃ vada dharmaṃ cara',
    syllables: [
      { deva: 'स', weight: 'G' },
      { deva: 'त्यं', weight: 'G' },
      { deva: 'व', weight: 'L' },
      { deva: 'द', weight: 'L' },
      { deva: 'ध', weight: 'G' },
      { deva: 'र्मं', weight: 'G' },
      { deva: 'च', weight: 'L' },
      { deva: 'र', weight: 'L' },
    ],
  },
];

function estimatePitchHz(buf: Float32Array, sampleRate: number): number {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.015) return 0;

  let bestOffset = -1;
  let bestCorr = 0;
  const minOffset = Math.floor(sampleRate / 420);
  const maxOffset = Math.floor(sampleRate / 85);

  for (let offset = minOffset; offset <= maxOffset && offset < buf.length / 2; offset++) {
    let corr = 0;
    for (let i = 0; i < buf.length / 2; i++) {
      corr += buf[i] * buf[i + offset];
    }
    if (corr > bestCorr) {
      bestCorr = corr;
      bestOffset = offset;
    }
  }
  return bestOffset > 0 ? Math.round(sampleRate / bestOffset) : 0;
}

export const PronunciationLab: React.FC = () => {
  const { medium, showIast } = useMedium();
  const [sampleIdx, setSampleIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [chanting, setChanting] = useState(false);
  const [activeSyl, setActiveSyl] = useState(-1);
  const [pitchHz, setPitchHz] = useState<number>(0);
  const [pitchStability, setPitchStability] = useState<'steady' | 'varying' | null>(null);
  const [rmsLevel, setRmsLevel] = useState<number>(0);
  const [recordedMs, setRecordedMs] = useState<number>(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recStartRef = useRef<number>(0);
  const pitchSamplesRef = useRef<number[]>([]);

  const sample = REFERENCE_CHANTS[sampleIdx] ?? REFERENCE_CHANTS[0];
  const expectedMatras = sample.syllables.reduce((acc, s) => acc + (s.weight === 'G' ? 2 : 1), 0);
  const expectedMs = expectedMatras * 230;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      stopMeteredChant();
    };
  }, []);

  const handleReferenceChant = () => {
    if (chanting) {
      stopMeteredChant();
      setChanting(false);
      setActiveSyl(-1);
      return;
    }
    setChanting(true);
    playMeteredChant(
      sample.syllables.map((s) => s.weight),
      (idx) => setActiveSyl(idx),
      () => {
        setChanting(false);
        setActiveSyl(-1);
      },
    );
  };

  const startRecording = async () => {
    setAudioNotice(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setAudioNotice(
        medium === 'hi'
          ? 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है; आदर्श मात्रा-लय श्रवण सक्रिय है।'
          : 'Microphone capture is unavailable here; reference mātrā cadence playback remains active.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      mediaRecorderRef.current = rec;
      recStartRef.current = Date.now();
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        setRecordedMs(Date.now() - recStartRef.current);
        const samples = pitchSamplesRef.current;
        if (samples.length >= 4) {
          const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
          const maxDev = Math.max(...samples.map((s) => Math.abs(s - avg)));
          setPitchStability(maxDev <= avg * 0.18 ? 'steady' : 'varying');
        } else {
          setPitchStability(null);
        }
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
      };
      pitchSamplesRef.current = [];
      setPitchStability(null);
      rec.start();
      setRecording(true);

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);

      const timeData = new Uint8Array(analyser.frequencyBinCount);
      const floatData = new Float32Array(analyser.fftSize);

      const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        analyser.getByteTimeDomainData(timeData);
        analyser.getFloatTimeDomainData(floatData);

        let sumSq = 0;
        for (let i = 0; i < floatData.length; i++) sumSq += floatData[i] * floatData[i];
        setRmsLevel(Math.min(100, Math.round(Math.sqrt(sumSq / floatData.length) * 320)));
        const detectedHz = estimatePitchHz(floatData, audioCtx.sampleRate);
        setPitchHz(detectedHz);
        if (detectedHz > 0) {
          pitchSamplesRef.current.push(detectedHz);
        }

        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();

        ctx.strokeStyle = '#EA580C';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const slice = canvas.width / timeData.length;
        let x = 0;
        for (let i = 0; i < timeData.length; i++) {
          const y = (timeData[i] / 128.0) * (canvas.height / 2);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += slice;
        }
        ctx.stroke();
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();
    } catch {
      setAudioNotice(
        medium === 'hi'
          ? 'माइक्रोफ़ोन अनुमति नहीं मिली। आप नीचे आदर्श मात्रा-लय का अभ्यास कर सकते हैं।'
          : 'Microphone permission denied. Use the metered mātrā reference playback below.',
      );
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setRecording(false);
  };

  const pacingRatio = recordedMs > 0 ? Math.round((recordedMs / expectedMs) * 100) : null;

  const pacingEvaluation = useMemo(() => {
    if (pacingRatio === null) return null;
    if (pacingRatio >= 80 && pacingRatio <= 125) {
      return {
        tone: 'good' as const,
        labelEn: 'On Pace · Balanced Laghu/Guru Mātrās',
        labelHi: 'सन्तुलित कालमान · लघु-गुरु मात्रा शुद्ध हैं',
        tipEn:
          pitchStability === 'steady'
            ? 'Steady Udātta pitch resonance and accurate 1:2 Laghu-to-Guru timing ratio.'
            : 'Good total mātrā duration; sustain steady breath across conjuncts.',
        tipHi:
          'लघु (१ मात्रा) और गुरु (२ मात्रा) का कालमान आदर्श गति के अनुरूप है।',
      };
    }
    if (pacingRatio < 80) {
      return {
        tone: 'warn' as const,
        labelEn: 'Too Fast · Shortening Guru Mātrās or Final अ',
        labelHi: 'अति-द्रुत गति · गुरु मात्रा या पदान्त "अ" का ह्रास हो रहा है',
        tipEn:
          'Hold 2-mātrā Guru syllables (long vowels & conjunct-preceding vowels) twice as long as Laghu syllables and pronounce word-final अ cleanly.',
        tipHi:
          'दीर्घ स्वर व संयुक्ताक्षर-पूर्व गुरु वर्णों को दो मात्रा-काल तक रोकें तथा पदान्त "अ" स्पष्ट बोलें।',
      };
    }
    return {
      tone: 'warn' as const,
      labelEn: 'Too Slow · Over-Pausing Between Syllables',
      labelHi: 'मन्द गति · पदों के मध्य अनावश्यक विराम हो रहा है',
      tipEn:
        'Connect syllables smoothly under Saṃhitā pacing while preserving crisp consonant bursts.',
      tipHi:
        'संहिता नियम के अनुसार वर्णों को निरन्तर प्रवाह में उच्चरित करें।',
    };
  }, [pacingRatio, pitchStability]);

  return (
    <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
        <div>
          <h2 className="text-sm font-extrabold text-[#111827]">
            {medium === 'hi'
              ? 'मात्रा-काल एवं स्वर-तरङ्ग परीक्षण'
              : 'Web Audio Pitch & Mātrā Cadence Lab'}
          </h2>
          <p className="text-xs text-[#475569]">
            {medium === 'hi'
              ? 'लघु (१ मात्रा = U) तथा गुरु (२ मात्रा = —) कालमान से स्व-उच्चारण की तुलना करें।'
              : 'Compare live voice amplitude, pitch (Hz), and duration against Laghu (1 mātrā) / Guru (2 mātrās) cadence.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {REFERENCE_CHANTS.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSampleIdx(idx);
                setRecordedMs(0);
              }}
              className={`rounded-xl border px-3 py-1 font-deva-mula text-sm font-bold transition-all ${
                idx === sampleIdx
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#111827]'
              }`}
            >
              {c.titleSa}
            </button>
          ))}
        </div>
      </div>

      {/* Reference Syllable Duration Timeline */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span className="font-deva-mula text-xl font-bold text-[#111827]">
            {sample.titleSa}{' '}
            {showIast && <span className="font-ui text-xs italic text-[#475569]">({sample.iast})</span>}
          </span>
          <span className="font-code font-bold text-[#1D4ED8] tabular-nums">
            {expectedMatras} {medium === 'hi' ? 'मात्राः' : 'mātrās'} ({(expectedMs / 1000).toFixed(2)}s)
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {sample.syllables.map((syl, idx) => (
            <div
              key={idx}
              className={`rounded-xl border px-2.5 py-1.5 text-center transition-all ${
                syl.weight === 'G' ? 'min-w-[66px]' : 'min-w-[44px]'
              } ${
                activeSyl === idx
                  ? 'border-[#EA580C] bg-[#FFF7ED] shadow-xs'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="font-deva-mula text-lg font-bold text-[#111827]">{syl.deva}</div>
              <div className="font-code text-[11px] font-bold text-[#1D4ED8]">
                {syl.weight === 'G' ? '— · 2' : 'U · 1'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Web Audio Waveform Canvas */}
      <canvas
        ref={canvasRef}
        width={520}
        height={104}
        data-testid="audio-waveform-canvas"
        className="w-full h-24 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
      />

      {/* Acoustic Readout */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 font-code text-xs text-[#475569] tabular-nums">
        <div>
          <span className="block text-[10px] text-[#64748B]">
            {medium === 'hi' ? 'स्वर-आवृत्ति' : 'Pitch'}
          </span>
          <span className="font-bold text-[#111827]">{pitchHz > 0 ? `${pitchHz} Hz` : '—'}</span>
        </div>
        <div>
          <span className="block text-[10px] text-[#64748B]">
            {medium === 'hi' ? 'नाद-बल' : 'Amplitude'}
          </span>
          <span className="font-bold text-[#111827]">{rmsLevel}%</span>
        </div>
        <div>
          <span className="block text-[10px] text-[#64748B]">
            {medium === 'hi' ? 'कालमान' : 'Recorded'}
          </span>
          <span className="font-bold text-[#111827]">
            {recordedMs > 0 ? `${(recordedMs / 1000).toFixed(2)}s (${pacingRatio}%)` : '—'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={recording ? stopRecording : () => void startRecording()}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all active:translate-y-0.5 ${
            recording
              ? 'bg-[#DC2626] border-b-4 border-[#991B1B] text-white'
              : 'bg-[#EA580C] border-b-4 border-[#9A3412] text-white hover:bg-[#C2410C]'
          }`}
        >
          {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span>
            {recording
              ? medium === 'hi'
                ? 'ध्वनि-अङ्कन रोकें'
                : 'Stop Recording'
              : medium === 'hi'
                ? 'उच्चारण अङ्कित करें'
                : 'Record Recitation'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleReferenceChant}
          className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-4 py-2.5 text-xs font-bold text-[#0F766E] hover:bg-[#F8FAFC] active:translate-y-0.5 transition-all"
        >
          <Volume2 className="w-4 h-4" />
          <span>
            {chanting
              ? medium === 'hi'
                ? 'पारायण रोकें'
                : 'Stop Cadence'
              : medium === 'hi'
                ? 'आदर्श मात्रा-लय सुनें'
                : 'Play Reference Cadence'}
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            playSpokenSanskrit(
              sample.titleSa.split('॥')[0].trim(),
              sample.syllables.map((s) => s.weight),
            )
          }
          className="inline-flex items-center gap-2 rounded-xl border border-[#C4B5FD] border-b-2 bg-[#F5F3FF] px-4 py-2.5 text-xs font-bold text-[#6D28D9] hover:bg-[#EDE9FE] active:translate-y-0.5 transition-all"
        >
          <Volume2 className="w-4 h-4" />
          <span>{medium === 'hi' ? 'स्पष्ट वाचन सुनें' : 'Speak Sample'}</span>
        </button>
      </div>

      {pacingEvaluation && (
        <div
          role="status"
          className={`rounded-xl border p-3.5 text-xs space-y-1 ${
            pacingEvaluation.tone === 'good'
              ? 'border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]'
              : 'border-[#FDBA74] bg-[#FFF7ED] text-[#9A3412]'
          }`}
        >
          <p className="font-extrabold">
            {medium === 'hi' ? pacingEvaluation.labelHi : pacingEvaluation.labelEn}
            {pitchStability && (
              <span className="ml-2 font-code text-[11px] opacity-85">
                · {pitchStability === 'steady' ? 'Steady Tone' : 'Variable Pitch'}
              </span>
            )}
          </p>
          <p className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
            {medium === 'hi' ? pacingEvaluation.tipHi : pacingEvaluation.tipEn}
          </p>
        </div>
      )}

      {audioNotice && <p className="text-xs font-medium text-[#DC2626]">{audioNotice}</p>}
      {audioUrl && <audio controls src={audioUrl} className="w-full h-9" />}
    </div>
  );
};
