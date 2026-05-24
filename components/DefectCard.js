"use client";

const SEV = {
  Critical: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
  High:     { color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
  Medium:   { color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  Low:      { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
};

const SEV_ICON = {
  Critical: "⛔", High: "🔴", Medium: "🟡", Low: "🟢"
};

export default function DefectCard({ defect, index }) {
  const sev = SEV[defect.severity] || { color: "#71717a", bg: "#fafafa", border: "#e4e4e7" };

  return (
    <div style={{
      background: "#ffffff",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-md)",
      overflow: "hidden",
      marginBottom: 8,
      animation: `fadein 0.3s ease ${index * 0.06}s both`,
      boxShadow: "var(--shadow-sm)",
    }}>
      <div style={{ height: 3, background: sev.color, opacity: 0.7 }} />
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 14 }}>{SEV_ICON[defect.severity]}</span>
            <span style={{ fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, color: "var(--text-primary)" }}>
              {defect.type}
            </span>
          </div>
          <span style={{
            fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: 0.5,
            padding: "3px 9px", borderRadius: 20,
            background: sev.bg, color: sev.color,
            border: `1px solid ${sev.border}`,
            fontWeight: 500, whiteSpace: "nowrap", marginLeft: 8,
          }}>
            {defect.severity}
          </span>
        </div>

        <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 8 }}>
          {defect.description}
        </p>

        {defect.location && (
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 8 }}>
            <span style={{ fontSize: 11 }}>📍</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>{defect.location}</span>
          </div>
        )}

        {defect.action && (
          <div style={{ padding: "8px 12px", background: "var(--brand-bg)", border: "1px solid var(--brand-border)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "flex-start", gap: 8 }}>
            <span style={{ fontSize: 12, color: "var(--brand)", marginTop: 1, flexShrink: 0 }}>→</span>
            <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--brand-dim)", lineHeight: 1.5 }}>{defect.action}</span>
          </div>
        )}
      </div>
    </div>
  );
}