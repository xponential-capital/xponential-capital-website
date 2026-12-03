import { X_STROKE_A, X_STROKE_B } from "./Logo";

/**
 * The home page's closing title. When its parent gets the class "is-on":
 * PONENTIAL and CAPITAL appear letter by letter; a beam of light cuts across the
 * screen and leaves the first stroke of the X behind it; the second stroke rises
 * from bottom left to top right; the star flashes in; then the tagline.
 */

// Stroke A runs from (16, 50) to (168, 258); stroke B from (1, 164) up to the star at (108, 12).
const A0 = [16.3, 50.5];
const A1 = [168, 258];
const B0 = [0.9, 163.8];
const B1 = [108.3, 12.1];
const angle = (p: number[], q: number[]) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
const len = (p: number[], q: number[]) => Math.hypot(q[0] - p[0], q[1] - p[1]);

const TOP = "PONENTIAL".split("");
const BOTTOM = "CAPITAL".split("");

export function LogoReveal({ tagline }: { tagline: string }) {
  const aAng = angle(A0, A1);
  const bAng = angle(B0, B1);
  const aLen = len(A0, A1) + 14;
  const bLen = len(B0, B1) + 14;
  return (
    <div className="logo-reveal">
      <h2 className="sr-only">Xponential Capital. {tagline}</h2>
      <svg className="lr-svg" viewBox="0 -12 610 277" overflow="visible" aria-hidden="true">
        <defs>
          <radialGradient id="lr-star-glow">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.3" stopColor="#fff4dc" stopOpacity="0.75" />
            <stop offset="1" stopColor="#f2c57c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lr-flare" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lr-flare-v" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="lr-mask-a" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="360">
            <g transform={`translate(${A0[0]} ${A0[1]}) rotate(${aAng})`}>
              <rect className="lr-wipe lr-wipe-a" x="-6" y="-26" width={aLen} height="52" fill="#fff" />
            </g>
          </mask>
          <mask id="lr-mask-b" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="360">
            <g transform={`translate(${B0[0]} ${B0[1]}) rotate(${bAng})`}>
              <rect className="lr-wipe lr-wipe-b" x="-6" y="-40" width={bLen} height="80" fill="#fff" />
            </g>
          </mask>
          <filter id="lr-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Beams: long lines along each stroke, far past the screen edges, with a bright travelling head */}
        <g transform={`translate(${A0[0]} ${A0[1]}) rotate(${aAng})`}>
          <line className="lr-beam lr-beam-a" x1="-1600" y1="0" x2="1900" y2="0" filter="url(#lr-glow)" />
        </g>
        <g transform={`translate(${B0[0]} ${B0[1]}) rotate(${bAng})`}>
          <line className="lr-beam lr-beam-b" x1="-1600" y1="0" x2="1900" y2="0" filter="url(#lr-glow)" />
        </g>

        <path className="lr-stroke" d={X_STROKE_A} mask="url(#lr-mask-a)" />
        <path className="lr-stroke" d={X_STROKE_B} mask="url(#lr-mask-b)" />

        <g className="lr-star">
          <circle cx="108" cy="12" r="15" fill="url(#lr-star-glow)" />
          <rect x="64" y="11" width="88" height="2" fill="url(#lr-flare)" />
          <rect x="107" y="-12" width="2" height="48" fill="url(#lr-flare-v)" opacity="0.75" />
          <circle cx="108" cy="12" r="2.8" fill="#fff" />
        </g>

        <text x="122" y="90" className="lr-text" fontSize="62" textLength="478" lengthAdjust="spacing">
          {TOP.map((c, i) => (
            <tspan key={i} className="lr-letter" style={{ animationDelay: `${0.15 + i * 0.075}s` }}>
              {c}
            </tspan>
          ))}
        </text>
        <text x="192" y="152" className="lr-text" fontSize="40" textLength="406" lengthAdjust="spacing">
          {BOTTOM.map((c, i) => (
            <tspan key={i} className="lr-letter" style={{ animationDelay: `${0.15 + (TOP.length + i) * 0.075}s` }}>
              {c}
            </tspan>
          ))}
        </text>
      </svg>
      <p className="lr-tag" aria-hidden="true">
        {tagline}
      </p>
      <p className="scroll-hint lr-hint">Scroll to explore</p>
    </div>
  );
}
