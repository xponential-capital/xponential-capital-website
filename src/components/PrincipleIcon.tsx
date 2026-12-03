/** Thin gold line icons for the How We Invest principles. */
export function PrincipleIcon({ name }: { name?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className="principle-icon" viewBox="0 0 64 64" aria-hidden="true">
      {name === "compass" ? (
        <>
          <circle cx="32" cy="32" r="24" {...common} />
          <circle cx="32" cy="32" r="18" {...common} opacity="0.4" />
          <path d="M32 14 L37 32 L32 50 L27 32 Z" {...common} />
          <circle cx="32" cy="32" r="2.2" fill="currentColor" />
        </>
      ) : name === "tree" ? (
        <>
          <path d="M32 56 V30" {...common} />
          <path d="M32 40 L22 32 M32 34 L42 26 M32 46 L42 40" {...common} />
          <circle cx="32" cy="22" r="14" {...common} opacity="0.55" />
          <path d="M14 56 H50" {...common} opacity="0.5" />
        </>
      ) : (
        <>
          <path d="M8 56 H56 M8 56 V8" {...common} opacity="0.45" />
          <path d="M10 54 C 26 53, 38 46, 46 30 S 52 12, 54 10" {...common} />
          <circle cx="54" cy="10" r="3" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
