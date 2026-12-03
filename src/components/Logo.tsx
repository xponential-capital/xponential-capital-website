type Props = { className?: string; title?: string };

/** The X: a straight stroke from top left to bottom right ... */
export const X_STROKE_A =
  "M16.3 50.5 L17.6 53.6 L19.2 56.6 L21.0 59.6 L22.9 62.6 L24.9 65.7 L27.1 68.8 L29.3 71.9 L31.7 75.0 L34.0 78.3 L36.4 81.6 L38.8 84.9 L41.3 88.3 L43.8 91.8 L46.4 95.3 L48.9 98.8 L51.5 102.4 L54.2 106.1 L56.8 109.7 L59.5 113.4 L62.2 117.2 L65.0 121.0 L67.7 124.7 L70.5 128.6 L73.3 132.4 L76.1 136.3 L78.9 140.1 L81.7 144.0 L84.5 147.9 L87.3 151.8 L90.2 155.7 L93.0 159.6 L95.8 163.5 L98.6 167.4 L101.4 171.3 L104.2 175.1 L107.0 179.0 L109.8 182.8 L112.6 186.7 L115.3 190.5 L118.1 194.2 L120.8 198.0 L123.5 201.7 L126.1 205.3 L128.8 209.0 L131.4 212.6 L133.9 216.1 L136.5 219.6 L139.0 223.1 L141.5 226.5 L143.9 229.9 L146.3 233.1 L148.7 236.4 L151.0 239.5 L153.2 242.7 L155.4 245.7 L157.8 248.5 L160.1 251.2 L162.4 253.9 L164.7 256.3 L167.3 258.5 L168.7 257.5 L167.4 254.4 L165.8 251.4 L164.0 248.4 L162.1 245.4 L160.1 242.3 L157.9 239.2 L155.7 236.1 L153.3 233.0 L151.0 229.7 L148.6 226.4 L146.2 223.1 L143.7 219.7 L141.2 216.2 L138.6 212.7 L136.1 209.2 L133.5 205.6 L130.8 201.9 L128.2 198.3 L125.5 194.6 L122.8 190.8 L120.0 187.0 L117.3 183.3 L114.5 179.4 L111.7 175.6 L108.9 171.7 L106.1 167.9 L103.3 164.0 L100.5 160.1 L97.7 156.2 L94.8 152.3 L92.0 148.4 L89.2 144.5 L86.4 140.6 L83.6 136.7 L80.8 132.9 L78.0 129.0 L75.2 125.2 L72.4 121.3 L69.7 117.5 L66.9 113.8 L64.2 110.0 L61.5 106.3 L58.9 102.7 L56.2 99.0 L53.6 95.4 L51.1 91.9 L48.5 88.4 L46.0 84.9 L43.5 81.5 L41.1 78.1 L38.7 74.9 L36.3 71.6 L34.0 68.5 L31.8 65.3 L29.6 62.3 L27.2 59.5 L24.9 56.8 L22.6 54.1 L20.3 51.7 L17.7 49.5 Z";
/** ... crossed by a rising swoosh from bottom left to the star at top right. */
export const X_STROKE_B =
  "M7.1 170.2 L8.9 168.4 L10.7 166.5 L12.5 164.6 L14.4 162.6 L16.2 160.6 L18.0 158.6 L19.9 156.5 L21.7 154.4 L23.6 152.3 L25.5 150.1 L27.3 147.9 L29.2 145.7 L31.1 143.4 L32.9 141.1 L34.8 138.7 L36.7 136.4 L38.6 134.0 L40.5 131.6 L42.3 129.1 L44.2 126.6 L46.1 124.1 L48.0 121.6 L49.8 119.0 L51.7 116.4 L53.5 113.8 L55.4 111.1 L57.2 108.5 L59.0 105.8 L60.9 103.1 L62.7 100.4 L64.5 97.6 L66.3 94.8 L68.0 92.1 L69.8 89.3 L71.5 86.4 L73.3 83.6 L75.0 80.7 L76.7 77.9 L78.4 75.0 L80.0 72.1 L81.7 69.2 L83.3 66.2 L84.9 63.3 L86.5 60.3 L88.1 57.4 L89.6 54.4 L91.1 51.4 L92.6 48.4 L94.1 45.4 L95.5 42.4 L97.0 39.4 L98.4 36.4 L99.7 33.4 L101.0 30.4 L102.3 27.3 L103.6 24.3 L104.8 21.2 L106.0 18.2 L107.2 15.2 L108.3 12.1 L107.7 11.9 L106.4 14.8 L105.0 17.8 L103.7 20.7 L102.3 23.7 L100.9 26.7 L99.4 29.6 L97.9 32.5 L96.4 35.5 L94.9 38.4 L93.4 41.3 L91.8 44.3 L90.2 47.2 L88.6 50.1 L87.0 53.0 L85.3 55.8 L83.6 58.7 L81.9 61.6 L80.2 64.4 L78.5 67.3 L76.7 70.1 L74.9 72.9 L73.1 75.7 L71.3 78.4 L69.5 81.2 L67.7 83.9 L65.8 86.7 L64.0 89.4 L62.1 92.1 L60.2 94.7 L58.3 97.4 L56.4 100.0 L54.5 102.6 L52.6 105.2 L50.7 107.8 L48.8 110.3 L46.8 112.8 L44.9 115.3 L42.9 117.7 L41.0 120.2 L39.0 122.6 L37.1 125.0 L35.1 127.3 L33.2 129.6 L31.3 131.9 L29.3 134.2 L27.4 136.4 L25.4 138.6 L23.5 140.7 L21.6 142.9 L19.6 144.9 L17.7 147.0 L15.8 149.0 L13.9 151.0 L12.0 152.9 L10.1 154.8 L8.2 156.7 L6.4 158.5 L4.5 160.3 L2.7 162.1 L0.9 163.8 Z";

/**
 * Xponential Capital wordmark, redrawn from the original: a straight stroke crossed by a
 * rising, tapering swoosh that ends in a glowing star, then PONENTIAL / CAPITAL.
 */
export function Logo({ className, title = "Xponential Capital" }: Props) {
  return (
    <svg className={className} viewBox="0 -12 610 277" overflow="visible" role="img" aria-label={title}>
      <defs>
        <radialGradient id="xpc-star-glow">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.3" stopColor="#fff4dc" stopOpacity="0.7" />
          <stop offset="1" stopColor="#f2c57c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xpc-flare-v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="xpc-flare" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={X_STROKE_A} fill="currentColor" />
      <path d={X_STROKE_B} fill="currentColor" />
      <g className="logo-star">
        <circle cx="108" cy="12" r="13" fill="url(#xpc-star-glow)" />
        <rect x="68" y="11" width="80" height="2" fill="url(#xpc-flare)" />
        <rect x="107" y="-8" width="2" height="40" fill="url(#xpc-flare-v)" opacity="0.7" />
        <circle cx="108" cy="12" r="2.6" fill="#fff" />
      </g>
      <text x="122" y="90" fill="currentColor" fontFamily="var(--font-sans)" fontSize="62" fontWeight="400" textLength="478" lengthAdjust="spacing">
        PONENTIAL
      </text>
      <text x="192" y="152" fill="currentColor" fontFamily="var(--font-sans)" fontSize="40" fontWeight="400" textLength="406" lengthAdjust="spacing">
        CAPITAL
      </text>
    </svg>
  );
}
