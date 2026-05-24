"use client";

import { useState, useRef, useCallback } from "react";
import ScoreRing from "../components/ScoreRing";
import DefectCard from "../components/DefectCard";

const INFRA_TYPES = [
  { id: "Road / Highway",      label: "Road",       icon: "🛣️" },
  { id: "Bridge / Overpass",   label: "Bridge",     icon: "🌉" },
  { id: "Power Line / Tower",  label: "Power Line", icon: "⚡" },
  { id: "Railway Track",       label: "Railway",    icon: "🚂" },
  { id: "Building / Structure",label: "Building",   icon: "🏗️" },
];

const COND_COLOR = {
  Excellent: "#059669", Good: "#16a34a", Fair: "#ca8a04", Poor: "#ea580c", Critical: "#dc2626"
};

const URGENCY_COLOR = {
  Emergency: "#dc2626", Urgent: "#ea580c", Scheduled: "#ca8a04", Routine: "#059669"
};

export default function Home() {
  const [infraType, setInfraType] = useState("Road / Highway");
  const [imageB64, setImageB64]   = useState(null);
  const [mimeType, setMimeType]   = useState("image/jpeg");
  const [imgURL, setImgURL]       = useState(null);
  const [dragging, setDragging]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState(null);
  const fileRef = useRef();

  const loadFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setResult(null); setError(null);
    setMimeType(file.type);
    setImgURL(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = (e) => setImageB64(e.target.result.split(",")[1]);
    reader.readAsDataURL(file);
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

    const sevColor = { Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a" };
    const condBg   = { Excellent: "#dcfce7", Good: "#d1fae5", Fair: "#fef9c3", Poor: "#ffedd5", Critical: "#fee2e2" };
    const condFg   = { Excellent: "#166534", Good: "#065f46", Fair: "#854d0e", Poor: "#9a3412", Critical: "#991b1b" };
    const scoreColor = result.health_score >= 80 ? "#16a34a" : result.health_score >= 60 ? "#ca8a04" : result.health_score >= 40 ? "#ea580c" : "#dc2626";

    const defectsHTML = (result.defects || []).map((d, i) => `
      <tr style="background:${i % 2 === 0 ? "#f9fafb" : "#ffffff"}">
        <td style="padding:10px 12px;border:1px solid #e5e7eb;font-weight:600;color:#111827">${d.type}</td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb;text-align:center">
          <span style="background:${sevColor[d.severity]}18;color:${sevColor[d.severity]};border:1px solid ${sevColor[d.severity]}44;padding:2px 10px;border-radius:4px;font-size:11px;font-weight:700;letter-spacing:1px">${d.severity.toUpperCase()}</span>
        </td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb;color:#374151;font-size:13px">${d.description}</td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb;color:#6b7280;font-size:13px">${d.location || "—"}</td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb;color:#374151;font-size:13px">${d.action || "—"}</td>
      </tr>`).join("");

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>InfraScan Report — ${reportId}</title>
  <style>
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Segoe UI',Arial,sans-serif; color:#111827; background:#fff; font-size:14px; }
    @media print {
      body { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
      .no-print { display:none; }
    }
    .header { background:#ffffff; border-bottom:3px solid #059669; padding:28px 40px; display:flex; justify-content:space-between; align-items:center; }
    .logo-text { font-size:28px; font-weight:900; letter-spacing:3px; color:#111827; }
    .logo-text span { color:#059669; }
    .logo-sub { font-size:10px; color:#6b7280; letter-spacing:2px; margin-top:3px; }
    .report-meta { text-align:right; font-size:12px; color:#6b7280; line-height:1.8; }
    .report-id { font-size:16px; font-weight:700; color:#059669; letter-spacing:1px; }
    .green-bar { background:linear-gradient(90deg,#059669,#34d399); height:4px; }
    .body { padding:32px 40px; }
    .section { margin-bottom:28px; }
    .section-title { font-size:11px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#6b7280; border-bottom:1px solid #e5e7eb; padding-bottom:8px; margin-bottom:16px; }
    .score-row { display:flex; gap:20px; flex-wrap:wrap; }
    .score-box { flex:1; min-width:140px; background:#f9fafb; border:1px solid #e5e7eb; border-radius:10px; padding:18px 20px; text-align:center; }
    .score-num { font-size:42px; font-weight:900; color:${scoreColor}; line-height:1; }
    .score-label { font-size:10px; color:#9ca3af; letter-spacing:1.5px; text-transform:uppercase; margin-top:4px; }
    .cond-badge { display:inline-block; background:${condBg[result.overall_condition]||"#f3f4f6"}; color:${condFg[result.overall_condition]||"#374151"}; border-radius:6px; padding:8px 20px; font-size:22px; font-weight:900; }
    .info-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
    .info-item { background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; padding:12px 16px; }
    .info-item-label { font-size:10px; color:#9ca3af; letter-spacing:1.5px; text-transform:uppercase; margin-bottom:4px; }
    .info-item-value { font-size:14px; font-weight:600; color:#111827; }
    .summary-box { background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:16px 20px; line-height:1.7; color:#374151; }
    .priority-box { background:#fff7ed; border:1px solid #fed7aa; border-left:4px solid #ea580c; border-radius:8px; padding:16px 20px; }
    .priority-label { font-size:11px; font-weight:700; color:#9a3412; letter-spacing:1.5px; text-transform:uppercase; margin-bottom:6px; }
    .priority-text { color:#374151; line-height:1.6; font-weight:500; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th { background:#059669; color:#ffffff; padding:11px 12px; text-align:left; font-size:11px; letter-spacing:1.5px; text-transform:uppercase; border:1px solid #047857; }
    .notes-box { background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; padding:16px 20px; line-height:1.7; color:#374151; }
    .signature-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:24px; margin-top:8px; }
    .sig-box { border-top:2px solid #111827; padding-top:10px; }
    .sig-label { font-size:11px; color:#9ca3af; letter-spacing:1px; text-transform:uppercase; }
    .footer { background:#f9fafb; border-top:1px solid #e5e7eb; padding:16px 40px; display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#9ca3af; margin-top:20px; }
    .print-btn { position:fixed; bottom:28px; right:28px; background:#059669; color:#fff; border:none; border-radius:8px; padding:12px 24px; font-size:14px; font-weight:700; cursor:pointer; letter-spacing:1px; box-shadow:0 4px 20px #05966944; }
    .print-btn:hover { background:#047857; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo-text">INFRA<span>SCAN</span></div>
      <div class="logo-sub">AI INFRASTRUCTURE INSPECTION SYSTEM</div>
    </div>
    <div class="report-meta">
      <div class="report-id">${reportId}</div>
      <div>${dateStr} · ${timeStr}</div>
      <div>Type: ${infraType}</div>
    </div>
  </div>
  <div class="green-bar"></div>
  <div class="body">
    <div class="section">
      <div class="section-title">Inspection Summary</div>
      <div class="score-row">
        <div class="score-box">
          <div class="score-num">${result.health_score}</div>
          <div class="score-label">Health Score / 100</div>
        </div>
        <div class="score-box" style="flex:2;display:flex;flex-direction:column;justify-content:center">
          <div class="score-label" style="margin-bottom:10px">Overall Condition</div>
          <div class="cond-badge">${result.overall_condition}</div>
        </div>
        <div class="score-box">
          <div class="score-num" style="font-size:32px;color:#ea580c">${result.defects?.length || 0}</div>
          <div class="score-label">Defects Found</div>
        </div>
      </div>
    </div>
    <div class="section">
      <div class="section-title">Inspection Details</div>
      <div class="info-grid">
        <div class="info-item"><div class="info-item-label">Infrastructure Type</div><div class="info-item-value">${infraType}</div></div>
        <div class="info-item"><div class="info-item-label">Estimated Risk</div><div class="info-item-value">${result.estimated_risk || "—"}</div></div>
        <div class="info-item"><div class="info-item-label">Maintenance Urgency</div><div class="info-item-value">${result.maintenance_urgency || "—"}</div></div>
        <div class="info-item"><div class="info-item-label">Inspection Date</div><div class="info-item-value">${dateStr}</div></div>
      </div>
    </div>
    <div class="section">
      <div class="section-title">Executive Summary</div>
      <div class="summary-box">${result.summary}</div>
    </div>
    ${result.priority_action ? `
    <div class="section">
      <div class="section-title">Priority Action</div>
      <div class="priority-box">
        <div class="priority-label">🚨 Immediate Action Required</div>
        <div class="priority-text">${result.priority_action}</div>
      </div>
    </div>` : ""}
    ${result.defects?.length > 0 ? `
    <div class="section">
      <div class="section-title">Detected Defects (${result.defects.length})</div>
      <table>
        <thead><tr>
          <th>Defect Type</th><th style="width:100px;text-align:center">Severity</th>
          <th>Description</th><th style="width:120px">Location</th><th>Recommended Action</th>
        </tr></thead>
        <tbody>${defectsHTML}</tbody>
      </table>
    </div>` : `
    <div class="section">
      <div class="section-title">Defects</div>
      <div class="summary-box" style="color:#16a34a;font-weight:600">✅ No significant defects detected.</div>
    </div>`}
    ${result.inspection_notes ? `
    <div class="section">
      <div class="section-title">Inspection Notes</div>
      <div class="notes-box">${result.inspection_notes}</div>
    </div>` : ""}
    <div class="section" style="margin-top:40px">
      <div class="section-title">Authorization & Signatures</div>
      <div class="signature-grid">
        <div class="sig-box"><div class="sig-label">Inspecting Engineer</div><div style="margin-top:28px">____________________</div><div class="sig-label" style="margin-top:4px">Name / Designation</div></div>
        <div class="sig-box"><div class="sig-label">Reviewing Officer</div><div style="margin-top:28px">____________________</div><div class="sig-label" style="margin-top:4px">Name / Designation</div></div>
        <div class="sig-box"><div class="sig-label">Date & Stamp</div><div style="margin-top:28px">____________________</div><div class="sig-label" style="margin-top:4px">Official Seal</div></div>
      </div>
    </div>
  </div>
  <div class="footer">
    <div>© 2026 InfraScan · ${reportId} · ${dateStr}</div>
    <div>Auto-generated report. Verify findings with a certified engineer before action.</div>
    <div>🇮🇳 Made in India</div>
  </div>
  <button class="print-btn no-print" onclick="window.print()">🖨️ Print / Save PDF</button>
</body>
</html>`;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
  };

  const condColor = result ? (COND_COLOR[result.overall_condition] || "#059669") : "#059669";
  const urgColor  = result ? (URGENCY_COLOR[result.maintenance_urgency] || "#059669") : "#059669";

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      backgroundImage: "radial-gradient(ellipse at 15% 0%, #d1fae5 0%, transparent 45%), radial-gradient(ellipse at 85% 100%, #e0f2fe 0%, transparent 45%)",
      paddingBottom: 60,
    }}>

      {/* HEADER */}
      <header style={{ borderBottom: "1px solid var(--border)", background: "#ffffff", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 8px #05966612" }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 58 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg,#059669,#34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, boxShadow: "0 0 14px #05966930" }}>🔍</div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 19, letterSpacing: 2.5, color: "#111827" }}>
                INFRA<span style={{ color: "var(--green)" }}>SCAN</span>
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, color: "var(--text-faint)", letterSpacing: 2 }}>AI DEFECT DETECTION · INDIA</div>
            </div>
          </div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--green)", background: "#d1fae5", border: "1px solid #a7f3d0", padding: "3px 10px", borderRadius: 4 }}>● ONLINE</span>
        </div>
      </header>

      {/* MAIN */}
      <div style={{ maxWidth: 1140, margin: "0 auto", padding: "36px 24px 0" }}>

        {/* HERO */}
        <div style={{ marginBottom: 32, paddingBottom: 28, borderBottom: "1px solid var(--border)" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "clamp(26px,4.5vw,50px)", lineHeight: 1.05, letterSpacing: 1, color: "#111827" }}>
            AI-Powered Infrastructure<br />
            <span style={{ color: "var(--green)" }}>Defect Detection</span>
          </h1>
          <p style={{ color: "var(--text-muted)", marginTop: 12, fontSize: 15, maxWidth: 520, lineHeight: 1.6 }}>
            Upload drone imagery to detect cracks, corrosion, structural damage and generate maintenance reports instantly.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(300px,1fr) minmax(300px,1fr)", gap: 28 }}>

          {/* LEFT */}
          <div>
            {/* Type selector */}
            <div style={{ marginBottom: 22 }}>
              <label style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 11, color: "var(--text-muted)", letterSpacing: 2, display: "block", marginBottom: 10, textTransform: "uppercase" }}>Infrastructure Type</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {INFRA_TYPES.map(t => (
                  <button key={t.id} onClick={() => setInfraType(t.id)} style={{
                    background: infraType === t.id ? "#d1fae5" : "#ffffff",
                    border: `1px solid ${infraType === t.id ? "var(--green)" : "var(--border-mid)"}`,
                    borderRadius: 8, color: infraType === t.id ? "var(--green)" : "var(--text-muted)",
                    cursor: "pointer", fontFamily: "var(--font-display)", fontSize: 13, fontWeight: 600,
                    letterSpacing: 0.5, padding: "9px 14px", display: "flex", alignItems: "center", gap: 7,
                    transition: "all 0.18s", boxShadow: infraType === t.id ? "0 0 0 2px #05966920" : "none",
                  }}>{t.icon} {t.label}</button>
                ))}
              </div>
            </div>

            {/* Upload */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 11, color: "var(--text-muted)", letterSpacing: 2, display: "block", marginBottom: 10, textTransform: "uppercase" }}>Upload Drone Image</label>
              <div
                onClick={() => !imgURL && fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                style={{
                  border: `2px dashed ${dragging ? "var(--green)" : "var(--border-mid)"}`,
                  borderRadius: 12, cursor: imgURL ? "default" : "pointer",
                  background: dragging ? "#ecfdf5" : "#ffffff",
                  transition: "all 0.2s", position: "relative", overflow: "hidden",
                  minHeight: imgURL ? "auto" : 180,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 1px 4px #05966910",
                }}>
                {imgURL ? (
                  <div style={{ width: "100%", position: "relative" }}>
                    <img src={imgURL} alt="uploaded" style={{ width: "100%", borderRadius: 10, display: "block", maxHeight: 300, objectFit: "cover" }} />
                    {loading && (
                      <div style={{ position: "absolute", inset: 0, background: "#ffffffdd", borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                        <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 10 }}>
                          <div style={{ position: "absolute", left: 0, right: 0, height: 3, background: "linear-gradient(90deg,transparent,var(--green),transparent)", boxShadow: "0 0 14px var(--green)", animation: "scan 2s linear infinite" }} />
                        </div>
                        <div style={{ fontFamily: "var(--font-mono)", color: "var(--green)", fontSize: 13, letterSpacing: 2.5, zIndex: 2 }}>
                          SCANNING<span style={{ animation: "blink 0.8s step-end infinite" }}>...</span>
                        </div>
                      </div>
                    )}
                    <button onClick={e => { e.stopPropagation(); setImageB64(null); setImgURL(null); setResult(null); setError(null); }}
                      style={{ position: "absolute", top: 8, right: 8, background: "#ffffffee", border: "1px solid var(--border-mid)", color: "var(--text-muted)", borderRadius: 6, padding: "4px 12px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                      ✕ CLEAR
                    </button>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "40px 24px" }}>
                    <div style={{ fontSize: 40, marginBottom: 14 }}>📡</div>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: "var(--text-muted)", letterSpacing: 1 }}>DROP IMAGE HERE</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", marginTop: 8 }}>or click to browse · JPG PNG WEBP</div>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => loadFile(e.target.files[0])} />
            </div>

            {/* Analyze Button */}
            <button onClick={analyze} disabled={!imageB64 || loading} style={{
              width: "100%", padding: "15px", border: "none", borderRadius: 9,
              background: (!imageB64 || loading) ? "#e5e7eb" : "linear-gradient(135deg,var(--green),var(--green-dim))",
              color: (!imageB64 || loading) ? "#9ca3af" : "#ffffff",
              cursor: (!imageB64 || loading) ? "not-allowed" : "pointer",
              fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 900, letterSpacing: 2.5,
              textTransform: "uppercase", transition: "all 0.2s",
              boxShadow: (imageB64 && !loading) ? "0 4px 20px #05966933" : "none",
            }}>
              {loading ? "⟳  ANALYZING..." : "⚡  ANALYZE STRUCTURE"}
            </button>

            {error && (
              <div style={{ marginTop: 14, padding: "13px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "#dc2626" }}>
                ⚠ {error}
              </div>
            )}

            {!imgURL && (
              <div style={{ marginTop: 18, padding: "14px 18px", background: "#ffffff", borderRadius: 10, border: "1px solid var(--border)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 10, color: "var(--text-faint)", letterSpacing: 2, marginBottom: 10, textTransform: "uppercase" }}>Best Results With</div>
                {["Clear aerial / drone photos", "Good lighting, minimal motion blur", "Close-up shots of suspect areas", "Roads, bridges, towers, tracks"].map((tip, i) => (
                  <div key={i} style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--text-muted)", marginBottom: 5 }}>
                    <span style={{ color: "var(--green)" }}>› </span>{tip}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT */}
          <div>
            {!result && !loading && (
              <div style={{ height: "100%", minHeight: 360, display: "flex", alignItems: "center", justifyContent: "center", border: "2px dashed var(--border)", borderRadius: 12, background: "#ffffff", flexDirection: "column", gap: 14 }}>
                <div style={{ fontSize: 48, opacity: 0.2 }}>🏗️</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 13, color: "var(--text-faint)", letterSpacing: 1.5 }}>AWAITING ANALYSIS</div>
              </div>
            )}

            {loading && !result && (
              <div style={{ border: "1px solid var(--border)", borderRadius: 12, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 360, flexDirection: "column", gap: 18 }}>
                <div style={{ width: 50, height: 50, border: "3px solid var(--border-mid)", borderTop: "3px solid var(--green)", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} />
                <div style={{ fontFamily: "var(--font-mono)", color: "var(--green)", fontSize: 12, letterSpacing: 2.5, textAlign: "center" }}>
                  ANALYZING STRUCTURE<span style={{ animation: "blink 1s step-end infinite" }}>_</span>
                </div>
              </div>
            )}

            {result && !loading && (
              <div className="animate-fadein">

                {/* Score */}
                <div style={{ background: "#ffffff", border: "1px solid var(--border)", borderRadius: 12, padding: "20px 24px", marginBottom: 14, display: "flex", alignItems: "center", gap: 22, boxShadow: "0 1px 6px #05966910" }}>
                  <ScoreRing score={result.health_score} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 10, color: "var(--text-faint)", letterSpacing: 2.5, marginBottom: 5, textTransform: "uppercase" }}>Overall Condition</div>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: 30, color: condColor, letterSpacing: 1, lineHeight: 1 }}>{result.overall_condition}</div>
                    <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", background: "var(--bg-input)", border: "1px solid var(--border)", padding: "2px 8px", borderRadius: 3, letterSpacing: 1 }}>
                        RISK: {result.estimated_risk}
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: urgColor, background: `${urgColor}15`, border: `1px solid ${urgColor}33`, padding: "2px 8px", borderRadius: 3, letterSpacing: 1 }}>
                        {result.maintenance_urgency}
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", background: "var(--bg-input)", border: "1px solid var(--border)", padding: "2px 8px", borderRadius: 3, letterSpacing: 1 }}>
                        {result.defects?.length || 0} DEFECT{result.defects?.length !== 1 ? "S" : ""}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div style={{ background: "#ffffff", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px", marginBottom: 14 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 10, color: "var(--text-faint)", letterSpacing: 2.5, marginBottom: 10, textTransform: "uppercase" }}>Executive Summary</div>
                  <p style={{ fontSize: 14, color: "var(--text-dim)", lineHeight: 1.65 }}>{result.summary}</p>
                </div>

                {/* Priority */}
                {result.priority_action && (
                  <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderLeft: "4px solid #ea580c", borderRadius: 12, padding: "14px 18px", marginBottom: 14, display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>🚨</span>
                    <div>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: 10, color: "#9a3412", letterSpacing: 2.5, marginBottom: 5, textTransform: "uppercase" }}>Priority Action</div>
                      <div style={{ fontSize: 14, color: "#374151", lineHeight: 1.5 }}>{result.priority_action}</div>
                    </div>
                  </div>
                )}

                {/* Defects */}
                {result.defects?.length > 0 && (
                  <div style={{ background: "#ffffff", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px", marginBottom: 14 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 10, color: "var(--text-faint)", letterSpacing: 2.5, marginBottom: 12, textTransform: "uppercase" }}>Detected Defects</div>
                    {result.defects.map((d, i) => <DefectCard key={i} defect={d} index={i} />)}
                  </div>
                )}

                {/* Notes */}
                {result.inspection_notes && (
                  <div style={{ background: "#ffffff", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 18px", marginBottom: 14 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 10, color: "var(--text-faint)", letterSpacing: 2.5, marginBottom: 8, textTransform: "uppercase" }}>Inspection Notes</div>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.65 }}>{result.inspection_notes}</p>
                  </div>
                )}

                {/* Export */}
                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <button onClick={exportPDF} style={{
                    flex: 1, padding: "13px", background: "linear-gradient(135deg,var(--green),var(--green-dim))",
                    border: "none", borderRadius: 9, color: "#ffffff",
                    cursor: "pointer", fontFamily: "var(--font-display)", fontWeight: 900,
                    fontSize: 13, letterSpacing: 2, textTransform: "uppercase", transition: "all 0.2s",
                    boxShadow: "0 4px 16px #05966933",
                  }}>🖨️ Export PDF Report</button>
                  <button onClick={() => {
                    const blob = new Blob([JSON.stringify({ ...result, infraType, timestamp: new Date().toISOString() }, null, 2)], { type: "application/json" });
                    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
                    a.download = `infrascan-${Date.now()}.json`; a.click();
                  }} style={{
                    padding: "13px 16px", background: "#ffffff", border: "1px solid var(--border-mid)",
                    borderRadius: 9, color: "var(--text-muted)", cursor: "pointer",
                    fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 12,
                    letterSpacing: 1.5, textTransform: "uppercase", transition: "all 0.2s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--green)"; e.currentTarget.style.color = "var(--green)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border-mid)"; e.currentTarget.style.color = "var(--text-muted)"; }}>
                    ↓ JSON
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ marginTop: 48, paddingTop: 20, borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>
            © 2026 InfraScan · AI Infrastructure Inspection · Made in India 🇮🇳
          </div>
        </div>
      </div>
    </div>
  );
}