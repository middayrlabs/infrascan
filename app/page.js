"use client";

import { useState, useRef, useCallback } from "react";
import ScoreRing from "../components/ScoreRing";
import DefectCard from "../components/DefectCard";

const INFRA_TYPES = [
  { id: "Road / Highway",       label: "Road",       icon: "🛣️", desc: "Highways, streets, pavements" },
  { id: "Bridge / Overpass",    label: "Bridge",     icon: "🌉", desc: "Spans, girders, decks" },
  { id: "Power Line / Tower",   label: "Power Line", icon: "⚡", desc: "Towers, conductors, insulators" },
  { id: "Railway Track",        label: "Railway",    icon: "🚂", desc: "Rails, sleepers, ballast" },
  { id: "Building / Structure", label: "Building",   icon: "🏗️", desc: "Facades, columns, slabs" },
];

const COND_COLOR = {
  Excellent: "#16a34a", Good: "#22c55e", Fair: "#d97706", Poor: "#ea580c", Critical: "#dc2626"
};
const URGENCY_COLOR = {
  Emergency: "#dc2626", Urgent: "#ea580c", Scheduled: "#d97706", Routine: "#16a34a"
};
const URGENCY_BG = {
  Emergency: "#fef2f2", Urgent: "#fff7ed", Scheduled: "#fffbeb", Routine: "#f0fdf4"
};

