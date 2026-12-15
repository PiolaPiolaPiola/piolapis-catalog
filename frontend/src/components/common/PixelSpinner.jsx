// Spinner pixel art: ocho bloques en anillo que giran por pasos, con una estela que se desvanece.
// Usa el color que se le pasa (color de marca del modo actual).
const CELLS = [[7, 1], [11, 2], [13, 6], [11, 10], [7, 13], [3, 10], [1, 6], [3, 2]];
const TRAIL = [1, 0.8, 0.6, 0.45, 0.32, 0.22, 0.14, 0.08];

export function PixelSpinner({ size = 24, color = '#3D6200' }) {
  return (
    <svg role="img" aria-label="Cargando" viewBox="0 0 16 16" width={size} height={size}
      shapeRendering="crispEdges" style={{ display: 'block', flexShrink: 0 }}>
      <style>{`
        @keyframes pixel-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .pixel-spin { transform-origin: 8px 8px; animation: pixel-spin 0.9s steps(8) infinite; }
        @media (prefers-reduced-motion: reduce) { .pixel-spin { animation-duration: 2.4s; } }
      `}</style>
      <g className="pixel-spin">
        {CELLS.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="2" height="2" fill={color} opacity={TRAIL[i]} />
        ))}
      </g>
    </svg>
  );
}
