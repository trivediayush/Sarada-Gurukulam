import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DEVANAGARI_STROKE_GUIDES, toDevanagariNumber } from '../data/classicalCorpus';
import { useMedium } from '../context/MediumContext';

interface Point {
  x: number;
  y: number;
}

export const DevanagariWritingLab: React.FC = () => {
  const { medium, showIast } = useMedium();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [activeStrokeStep, setActiveStrokeStep] = useState<number | null>(null);
  const [userStrokes, setUserStrokes] = useState<Point[][]>([]);
  const [coverageScore, setCoverageScore] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<Point[]>([]);

  const guide = DEVANAGARI_STROKE_GUIDES[selectedIdx] ?? DEVANAGARI_STROKE_GUIDES[0];

  const renderCanvas = useCallback(
    (strokesToDraw: Point[][], highlightStep: number | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      // Classical Devanagari ruling lines (Śirorekhā headline at 22%, baseline at 82%)
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      const sLineY = H * 0.22;
      const midLineY = H * 0.52;
      const baseLineY = H * 0.82;

      for (const y of [sLineY, midLineY, baseLineY]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 0);
      ctx.lineTo(W * 0.5, H);
      ctx.stroke();
      ctx.setLineDash([]);

      if (showGuide) {
        ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
        ctx.font = `150px "Tiro Devanagari Sanskrit", "Noto Serif Devanagari", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(guide.glyph, W * 0.5, H * 0.55);

        guide.strokes.forEach((stroke, sIdx) => {
          const isHighlighted = highlightStep === null || highlightStep === sIdx;
          ctx.strokeStyle = isHighlighted ? 'rgba(234, 88, 12, 0.65)' : 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = isHighlighted ? 2.4 : 1.3;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          stroke.points.forEach(([px, py], pIdx) => {
            const cx = (px / 100) * W;
            const cy = (py / 100) * H;
            if (pIdx === 0) ctx.moveTo(cx, cy);
            else ctx.lineTo(cx, cy);
          });
          ctx.stroke();
          ctx.setLineDash([]);

          const [sx, sy] = stroke.points[0];
          const scx = (sx / 100) * W;
          const scy = (sy / 100) * H;
          ctx.fillStyle = isHighlighted ? '#EA580C' : '#64748B';
          ctx.beginPath();
          ctx.arc(scx, scy, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(sIdx + 1), scx, scy + 0.5);
        });
      }

      // Learner Midnight Ink strokes
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 4.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const stroke of strokesToDraw) {
        if (stroke.length < 2) continue;
        ctx.beginPath();
        stroke.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      }
    },
    [guide, showGuide],
  );

  useEffect(() => {
    renderCanvas(userStrokes, activeStrokeStep);
  }, [renderCanvas, userStrokes, activeStrokeStep]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    currentStrokeRef.current = [getCanvasPoint(e)];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    currentStrokeRef.current.push(getCanvasPoint(e));
    renderCanvas([...userStrokes, currentStrokeRef.current], activeStrokeStep);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length > 1) {
      const next = [...userStrokes, currentStrokeRef.current];
      setUserStrokes(next);
      evaluateCoverage(next);
    }
    currentStrokeRef.current = [];
  };

  const evaluateCoverage = (strokes: Point[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = canvas.width;
    const H = canvas.height;
    const allUserPts = strokes.flat();
    if (allUserPts.length === 0) {
      setCoverageScore(null);
      return;
    }

    const guidePts = guide.strokes.flatMap((s) =>
      s.points.map(([px, py]) => ({ x: (px / 100) * W, y: (py / 100) * H })),
    );

    let hitCount = 0;
    const threshold = Math.min(W, H) * 0.14;
    for (const gp of guidePts) {
      const matched = allUserPts.some(
        (up) => Math.hypot(up.x - gp.x, up.y - gp.y) <= threshold,
      );
      if (matched) hitCount += 1;
    }

    setCoverageScore(Math.round((hitCount / Math.max(guidePts.length, 1)) * 100));
  };

  const handleSelectGlyph = (idx: number) => {
    setSelectedIdx(idx);
    setUserStrokes([]);
    setCoverageScore(null);
    setActiveStrokeStep(null);
  };

  return (
    <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
        <div>
          <h2 className="text-sm font-extrabold text-[#111827]">
            {medium === 'hi'
              ? 'देवनागरी रेखाक्रम लेखन-फलक'
              : 'Devanāgarī Vector Stroke-Order Lab'}
          </h2>
          <p className="text-xs text-[#475569]">
            {medium === 'hi'
              ? 'क्रमाङ्कित रेखाक्रम के अनुसार लिखें (अन्त में शिरोरेखा खींचें)।'
              : 'Trace the numbered stroke vectors directly on canvas (finish with the top Śirorekhā).'}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-3 py-1.5 font-bold text-[#111827] hover:bg-[#F8FAFC] active:translate-y-0.5 transition-all"
          >
            {showGuide
              ? medium === 'hi'
                ? 'मार्गदर्शन छिपाएँ'
                : 'Hide Guides'
              : medium === 'hi'
                ? 'मार्गदर्शन दिखाएँ'
                : 'Show Guides'}
          </button>
          <button
            type="button"
            onClick={() => {
              setUserStrokes([]);
              setCoverageScore(null);
            }}
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-bold text-[#475569] hover:text-[#111827] transition-colors"
          >
            {medium === 'hi' ? 'स्वच्छ करें' : 'Clear'}
          </button>
        </div>
      </div>

      {/* Glyph Selector Strip */}
      <div className="flex flex-wrap gap-1.5">
        {DEVANAGARI_STROKE_GUIDES.map((g, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={g.glyph}
              type="button"
              onClick={() => handleSelectGlyph(idx)}
              className={`rounded-xl border px-3 py-1 font-deva-mula text-xl font-bold transition-all ${
                active
                  ? 'border-[#EA580C] border-b-2 border-b-[#9A3412] bg-[#EA580C] text-white'
                  : 'border-[#CBD5E1] border-b-2 bg-white text-[#111827] hover:bg-[#F8FAFC]'
              }`}
            >
              {g.glyph}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[248px_1fr] items-start">
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            width={248}
            height={248}
            data-testid="devanagari-writing-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-[248px] h-[248px] rounded-2xl border-2 border-[#CBD5E1] bg-white touch-none cursor-crosshair"
          />
          <div className="flex items-center justify-between text-xs font-code font-semibold text-[#475569] tabular-nums">
            <span>
              {medium === 'hi' ? 'रेखाएँ:' : 'Strokes:'} {toDevanagariNumber(userStrokes.length)} /{' '}
              {toDevanagariNumber(guide.strokes.length)}
            </span>
            {coverageScore !== null && (
              <span className={coverageScore >= 70 ? 'text-[#059669]' : 'text-[#EA580C]'}>
                {medium === 'hi' ? 'शुद्धता:' : 'Trace fit:'} {coverageScore}%
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-2">
            <div className="flex items-baseline gap-2">
              <span className="font-deva-mula text-3xl font-bold text-[#111827]">{guide.glyph}</span>
              {showIast && <span className="text-xs italic text-[#475569]">{guide.iast}</span>}
            </div>
            <span className="text-xs font-bold text-[#1D4ED8]">
              {guide.sthanaSa} · {medium === 'hi' ? guide.sthanaHi : guide.sthanaEn}
            </span>
          </div>

          <ol className="space-y-1.5">
            {guide.strokes.map((st, idx) => {
              const selected = activeStrokeStep === idx;
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => setActiveStrokeStep(selected ? null : idx)}
                    className={`w-full rounded-xl text-left px-3 py-2 border text-xs transition-all flex items-baseline gap-2 ${
                      selected
                        ? 'border-[#EA580C] bg-[#FFF7ED] text-[#9A3412] font-semibold'
                        : 'border-transparent hover:bg-white hover:border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <span className="font-code font-bold text-[#EA580C]">
                      {idx + 1}.
                    </span>
                    <span className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
                      {medium === 'hi' ? st.labelHi : st.labelEn}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
};