export default function Home() {
  const [infraType, setInfraType]     = useState("Road / Highway");
  const [imageB64, setImageB64]       = useState(null);
  const [mimeType, setMimeType]       = useState("image/jpeg");
  const [imgURL, setImgURL]           = useState(null);
  const [dragging, setDragging]       = useState(false);
  const [loading, setLoading]         = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [result, setResult]           = useState(null);
  const [error, setError]             = useState(null);
  const fileRef = useRef();

  const loadFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setResult(null); setError(null); setCompressing(true);
    setMimeType("image/jpeg");
    setImgURL(URL.createObjectURL(file));
    const img = new Image();
    img.onload = () => {
      const MAX = 1024;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round((height * MAX) / width); width = MAX; }
        else { width = Math.round((width * MAX) / height); height = MAX; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      setImageB64(canvas.toDataURL("image/jpeg", 0.85).split(",")[1]);
      setCompressing(false);
    };
    img.src = URL.createObjectURL(file);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    loadFile(e.dataTransfer.files[0]);
  }, [loadFile]);

  const analyze = async () => {
    if (!imageB64) return;
    setLoading(true); setResult(null); setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: imageB64, mimeType, infraType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);
    } catch (e) {
      setError(e.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    if (!result) return;
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
    const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const reportId = `ISR-${Date.now().toString().slice(-8)}`;
    const sevColor = { Critical: "#dc2626", High: "#ea580c", Medium: "#d97706", Low: "#16a34a" };
    const condBg = { Excellent: "#dcfce7", Good: "#d1fae5", Fair: "#fef9c3", Poor: "#ffedd5", Critical: "#fee2e2" };
    const condFg = { Excellent: "#166534", Good: "#065f46", Fair: "#854d0e", Poor: "#9a3412", Critical: "#991b1b" };
    const scoreColor = result.health_score >= 80 ? "#16a34a" : result.health_score >= 60 ? "#d97706" : result.health_score >= 40 ? "#ea580c" : "#dc2626";

    const defectsHTML = (result.defects || []).map((d, i) => `
      <tr style="background:${i % 2 === 0 ? "#f9fafb" : "#fff"}">
        <td style="padding:10px 14px;border:1px solid #e5e7eb;font-weight:600;color:#111">${d.type}</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;text-align:center">
          <span style="background:${sevColor[d.severity]}15;color:${sevColor[d.severity]};border:1px solid ${sevColor[d.severity]}30;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600">${d.severity}</span>
        </td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;color:#374151;font-size:13px">${d.description}</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;color:#6b7280;font-size:12px">${d.location || "—"}</td>
        <td style="padding:10px 14px;border:1px solid #e5e7eb;color:#374151;font-size:13px">${d.action || "—"}</td>
      </tr>`).join("");

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<title>InfraScan Report ${reportId}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#111;background:#fff;font-size:14px}
  @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.no-print{display:none}}
  .wrap{max-width:900px;margin:0 auto;padding:40px}
  .header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:24px;border-bottom:2px solid #16a34a;margin-bottom:32px}
  .logo{font-size:26px;font-weight:900;letter-spacing:2px;color:#111}.logo span{color:#16a34a}
  .logo-sub{font-size:10px;color:#6b7280;letter-spacing:2px;margin-top:4px;text-transform:uppercase}
  .meta{text-align:right;font-size:12px;color:#6b7280;line-height:1.9}
  .report-id{font-size:15px;font-weight:700;color:#16a34a}
  .section{margin-bottom:28px}
  .section-label{font-size:11px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#9ca3af;margin-bottom:12px}
  .score-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
  .score-box{background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:20px;text-align:center}
  .score-num{font-size:40px;font-weight:900;color:${scoreColor};line-height:1}
  .score-sub{font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-top:6px}
  .badge{display:inline-block;background:${condBg[result.overall_condition] || "#f3f4f6"};color:${condFg[result.overall_condition] || "#374151"};border-radius:8px;padding:8px 18px;font-size:20px;font-weight:800}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .info-box{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px 16px}
  .info-label{font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
  .info-value{font-size:14px;font-weight:600;color:#111}
  .summary-box{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:18px 20px;line-height:1.75;color:#374151}
  .priority-box{background:#fff7ed;border-left:4px solid #ea580c;border-radius:8px;padding:16px 18px}
  .priority-label{font-size:11px;font-weight:700;color:#9a3412;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px}
  .priority-text{color:#374151;line-height:1.6;font-weight:500}
  table{width:100%;border-collapse:collapse}
  th{background:#16a34a;color:#fff;padding:11px 14px;text-align:left;font-size:11px;letter-spacing:1px;text-transform:uppercase}
  .notes-box{background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:16px 20px;line-height:1.75;color:#374151}
  .sig-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;margin-top:8px}
  .sig-box{border-top:1.5px solid #111;padding-top:10px}
  .sig-label{font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px}
  .footer{margin-top:40px;padding-top:18px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;font-size:11px;color:#9ca3af}
  .print-btn{position:fixed;bottom:24px;right:24px;background:#16a34a;color:#fff;border:none;border-radius:8px;padding:12px 22px;font-size:14px;font-weight:600;cursor:pointer}
</style></head>
<body><div class="wrap">
  <div class="header">
    <div><div class="logo">INFRA<span>SCAN</span></div><div class="logo-sub">AI Infrastructure Inspection System</div></div>
    <div class="meta"><div class="report-id">${reportId}</div><div>${dateStr} · ${timeStr}</div><div>${infraType}</div></div>
  </div>
  <div class="section">
    <div class="section-label">Inspection Summary</div>
    <div class="score-grid">
      <div class="score-box"><div class="score-num">${result.health_score}</div><div class="score-sub">Health Score / 100</div></div>
      <div class="score-box" style="display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="section-label" style="margin-bottom:8px">Condition</div><div class="badge">${result.overall_condition}</div></div>
      <div class="score-box"><div class="score-num" style="color:#ea580c;font-size:32px">${result.defects?.length || 0}</div><div class="score-sub">Defects Found</div></div>
    </div>
  </div>
  <div class="section">
    <div class="section-label">Inspection Details</div>
    <div class="info-grid">
      <div class="info-box"><div class="info-label">Infrastructure Type</div><div class="info-value">${infraType}</div></div>
      <div class="info-box"><div class="info-label">Estimated Risk</div><div class="info-value">${result.estimated_risk || "—"}</div></div>
      <div class="info-box"><div class="info-label">Maintenance Urgency</div><div class="info-value">${result.maintenance_urgency || "—"}</div></div>
      <div class="info-box"><div class="info-label">Inspection Date</div><div class="info-value">${dateStr}</div></div>
    </div>
  </div>
  <div class="section"><div class="section-label">Executive Summary</div><div class="summary-box">${result.summary}</div></div>
  ${result.priority_action ? `<div class="section"><div class="section-label">Priority Action</div><div class="priority-box"><div class="priority-label">🚨 Immediate Action Required</div><div class="priority-text">${result.priority_action}</div></div></div>` : ""}
  ${result.defects?.length > 0 ? `<div class="section"><div class="section-label">Detected Defects (${result.defects.length})</div><table><thead><tr><th>Defect</th><th style="width:90px;text-align:center">Severity</th><th>Description</th><th style="width:110px">Location</th><th>Action</th></tr></thead><tbody>${defectsHTML}</tbody></table></div>` : `<div class="section"><div class="section-label">Defects</div><div class="summary-box" style="color:#16a34a;font-weight:600">✅ No significant defects detected.</div></div>`}
  ${result.inspection_notes ? `<div class="section"><div class="section-label">Inspection Notes</div><div class="notes-box">${result.inspection_notes}</div></div>` : ""}
  <div class="section" style="margin-top:48px">
    <div class="section-label">Authorization & Signatures</div>
    <div class="sig-grid">
      <div class="sig-box"><div class="sig-label">Inspecting Engineer</div><div style="margin-top:32px;font-weight:600">____________________</div><div class="sig-label" style="margin-top:6px">Name / Designation</div></div>
      <div class="sig-box"><div class="sig-label">Reviewing Officer</div><div style="margin-top:32px;font-weight:600">____________________</div><div class="sig-label" style="margin-top:6px">Name / Designation</div></div>
      <div class="sig-box"><div class="sig-label">Date & Official Seal</div><div style="margin-top:32px;font-weight:600">____________________</div><div class="sig-label" style="margin-top:6px">Stamp</div></div>
    </div>
  </div>
  <div class="footer"><div>© 2026 InfraScan · ${reportId}</div><div>Auto-generated. Verify with a certified engineer before action.</div><div>🇮🇳 Made in India</div></div>
</div>
<button class="print-btn no-print" onclick="window.print()">🖨️ Save as PDF</button>
</body></html>`;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
  };

  const condColor = result ? (COND_COLOR[result.overall_condition] || "#16a34a") : "#16a34a";
  const urgColor  = result ? (URGENCY_COLOR[result.maintenance_urgency] || "#16a34a") : "#16a34a";
  const urgBg     = result ? (URGENCY_BG[result.maintenance_urgency] || "#f0fdf4") : "#f0fdf4";
  const isReady   = imageB64 && !compressing && !loading;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)" }}>

      {/* HEADER */}
      <header style={{ background: "#ffffff", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 0 var(--border)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#16a34a,#22c55e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🔍</div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 17, letterSpacing: 1, color: "var(--text-primary)" }}>
              Infra<span style={{ color: "var(--brand)" }}>Scan</span>
            </span>
            <span style={{ marginLeft: 4, background: "var(--brand-bg)", color: "var(--brand)", border: "1px solid var(--brand-border)", borderRadius: 20, padding: "2px 8px", fontSize: 10, fontFamily: "var(--font-mono)", fontWeight: 500 }}>AI</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Infrastructure Defect Detection</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--brand-bg)", border: "1px solid var(--brand-border)", borderRadius: 20, padding: "5px 12px" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--brand)", animation: "pulse 2s infinite" }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--brand)", fontWeight: 500 }}>Online</span>
            </div>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 32px" }}>

        {/* HERO */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ height: 1, width: 32, background: "var(--brand)" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--brand)", letterSpacing: 2, textTransform: "uppercase" }}>Drone Image Analysis</span>
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,44px)", color: "var(--text-primary)", lineHeight: 1.1, letterSpacing: -0.5 }}>
            AI-Powered Defect Detection<br />
            <span style={{ color: "var(--brand)" }}>for Indian Infrastructure</span>
          </h1>
          <p style={{ marginTop: 12, fontSize: 15, color: "var(--text-secondary)", maxWidth: 500, lineHeight: 1.7 }}>
            Upload aerial imagery to automatically detect structural defects, assess severity, and generate engineer-ready reports.
          </p>
        </div>

        {/* GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 24, alignItems: "start" }}>

          {/* LEFT */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Type Selector */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 20, boxShadow: "var(--shadow-sm)" }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)", marginBottom: 14 }}>Infrastructure Type</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {INFRA_TYPES.map(t => (
                  <button key={t.id} onClick={() => setInfraType(t.id)} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 14px", borderRadius: "var(--radius-md)",
                    border: `1px solid ${infraType === t.id ? "var(--brand)" : "var(--border)"}`,
                    background: infraType === t.id ? "var(--brand-bg)" : "transparent",
                    cursor: "pointer", transition: "all 0.15s", textAlign: "left",
                    boxShadow: infraType === t.id ? "0 0 0 3px #16a34a15" : "none",
                  }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{t.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: infraType === t.id ? "var(--brand-dim)" : "var(--text-primary)" }}>{t.label}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>{t.desc}</div>
                    </div>
                    {infraType === t.id && (
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 20, boxShadow: "var(--shadow-sm)" }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)", marginBottom: 14 }}>
                Upload Image
                <span style={{ marginLeft: 8, fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", fontWeight: 400 }}>auto-compressed</span>
              </div>
              <div
                onClick={() => !imgURL && fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                style={{
                  border: `2px dashed ${dragging ? "var(--brand)" : imgURL ? "var(--border)" : "var(--border-strong)"}`,
                  borderRadius: "var(--radius-md)", background: dragging ? "var(--brand-bg)" : "var(--bg-muted)",
                  cursor: imgURL ? "default" : "pointer", overflow: "hidden", position: "relative",
                  transition: "all 0.15s", minHeight: imgURL ? "auto" : 160,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                }}>
                {imgURL ? (
                  <div style={{ width: "100%", position: "relative" }}>
                    <img src={imgURL} alt="uploaded" style={{ width: "100%", display: "block", maxHeight: 240, objectFit: "cover", borderRadius: 6 }} />
                    {(loading || compressing) && (
                      <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.92)", borderRadius: 6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                        <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 6 }}>
                          <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "linear-gradient(90deg,transparent,var(--brand),transparent)", animation: "scan 1.8s linear infinite" }} />
                        </div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--brand)", letterSpacing: 1, zIndex: 2 }}>
                          {compressing ? "Optimising image…" : "Analysing…"}
                        </div>
                      </div>
                    )}
                    <button onClick={e => { e.stopPropagation(); setImageB64(null); setImgURL(null); setResult(null); setError(null); }}
                      style={{ position: "absolute", top: 8, right: 8, background: "rgba(255,255,255,0.95)", border: "1px solid var(--border-strong)", color: "var(--text-secondary)", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontWeight: 500 }}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <div style={{ padding: "32px 20px", textAlign: "center" }}>
                    <div style={{ width: 48, height: 48, borderRadius: "var(--radius-md)", background: "var(--bg-card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 22 }}>📡</div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text-secondary)", marginBottom: 6 }}>Drop image here</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>or click to browse · JPG, PNG, WEBP</div>
                    <div style={{ marginTop: 12, display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
                      {["Aerial", "Drone", "Satellite", "Close-up"].map(tag => (
                        <span key={tag} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 20, padding: "2px 10px", fontSize: 11, color: "var(--text-muted)" }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => loadFile(e.target.files[0])} />
            </div>

            {/* Analyse Button */}
            <button onClick={analyze} disabled={!isReady} style={{
              width: "100%", padding: "14px 20px",
              background: isReady ? "var(--brand)" : "var(--bg-muted)",
              color: isReady ? "#ffffff" : "var(--text-muted)",
              border: `1px solid ${isReady ? "var(--brand-dim)" : "var(--border)"}`,
              borderRadius: "var(--radius-md)",
              fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15,
              cursor: isReady ? "pointer" : "not-allowed", transition: "all 0.2s",
              boxShadow: isReady ? "0 4px 14px #16a34a33" : "none",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              {loading ? (
                <><div style={{ width: 16, height: 16, border: "2px solid #ffffff44", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Analysing image…</>
              ) : compressing ? "⟳ Optimising…" : "⚡ Run Defect Analysis"}
            </button>

            {error && (
              <div style={{ padding: "12px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "var(--radius-md)", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>⚠️</span>
                <span style={{ fontSize: 13, color: "#dc2626", lineHeight: 1.5 }}>{error}</span>
              </div>
            )}
          </div>

          {/* RIGHT */}
          <div>
            {!result && !loading && (
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", minHeight: 480, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-sm)" }}>
                <div style={{ textAlign: "center", padding: 40 }}>
                  <div style={{ width: 64, height: 64, borderRadius: "var(--radius-lg)", background: "var(--bg-muted)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 28 }}>🏗️</div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-secondary)", marginBottom: 8 }}>No analysis yet</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 260, lineHeight: 1.6 }}>Upload a drone image and click Run Analysis to detect defects</div>
                  <div style={{ marginTop: 24, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                    {["Crack Detection", "Corrosion", "Spalling", "Pothole Mapping"].map(f => (
                      <span key={f} style={{ background: "var(--brand-bg)", border: "1px solid var(--brand-border)", borderRadius: 20, padding: "4px 12px", fontSize: 12, color: "var(--brand-dim)" }}>{f}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {loading && !result && (
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", minHeight: 480, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: "var(--shadow-sm)" }}>
                <div style={{ width: 44, height: 44, border: "3px solid var(--border)", borderTop: "3px solid var(--brand)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)", marginBottom: 6 }}>Analysing structure<span style={{ animation: "blink 1s step-end infinite" }}>…</span></div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Detecting defects and assessing severity</div>
                </div>
              </div>
            )}

            {result && !loading && (
              <div className="animate-fadein" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                {/* Score */}
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
                    <ScoreRing score={result.health_score} />
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ padding: "8px 14px", background: "var(--bg-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 3 }}>Risk</div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>{result.estimated_risk}</div>
                      </div>
                      <div style={{ padding: "8px 14px", background: urgBg, border: `1px solid ${urgColor}30`, borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: urgColor, letterSpacing: 1, textTransform: "uppercase", marginBottom: 3, opacity: 0.7 }}>Urgency</div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: urgColor }}>{result.maintenance_urgency}</div>
                      </div>
                      <div style={{ padding: "8px 14px", background: "var(--bg-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", textAlign: "center" }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 3 }}>Defects</div>
                        <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 18, color: result.defects?.length > 0 ? "#ea580c" : "var(--brand)" }}>{result.defects?.length || 0}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 4, height: 16, background: "var(--brand)", borderRadius: 2, display: "inline-block" }} />
                    Executive Summary
                  </div>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.75 }}>{result.summary}</p>
                </div>

                {/* Priority */}
                {result.priority_action && (
                  <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderLeft: "4px solid #ea580c", borderRadius: "var(--radius-lg)", padding: 20, display: "flex", gap: 14 }}>
                    <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>🚨</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12, color: "#9a3412", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>Priority Action</div>
                      <div style={{ fontSize: 14, color: "#7c2d12", lineHeight: 1.6 }}>{result.priority_action}</div>
                    </div>
                  </div>
                )}

                {/* Defects */}
                {result.defects?.length > 0 && (
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 4, height: 16, background: "#ea580c", borderRadius: 2, display: "inline-block" }} />
                      Detected Defects
                      <span style={{ background: "#fff7ed", color: "#ea580c", border: "1px solid #fed7aa", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 600 }}>{result.defects.length}</span>
                    </div>
                    {result.defects.map((d, i) => <DefectCard key={i} defect={d} index={i} />)}
                  </div>
                )}

                {/* Notes */}
                {result.inspection_notes && (
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 4, height: 16, background: "var(--text-muted)", borderRadius: 2, display: "inline-block" }} />
                      Inspection Notes
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.75 }}>{result.inspection_notes}</p>
                  </div>
                )}

                {/* Export */}
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={exportPDF} style={{
                    flex: 1, padding: "13px 20px", background: "var(--brand)", color: "#fff",
                    border: "1px solid var(--brand-dim)", borderRadius: "var(--radius-md)",
                    fontWeight: 600, fontSize: 14, cursor: "pointer",
                    boxShadow: "0 4px 12px #16a34a28", transition: "all 0.2s",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}>
                    🖨️ Export PDF Report
                  </button>
                  <button onClick={() => {
                    const blob = new Blob([JSON.stringify({ ...result, infraType, timestamp: new Date().toISOString() }, null, 2)], { type: "application/json" });
                    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
                    a.download = `infrascan-${Date.now()}.json`; a.click();
                  }} style={{
                    padding: "13px 18px", background: "#fff", border: "1px solid var(--border-strong)",
                    borderRadius: "var(--radius-md)", color: "var(--text-secondary)", cursor: "pointer",
                    fontWeight: 500, fontSize: 13, transition: "all 0.15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--brand)"; e.currentTarget.style.color = "var(--brand)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.color = "var(--text-secondary)"; }}>
                    ↓ JSON
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ marginTop: 56, paddingTop: 20, borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>© 2026 InfraScan · AI Infrastructure Inspection · 🇮🇳 Made in India</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>v1.0.0</span>
        </div>
      </div>
    </div>
  );
}