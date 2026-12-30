import React, { useState } from 'react';
import { ProductVisualConfig } from '../types';

interface Props {
  image?: string;
  visual: ProductVisualConfig;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

const BG_CLASSES: Record<ProductVisualConfig['bgTone'], string> = {
  slate: 'from-slate-100 via-slate-200/70 to-slate-100 dark:from-[#152238] dark:via-[#1b2c47] dark:to-[#121e31]',
  navy: 'from-[#e9eff8] via-[#dce5f2] to-[#eef3fa] dark:from-[#0f1d33] dark:via-[#152742] dark:to-[#0c182a]',
  sand: 'from-[#f4f3ef] via-[#ebeae4] to-[#f5f4f0] dark:from-[#1a2230] dark:via-[#222c3c] dark:to-[#161e2b]',
  cool: 'from-[#f1f5f9] via-[#e2e8f0] to-[#f8fafc] dark:from-[#131f33] dark:via-[#1b2b44] dark:to-[#101a2b]',
};

function RenderVector({ type, accent, secondary }: { type: ProductVisualConfig['type']; accent: string; secondary: string }) {
  switch (type) {
    case 'phone':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <defs>
            <linearGradient id="phBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={secondary} />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="156" rx="52" ry="7" fill="rgba(11,31,58,0.14)" />
          <rect x="86" y="20" width="68" height="132" rx="14" fill="url(#phBody)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
          <rect x="92" y="26" width="56" height="120" rx="10" fill="#0b1f3a" />
          <rect x="98" y="34" width="24" height="24" rx="6" fill="rgba(255,255,255,0.08)" />
          <circle cx="105" cy="41" r="4" fill={accent} />
          <circle cx="115" cy="41" r="3" fill="#94a3b8" />
          <circle cx="105" cy="51" r="3" fill="#64748b" />
          <rect x="108" y="138" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.4)" />
        </svg>
      );
    case 'tablet':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="74" ry="8" fill="rgba(11,31,58,0.14)" />
          <rect x="46" y="28" width="148" height="114" rx="10" fill={secondary} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          <rect x="53" y="35" width="134" height="100" rx="6" fill="#0b1f3a" />
          <rect x="64" y="48" width="56" height="44" rx="4" fill={accent} opacity="0.88" />
          <rect x="128" y="48" width="48" height="20" rx="3" fill="#1e3a5f" />
          <rect x="128" y="74" width="48" height="18" rx="3" fill="#334155" />
          <rect x="64" y="100" width="112" height="22" rx="3" fill="rgba(255,255,255,0.08)" />
          <line x1="176" y1="146" x2="206" y2="112" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="82" ry="8" fill="rgba(11,31,58,0.16)" />
          <rect x="52" y="32" width="136" height="88" rx="8" fill={secondary} stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <rect x="58" y="38" width="124" height="76" rx="4" fill="#0b1f3a" />
          <path d="M58 92 L120 56 L182 88 L182 114 L58 114 Z" fill={accent} opacity="0.22" />
          <circle cx="120" cy="74" r="14" fill={accent} opacity="0.8" />
          <path d="M32 122 H208 L196 140 H44 Z" fill={secondary} />
          <rect x="98" y="126" width="44" height="4" rx="2" fill="rgba(255,255,255,0.22)" />
        </svg>
      );
    case 'monitor':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="64" ry="7" fill="rgba(11,31,58,0.16)" />
          <rect x="111" y="114" width="18" height="34" fill="#334155" />
          <rect x="82" y="144" width="76" height="8" rx="4" fill={secondary} />
          <rect x="34" y="26" width="172" height="96" rx="6" fill={secondary} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <rect x="40" y="32" width="160" height="84" rx="3" fill="#081629" />
          <rect x="54" y="46" width="84" height="56" rx="3" fill="#132e54" />
          <rect x="146" y="46" width="40" height="24" rx="3" fill={accent} opacity="0.85" />
          <rect x="146" y="76" width="40" height="26" rx="3" fill="#1e293b" />
        </svg>
      );
    case 'controller':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.2)]" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="70" ry="9" fill="rgba(11,31,58,0.16)" />
          <path d="M62 66 C62 52 80 48 120 48 C160 48 178 52 178 66 L190 116 C194 134 172 142 160 128 L148 108 H92 L80 128 C68 142 46 134 50 116 Z" fill={secondary} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          <rect x="78" y="72" width="8" height="24" rx="2" fill="#e2e8f0" />
          <rect x="70" y="80" width="24" height="8" rx="2" fill="#e2e8f0" />
          <circle cx="152" cy="74" r="5" fill={accent} />
          <circle cx="164" cy="84" r="5" fill="#38bdf8" />
          <circle cx="140" cy="84" r="5" fill="#94a3b8" />
          <circle cx="152" cy="94" r="5" fill="#22c55e" />
          <circle cx="102" cy="98" r="10" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <circle cx="138" cy="98" r="10" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="138" rx="88" ry="9" fill="rgba(11,31,58,0.16)" />
          <polygon points="24,114 48,58 192,58 216,114" fill={secondary} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <rect x="30" y="114" width="180" height="14" rx="4" fill="#0b1f3a" />
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 10 }).map((__, c) => {
              const x = 52 + c * 13.8 - r * 2.4;
              const y = 66 + r * 11;
              const isAcc = (r === 0 && c === 0) || (r === 2 && c === 9);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={x}
                  y={y}
                  width="11"
                  height="8"
                  rx="2"
                  fill={isAcc ? accent : r === 3 && c > 2 && c < 7 ? '#334155' : '#cbd5e1'}
                />
              );
            })
          )}
        </svg>
      );
    case 'headphones':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="58" ry="8" fill="rgba(11,31,58,0.14)" />
          <path d="M68 100 C68 50 90 32 120 32 C150 32 172 50 172 100" fill="none" stroke={secondary} strokeWidth="12" strokeLinecap="round" />
          <path d="M84 42 C96 34 144 34 156 42" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <rect x="56" y="88" width="28" height="48" rx="14" fill={secondary} />
          <rect x="64" y="96" width="12" height="32" rx="6" fill={accent} />
          <rect x="156" y="88" width="28" height="48" rx="14" fill={secondary} />
          <rect x="164" y="96" width="12" height="32" rx="6" fill={accent} />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="54" ry="8" fill="rgba(11,31,58,0.16)" />
          <rect x="78" y="32" width="84" height="112" rx="18" fill={secondary} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          <circle cx="120" cy="70" r="18" fill="#0f172a" stroke={accent} strokeWidth="3" />
          <circle cx="120" cy="70" r="6" fill="#475569" />
          <circle cx="120" cy="116" r="22" fill="#0f172a" stroke="#475569" strokeWidth="3" />
          <circle cx="120" cy="116" r="8" fill={accent} opacity="0.8" />
        </svg>
      );
    case 'panjabi':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="46" ry="7" fill="rgba(11,31,58,0.12)" />
          <path d="M92 34 L62 54 L46 112 L68 118 L80 78 L80 148 H160 L160 78 L172 118 L194 112 L178 54 L148 34 L132 42 H108 Z" fill={secondary} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <rect x="116" y="42" width="8" height="44" rx="2" fill={accent} />
          <circle cx="120" cy="52" r="2" fill="#fff" />
          <circle cx="120" cy="64" r="2" fill="#fff" />
          <circle cx="120" cy="76" r="2" fill="#fff" />
        </svg>
      );
    case 'jacket':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="52" ry="7" fill="rgba(11,31,58,0.14)" />
          <path d="M88 30 L56 48 L44 126 L68 130 L78 80 L78 144 H162 L162 80 L172 130 L196 126 L184 48 L152 30 L132 44 H108 Z" fill={secondary} />
          <path d="M120 44 V144" stroke={accent} strokeWidth="3" />
          <rect x="90" y="96" width="18" height="24" rx="3" fill="rgba(255,255,255,0.12)" />
          <rect x="132" y="96" width="18" height="24" rx="3" fill="rgba(255,255,255,0.12)" />
        </svg>
      );
    case 'sneaker':
    case 'loafer':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="78" ry="9" fill="rgba(11,31,58,0.14)" />
          <path d="M44 114 C44 88 54 64 70 64 L96 86 C116 96 138 98 168 100 C188 102 198 112 198 124 V130 H44 Z" fill={secondary} />
          <path d="M42 126 H200 C200 135 194 140 184 140 H54 C46 140 42 134 42 126 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <path d="M74 102 Q112 120 156 108" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'watch':
    case 'smartband':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.2)]" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="40" ry="6" fill="rgba(11,31,58,0.14)" />
          <rect x="102" y="18" width="36" height="42" rx="6" fill={secondary} />
          <rect x="102" y="120" width="36" height="42" rx="6" fill={secondary} />
          <circle cx="120" cy="90" r="38" fill="#cbd5e1" stroke={secondary} strokeWidth="4" />
          <circle cx="120" cy="90" r="31" fill="#0b1f3a" />
          <line x1="120" y1="90" x2="120" y2="68" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
          <line x1="120" y1="90" x2="136" y2="96" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="120" y1="90" x2="106" y2="104" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="120" cy="90" r="3" fill={accent} />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="44" ry="7" fill="rgba(11,31,58,0.16)" />
          <ellipse cx="120" cy="148" rx="32" ry="8" fill={secondary} />
          <rect x="116" y="74" width="8" height="74" fill="#475569" />
          <polygon points="78,76 162,76 144,30 96,30" fill={accent} />
          <ellipse cx="120" cy="76" rx="42" ry="6" fill="#fef3c7" opacity="0.65" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="52" ry="8" fill="rgba(11,31,58,0.15)" />
          <rect x="78" y="34" width="84" height="114" rx="10" fill={secondary} />
          <rect x="86" y="46" width="68" height="28" rx="4" fill="#0b1f3a" />
          <circle cx="104" cy="60" r="4" fill={accent} />
          <circle cx="120" cy="60" r="4" fill="#94a3b8" />
          <circle cx="136" cy="60" r="4" fill="#94a3b8" />
          <rect x="96" y="108" width="48" height="32" rx="6" fill="#f8fafc" />
          <rect x="144" y="114" width="12" height="18" rx="4" fill="none" stroke="#f8fafc" strokeWidth="4" />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="52" ry="8" fill="rgba(11,31,58,0.15)" />
          <path d="M104 38 C104 22 136 22 136 38" fill="none" stroke={secondary} strokeWidth="7" strokeLinecap="round" />
          <rect x="76" y="40" width="88" height="108" rx="22" fill={secondary} />
          <rect x="86" y="92" width="68" height="44" rx="10" fill="#0b1f3a" opacity="0.55" />
          <line x1="94" y1="100" x2="146" y2="100" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'wallet':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="66" ry="8" fill="rgba(11,31,58,0.15)" />
          <rect x="54" y="54" width="132" height="82" rx="12" fill={secondary} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
          <path d="M142 84 H188 V108 H142 C135 108 130 102 130 96 C130 90 135 84 142 84 Z" fill={accent} />
          <circle cx="144" cy="96" r="4" fill="#fff" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="54" ry="8" fill="rgba(11,31,58,0.16)" />
          <rect x="74" y="28" width="96" height="120" rx="6" fill={secondary} />
          <rect x="74" y="28" width="16" height="120" rx="4" fill="#061121" />
          <rect x="102" y="48" width="52" height="8" rx="2" fill={accent} />
          <rect x="102" y="64" width="38" height="4" rx="2" fill="rgba(255,255,255,0.65)" />
          <rect x="102" y="104" width="52" height="24" rx="3" fill="rgba(255,255,255,0.14)" />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_12px_18px_rgba(11,31,58,0.16)]" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="62" ry="7" fill="rgba(11,31,58,0.14)" />
          <g transform="rotate(-32 120 92)">
            <rect x="52" y="80" width="124" height="18" rx="6" fill={secondary} />
            <rect x="116" y="78" width="14" height="22" rx="2" fill={accent} />
            <polygon points="176,80 198,89 176,98" fill="#cbd5e1" />
          </g>
        </svg>
      );
    case 'drone':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="68" ry="8" fill="rgba(11,31,58,0.12)" />
          <line x1="62" y1="62" x2="178" y2="112" stroke={secondary} strokeWidth="7" strokeLinecap="round" />
          <line x1="178" y1="62" x2="62" y2="112" stroke={secondary} strokeWidth="7" strokeLinecap="round" />
          <rect x="96" y="72" width="48" height="30" rx="10" fill={secondary} />
          <circle cx="120" cy="87" r="8" fill="#0b1f3a" stroke={accent} strokeWidth="3" />
          {[
            [62, 62],
            [178, 62],
            [62, 112],
            [178, 112],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <ellipse cx={cx} cy={cy - 8} rx="22" ry="4" fill="rgba(100,116,139,0.55)" />
              <circle cx={cx} cy={cy} r="6" fill={accent} />
            </g>
          ))}
        </svg>
      );
    case 'lego':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="66" ry="8" fill="rgba(11,31,58,0.14)" />
          <rect x="64" y="84" width="112" height="58" rx="6" fill={secondary} />
          <rect x="82" y="48" width="76" height="44" rx="6" fill={accent} />
          {[78, 102, 126, 150].map((x) => (
            <rect key={`b-${x}`} x={x} y="74" width="12" height="10" rx="2" fill={secondary} />
          ))}
          {[94, 118, 142].map((x) => (
            <rect key={`t-${x}`} x={x} y="38" width="12" height="10" rx="2" fill={accent} />
          ))}
        </svg>
      );
    case 'cricket':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="58" ry="8" fill="rgba(11,31,58,0.14)" />
          <g transform="rotate(-18 110 92)">
            <rect x="92" y="64" width="34" height="84" rx="5" fill="#e2b87d" stroke="#b6894b" strokeWidth="1.5" />
            <rect x="104" y="24" width="10" height="42" rx="4" fill={secondary} />
            <rect x="104" y="46" width="10" height="8" fill={accent} />
          </g>
          <circle cx="158" cy="126" r="18" fill={accent} />
          <path d="M144 118 Q158 126 172 134" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      );
    case 'bottle':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full drop-shadow-[0_14px_20px_rgba(11,31,58,0.18)]" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="34" ry="7" fill="rgba(11,31,58,0.15)" />
          <rect x="104" y="24" width="32" height="16" rx="4" fill="#0f172a" />
          <path d="M98 44 H142 L148 64 V138 C148 146 142 150 134 150 H106 C98 150 92 146 92 138 V64 Z" fill={secondary} />
          <rect x="92" y="88" width="56" height="12" fill={accent} />
        </svg>
      );
    default:
      return null;
  }
}

export const ProductVisual: React.FC<Props> = ({
  image,
  visual,
  alt,
  className = '',
  imgClassName = 'object-cover',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 dark:bg-[#132036] ${className}`}>
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full ${imgClassName} transition-transform duration-500`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${BG_CLASSES[visual.bgTone]} flex items-center justify-center p-4 ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="w-[88%] h-[88%] flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
        <RenderVector type={visual.type} accent={visual.accent} secondary={visual.secondary} />
      </div>
    </div>
  );
};
