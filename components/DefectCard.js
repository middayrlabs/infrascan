"use client";

const SEV = {
  Critical: { color: "#dc2626", badge: "#fef2f2", border: "#fecaca" },
  High:     { color: "#ea580c", badge: "#fff7ed", border: "#fed7aa" },
  Medium:   { color: "#ca8a04", badge: "#fefce8", border: "#fef08a" },
  Low:      { color: "#16a34a", badge: "#f0fdf4", border: "#bbf7d0" },
};

export default function DefectCard({ defect, index }) {
  const sev = SEV[defect.severity] || { color: "#6b7280", badge: "#f9fafb", border: "#e5e7eb" };

  return (
    <div style={{
      background: sev.badge,
      border: `1px solid ${sev.border}`,
      borderLeft: `3px solid ${sev.color}`,
      borderRadius: 8,
      padding: "14px 16px",
      marginBottom: 10,
      animation: `fadein 0.35s ease ${index * 0.08}s both`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15, color: "#111827" }}>
          {defect.type}
        </span>
        <span style={{
          fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: 1,
          padding: "2px 7px", borderRadius: 3,
          background: `${sev.color}18`, color: sev.color,
          border: `1px solid ${sev.color}44`,
          textTransform: "uppercase", whiteSpace: "nowrap", marginLeft: 8,
        }}>
          {defect.severity}
        </span>
      </div>
      <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#374151", lineHeight: 1.6, marginBottom: defect.location ? 6 : 0 }}>
        {defect.description}
      </p>
      {defect.location && (
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#6b7280", marginBottom: defect.action ? 8 : 0 }}>
          LOC: {defect.location}
        </div>
      )}
      {defect.action && (
        <div style={{ padding: "6px 10px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 6, marginTop: 6 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#059669" }}>→ </span>
          <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "#374151" }}>{defect.action}</span>
        </div>
      )}
    </div>
  );
}