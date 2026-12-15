/**
 * Pollito del logo, en SVG para poder animar el ala.
 * El ala aletea suave y el cuerpo sube y baja; con "reduce motion" queda quieto.
 */
export function ChickMascot({ size = 36 }) {
  return (
    <svg
      role="img"
      aria-label="Pollito de PiolAPIs"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{ display: 'block', flexShrink: 0, overflow: 'visible' }}
    >
      <style>{`
        @keyframes chick-bob { 0%, 100% { transform: translateY(0) rotate(0deg); } 25% { transform: translateY(-5px) rotate(-4deg); } 50% { transform: translateY(0) rotate(0deg); } 75% { transform: translateY(-5px) rotate(4deg); } }
        @keyframes chick-flap { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(30deg); } }
        .chick-body { transform-origin: 32px 54px; animation: chick-bob 1.1s ease-in-out infinite; }
        .chick-wing { transform-origin: 24px 36px; animation: chick-flap 0.55s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .chick-body, .chick-wing { animation: none; } }
      `}</style>
      <g className="chick-body">
        <ellipse cx="32" cy="38" rx="19" ry="16" fill="#FFD54A" stroke="#E0A800" strokeWidth="2" />
        <circle cx="34" cy="22" r="12" fill="#FFD54A" stroke="#E0A800" strokeWidth="2" />
        <circle cx="38" cy="20" r="2.3" fill="#1d2a0a" />
        <path d="M44 23 L53 26 L44 29 Z" fill="#FF8A1F" />
        <path className="chick-wing" d="M22 34 Q9 36 13 49 Q22 45 27 41 Z" fill="#FFC21A" stroke="#E0A800" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M26 52 L26 58 M38 52 L38 58" stroke="#FF8A1F" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 58 L30 58 M34 58 L42 58" stroke="#FF8A1F" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
