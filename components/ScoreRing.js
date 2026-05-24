"use client";

export default function ScoreRing({ score }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const color =
    score >= 80 ? "#00e5a0" :
    score >= 60 ? "#f5c518" :
    score >= 40 ? "#ff8800" : "#ff3b3b";
  const dash = (score / 100) * circ;

  return (
    <div style={{ position: "relative", width: 100, height: 100, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <svg width="100" height="100" style={{ position: "absolute" }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1a2a3a" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ filter: `drop-shadow(0 0 8px ${color})`, transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, color, fontWeight: 700, lineHeight: 1 }}>{score}</div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 9, color: "#556677", letterSpacing: 1.5, marginTop: 2 }}>HEALTH</div>
      </div>
    </div>
  );
}
