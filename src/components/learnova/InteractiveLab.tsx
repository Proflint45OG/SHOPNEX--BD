import React, { useMemo, useState } from 'react';
import { LessonInteractiveConfig } from '../../learnovaTypes';

interface Props {
  config: LessonInteractiveConfig;
}

const ParabolaLab: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);

  const width = 420;
  const height = 240;
  const mapX = (x: number) => width / 2 + x * 32;
  const mapY = (y: number) => height / 2 - y * 16;

  const pathD = useMemo(() => {
    const pts: string[] = [];
    for (let x = -6.5; x <= 6.5; x += 0.15) {
      const y = a * x * x + b * x + c;
      const px = mapX(x);
      const py = mapY(y);
      if (py > -60 && py < height + 60) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [a, b, c]);

  const vx = a !== 0 ? -b / (2 * a) : 0;
  const vy = a * vx * vx + b * vx + c;
  const disc = b * b - 4 * a * c;
  const rootLabel =
    a === 0
      ? 'Linear line'
      : disc > 0
      ? '2 real roots'
      : disc === 0
      ? '1 repeated root'
      : 'No real roots';

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      <div className="md:col-span-7 bg-[#091228] rounded-xl p-3 border border-slate-700/70">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          {/* Grid axes */}
          <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
          <line x1={width / 2} y1="0" x2={width / 2} y2={height} stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
          {pathD && <path d={pathD} fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />}
          {a !== 0 && (
            <circle cx={mapX(vx)} cy={mapY(vy)} r="5" fill="#A78BFA" stroke="#fff" strokeWidth="1.5" />
          )}
        </svg>
      </div>
      <div className="md:col-span-5 space-y-4">
        <div className="p-3 rounded-lg bg-slate-100 dark:bg-[#142240] font-mono text-xs tabular-nums">
          <p className="font-semibold text-[#0B1630] dark:text-white">
            f(x) = {a}x² {b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}x {c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            Vertex: ({vx.toFixed(1)}, {vy.toFixed(1)}) · Δ = {disc.toFixed(1)} ({rootLabel})
          </p>
        </div>
        {[
          { label: 'Coefficient a', value: a, min: -2, max: 2, step: 0.5, set: setA },
          { label: 'Coefficient b', value: b, min: -6, max: 6, step: 1, set: setB },
          { label: 'Intercept c', value: c, min: -6, max: 6, step: 1, set: setC },
        ].map((ctrl) => (
          <label key={ctrl.label} className="block space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>{ctrl.label}</span>
              <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                {ctrl.value}
              </span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={ctrl.value}
              onChange={(e) => ctrl.set(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>
        ))}
      </div>
    </div>
  );
};

const WaveLab: React.FC = () => {
  const [amplitude, setAmplitude] = useState(55);
  const [frequency, setFrequency] = useState(3);
  const width = 420;
  const height = 200;

  const d = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= width; x += 3) {
      const y = height / 2 - Math.sin((x / width) * frequency * Math.PI * 2) * amplitude;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [amplitude, frequency]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      <div className="md:col-span-7 bg-[#091228] rounded-xl p-3 border border-slate-700/70">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(148,163,184,0.35)" />
          <path d={d} fill="none" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="md:col-span-5 space-y-4">
        <div className="p-3 rounded-lg bg-slate-100 dark:bg-[#142240] font-mono text-xs tabular-nums">
          <p className="font-semibold text-[#0B1630] dark:text-white">
            Relative Energy ∝ A² · f²
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            λ ≈ {(100 / frequency).toFixed(1)} units · Intensity index:{' '}
            {Math.round(((amplitude / 50) ** 2) * (frequency / 2) ** 2 * 10)}
          </p>
        </div>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs font-medium">
            <span>Amplitude (px)</span>
            <span className="font-mono tabular-nums text-violet-600 dark:text-violet-400">{amplitude}</span>
          </div>
          <input
            type="range"
            min={15}
            max={85}
            value={amplitude}
            onChange={(e) => setAmplitude(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs font-medium">
            <span>Frequency (cycles)</span>
            <span className="font-mono tabular-nums text-violet-600 dark:text-violet-400">{frequency}</span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={0.5}
            value={frequency}
            onChange={(e) => setFrequency(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
        </label>
      </div>
    </div>
  );
};

const ComplexityLab: React.FC = () => {
  const [n, setN] = useState(64);
  const rows = [
    { label: 'O(1) Constant', ops: 1, color: 'bg-emerald-500' },
    { label: 'O(log n) Binary', ops: Math.ceil(Math.log2(Math.max(2, n))), color: 'bg-cyan-500' },
    { label: 'O(n) Linear', ops: n, color: 'bg-blue-500' },
    { label: 'O(n²) Quadratic', ops: n * n, color: 'bg-violet-600' },
  ];
  const maxOps = Math.max(...rows.map((r) => r.ops));

  return (
    <div className="space-y-4">
      <label className="block max-w-sm space-y-1">
        <div className="flex justify-between text-xs font-medium">
          <span>Input Size (n elements)</span>
          <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">{n}</span>
        </div>
        <input
          type="range"
          min={8}
          max={256}
          step={8}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
      </label>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{r.label}</span>
              <span className="font-mono tabular-nums font-semibold text-[#0B1630] dark:text-white">
                {r.ops.toLocaleString()} ops
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${r.color} transition-all duration-200`}
                style={{ width: `${Math.max(2, (r.ops / maxOps) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CompoundLab: React.FC = () => {
  const [principal, setPrincipal] = useState(1000);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(20);

  const finalCompound = Math.round(principal * Math.pow(1 + rate / 100, years));
  const finalSimple = Math.round(principal * (1 + (rate / 100) * years));
  const maxVal = Math.max(finalCompound, 1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      <div className="md:col-span-6 space-y-4">
        <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#142240] space-y-2">
          <div className="flex justify-between text-xs">
            <span>Compound A = P(1+r)ᵗ</span>
            <span className="font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400">
              ${finalCompound.toLocaleString()}
            </span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600" style={{ width: '100%' }} />
          </div>
          <div className="flex justify-between text-xs pt-2">
            <span>Simple Interest</span>
            <span className="font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300">
              ${finalSimple.toLocaleString()}
            </span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-500"
              style={{ width: `${Math.round((finalSimple / maxVal) * 100)}%` }}
            />
          </div>
        </div>
      </div>
      <div className="md:col-span-6 space-y-3">
        {[
          { label: 'Starting Principal ($)', val: principal, min: 500, max: 10000, step: 500, set: setPrincipal },
          { label: 'Annual Return (%)', val: rate, min: 2, max: 15, step: 1, set: setRate },
          { label: 'Time Horizon (years)', val: years, min: 5, max: 40, step: 1, set: setYears },
        ].map((ctrl) => (
          <label key={ctrl.label} className="block space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>{ctrl.label}</span>
              <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                {ctrl.val}
              </span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={ctrl.val}
              onChange={(e) => ctrl.set(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>
        ))}
      </div>
    </div>
  );
};

export const InteractiveLab: React.FC<Props> = ({ config }) => {
  return (
    <div className="p-5 md:p-6 rounded-2xl bg-white dark:bg-[#0D1830] border border-blue-200/70 dark:border-blue-900/60 space-y-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
          Interactive Concept Lab
        </p>
        <h3 className="font-display text-lg font-bold text-[#0B1630] dark:text-white mt-0.5">
          {config.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{config.description}</p>
      </div>
      {config.kind === 'parabola' && <ParabolaLab />}
      {config.kind === 'wave' && <WaveLab />}
      {config.kind === 'complexity' && <ComplexityLab />}
      {config.kind === 'compound' && <CompoundLab />}
    </div>
  );
};
