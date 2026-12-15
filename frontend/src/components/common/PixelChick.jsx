// Pollito pixel (16×16) de la referencia de diseño. Se usa como imagen por defecto en estados vacíos.
const PIXELS = [
  [7, 1, 2, 1, '#FACC15'], [6, 2, 4, 1, '#FACC15'], [5, 3, 6, 1, '#FACC15'], [4, 4, 8, 4, '#FACC15'], [5, 4, 2, 1, '#FEF08A'],
  [6, 5, 1, 2, '#0B0F0C'], [9, 5, 1, 2, '#0B0F0C'], [7, 6, 2, 1, '#FB923C'], [7, 7, 2, 1, '#EA580C'],
  [4, 8, 8, 1, '#FACC15'], [3, 9, 10, 2, '#FACC15'], [4, 11, 8, 1, '#FACC15'], [5, 12, 6, 1, '#EAB308'],
  [5, 13, 2, 1, '#F97316'], [4, 14, 3, 1, '#F97316'], [9, 13, 2, 1, '#F97316'], [9, 14, 3, 1, '#F97316'],
  [1, 6, 3, 1, '#84CC16'], [0, 7, 1, 3, '#84CC16'], [4, 7, 1, 3, '#A3E635'], [1, 10, 3, 1, '#84CC16'],
  [1, 7, 3, 3, '#BAE6FD'], [1, 7, 1, 1, '#FFFFFF'], [3, 11, 1, 1, '#64748B'], [4, 12, 1, 2, '#475569'],
];

export function PixelChick({ size = 64 }) {
  return (
    <svg role="img" aria-label="Pollito pixel" viewBox="0 0 16 16" width={size} height={size}
      shapeRendering="crispEdges" style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
      <style>{`
        @keyframes pixel-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1px); } }
        .pixel-chick { animation: pixel-bob 2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .pixel-chick { animation: none; } }
      `}</style>
      <g className="pixel-chick">
        {PIXELS.map(([x, y, w, h, fill], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
        ))}
      </g>
    </svg>
  );
}
