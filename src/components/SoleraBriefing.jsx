"use client";

import { useState } from "react";

// ── MOCK DATA ──

const MOCK_DATA = {
  community: {
    name: "Hunters Woods at Trails Edge",
    location: "Reston, VA",
    totalUnits: 220,
    briefingDate: "June 16, 2026",
    briefingWeek: "June 9 – June 15, 2026",
  },
  occupancy: {
    goal: 95,
    segments: [
      { label: "Independent Living", units: 120, occupied: 108, rate: 90.0, priorWeek: 89.2, benchmark: 91.5 },
      { label: "Assisted Living", units: 70, occupied: 61, rate: 87.1, priorWeek: 87.1, benchmark: 89.2 },
      { label: "Memory Care", units: 30, occupied: 27, rate: 90.0, priorWeek: 93.3, benchmark: 88.7 },
    ],
    totalOccupied: 196,
    totalRate: 89.1,
    priorWeekRate: 88.6,
    benchmark: 90.2,
    moveIns: 2,
    moveOuts: 1,
    netChange: 1,
    vacantUnits: [
      { segment: "IL", count: 12, avgDaysVacant: 38, portfolioAvg: 28 },
      { segment: "AL", count: 9, avgDaysVacant: 22, portfolioAvg: 25 },
      { segment: "MC", count: 3, avgDaysVacant: 14, portfolioAvg: 18 },
    ],
    pipeline: {
      qualifiedLeads: 11,
      toursScheduled: 4,
      toursCompleted: 2,
      depositsReceived: 1,
      stalledLeads: 4,
      stalledDays: 7,
    },
  },
  staffing: {
    openPositions: [
      { role: "CNA", count: 2, avgDaysOpen: 28, candidatesScreened: 5, pastThreshold: 3 },
      { role: "LPN", count: 1, avgDaysOpen: 12, candidatesScreened: 2, pastThreshold: 1 },
    ],
    shifts: {
      totalNext7Days: 84,
      covered: 81,
      gaps: [
        { day: "Saturday", shift: "Evening", role: "CNA", wing: "B-Wing" },
        { day: "Sunday", shift: "Morning", role: "CNA", wing: "A-Wing" },
        { day: "Sunday", shift: "Evening", role: "CNA", wing: "B-Wing" },
      ],
    },
    overtime: {
      currentPeriod: 14.2,
      budgetTarget: 8.0,
      priorPeriod: 11.5,
      estimatedCostOverrun: 4200,
    },
    candidPipeline: {
      applicationsThisWeek: 8,
      aiScreeningsCompleted: 8,
      avgTimeToHiringManager: "22 hours",
      readyForInterview: 3,
    },
    turnover: {
      thirtyDay: 2,
      ninetyDay: 1,
      annualizedRate: 58,
      industryAvg: 65,
    },
  },
  careQuality: {
    incidents: {
      falls: { thisWeek: 3, priorWeekAvg: 1.2, thirtyDayAvg: 1.5 },
      hospitalizations: { thisWeek: 0, priorWeekAvg: 0.8, thirtyDayAvg: 0.7 },
      medErrors: { thisWeek: 0, priorWeekAvg: 0.5, thirtyDayAvg: 0.4 },
    },
    fallDetail: [
      { resident: "Resident A", wing: "B-Wing", day: "Tuesday", time: "2:15 AM", injury: "No injury", notes: "Found on floor near bathroom" },
      { resident: "Resident B", wing: "B-Wing", day: "Thursday", time: "11:40 PM", injury: "Minor bruising", notes: "Slipped near bed" },
      { resident: "Resident A", wing: "B-Wing", day: "Saturday", time: "3:05 AM", injury: "No injury", notes: "Same resident, same location" },
    ],
    inspiren: {
      avgResponseTime: 88,
      responseTarget: 90,
      alertsTriggered: 47,
      alertsResolved: 45,
      avgResolutionTime: "4.2 min",
    },
  },
  wins: [
    {
      icon: "⚡",
      title: "Hiring velocity ahead of industry",
      detail: "Avg time from application to hiring manager review: 22 hours (vs industry avg of 5-7 days). Candid AI screening is working. Consider recognizing your hiring team this week.",
    },
    {
      icon: "📉",
      title: "Turnover below industry average",
      detail: "Annualized turnover at 58% vs 65% industry avg. Only 1 new-hire loss in the 90-day window. Retention efforts are paying off.",
    },
    {
      icon: "🩺",
      title: "Zero medication errors",
      detail: "No medication errors this week against a 30-day avg of 0.4. Clean week for your clinical team.",
    },
  ],
  priorityActions: [
    { id: 1, severity: "high", section: "care-quality", timeframe: "today", title: "Repeat fall pattern in B-Wing", detail: "3 falls this week (2x weekly avg). Resident A fell twice at the same location. Recommend care plan review and PT consult. Consider Inspiren alert threshold adjustment for B-Wing overnight." },
    { id: 2, severity: "high", section: "staffing", timeframe: "today", title: "3 open CNA shifts this weekend", detail: "Saturday evening and Sunday morning/evening shifts uncovered in A and B Wings. Overtime already 14% above budget. Options: float pool (est. $680) or approve overtime (est. $520, pushes OT to 17%). Decision needed by Thursday." },
    { id: 3, severity: "medium", section: "occupancy", timeframe: "week", title: "4 qualified leads stalled 7+ days without follow-up", detail: "IL pipeline has 4 leads past qualification with no scheduled tour. Tour conversion trending at 18% vs 25% portfolio avg. At current IL rates, each filled unit represents ~$4,500-6,000/month in revenue. Recommend same-day outreach to schedule tours this week." },
    { id: 4, severity: "medium", section: "staffing", timeframe: "week", title: "CNA roles open 28 days, above target", detail: "2 CNA positions open 28 days (above 21-day target). 3 Candid-screened candidates ready for interview. Scheduling interviews this week could close both gaps and reduce weekend overtime dependency." },
    { id: 5, severity: "medium", section: "occupancy", timeframe: "week", title: "IL vacancy duration 10 days above portfolio avg", detail: "12 IL units vacant with 38-day avg (vs 28-day portfolio avg). MC is strong at 14 days. Consider targeted IL marketing push or pricing review to improve fill velocity." },
  ],
};

// ── Color system ──
function getStatus(value, greenThreshold, yellowThreshold) {
  if (value >= greenThreshold) return "green";
  if (value >= yellowThreshold) return "yellow";
  return "red";
}

const STATUS_COLORS = { green: "#16A34A", yellow: "#D97706", red: "#DC2626", gray: "#4B5563" };

const SEVERITY_STYLES = {
  high: { bg: "#FEF2F2", border: "#EF4444", dot: "#DC2626", text: "#991B1B" },
  medium: { bg: "#FFFBEB", border: "#F59E0B", dot: "#D97706", text: "#92400E" },
};

// ── Shared Components ──

function ColorKey() {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 11, color: "#6B7280", marginBottom: 20 }}>
      <span style={{ fontWeight: 600, color: "#4B5563" }}>Status:</span>
      {[
        { color: "#16A34A", label: "At or above goal" },
        { color: "#D97706", label: "Approaching threshold" },
        { color: "#DC2626", label: "Below target" },
      ].map((k, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: k.color, display: "inline-block" }} />
          {k.label}
        </span>
      ))}
    </div>
  );
}

function MetricCard({ label, value, unit, sub, trend, color }) {
  const c = color || "#4B5563";
  return (
    <div style={{ background: "#fff", borderRadius: 10, padding: "16px 20px", border: "1px solid #E5E7EB", flex: "1 1 0", minWidth: 140 }}>
      <div style={{ fontSize: 12, color: "#6B7280", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
        <span style={{ fontSize: 28, fontWeight: 700, color: c, lineHeight: 1 }}>{value}</span>
        {unit && <span style={{ fontSize: 14, color: "#9CA3AF", fontWeight: 500 }}>{unit}</span>}
      </div>
      {sub && <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>{sub}</div>}
      {trend && <div style={{ fontSize: 12, color: c, marginTop: 4, fontWeight: 500 }}>{trend}</div>}
    </div>
  );
}

function SectionHeader({ icon, title, id }) {
  return (
    <div id={id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, paddingTop: 32 }}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1A1A2E", margin: 0 }}>{title}</h2>
    </div>
  );
}

function DataTable({ headers, rows }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead><tr>
          {headers.map((h, i) => (
            <th key={i} style={{ textAlign: i === 0 ? "left" : "right", padding: "8px 12px", borderBottom: "2px solid #E5E7EB", color: "#6B7280", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
          ))}
        </tr></thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>{row.map((cell, ci) => (
              <td key={ci} style={{ textAlign: ci === 0 ? "left" : "right", padding: "10px 12px", borderBottom: "1px solid #F3F4F6", color: typeof cell === "object" ? cell.color : "#1A1A2E", fontWeight: typeof cell === "object" && cell.bold ? 600 : 400 }}>{typeof cell === "object" ? cell.value : cell}</td>
            ))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ActionItem({ item, index }) {
  const colors = SEVERITY_STYLES[item.severity];
  const [expanded, setExpanded] = useState(false);
  return (
    <div onClick={() => setExpanded(!expanded)} style={{ background: colors.bg, borderLeft: `4px solid ${colors.border}`, borderRadius: "0 8px 8px 0", padding: "14px 18px", cursor: "pointer" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: "50%", background: colors.border, color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{index}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <a href={`#${item.section}`} onClick={(e) => e.stopPropagation()} style={{ fontSize: 15, fontWeight: 600, color: colors.text, textDecoration: "none" }}>{item.title}</a>
            <span style={{ fontSize: 10, color: colors.text, opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em" }}>↓ {item.section.replace("-", " ")}</span>
          </div>
          {expanded && <div style={{ fontSize: 13, color: "#4B5563", marginTop: 8, lineHeight: 1.6 }}>{item.detail}</div>}
        </div>
        <span style={{ color: "#9CA3AF", fontSize: 12, flexShrink: 0, marginTop: 2 }}>{expanded ? "▲" : "▼"}</span>
      </div>
    </div>
  );
}

function WinItem({ item }) {
  return (
    <div style={{ background: "#F0FDF4", borderLeft: "4px solid #22C55E", borderRadius: "0 8px 8px 0", padding: "12px 16px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#166534" }}>{item.title}</div>
          <div style={{ fontSize: 12, color: "#4B5563", marginTop: 4, lineHeight: 1.5 }}>{item.detail}</div>
        </div>
      </div>
    </div>
  );
}

function ContextNote({ children }) {
  return (
    <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#0C4A6E", lineHeight: 1.5, marginTop: 12 }}>
      <span style={{ fontWeight: 600 }}>Context: </span>{children}
    </div>
  );
}

function ActionBox({ children }) {
  return (
    <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#78350F", lineHeight: 1.5, marginTop: 8 }}>
      <span style={{ fontWeight: 600 }}>Recommended action: </span>{children}
    </div>
  );
}

function GoalBar({ current, goal, benchmark, label }) {
  const max = Math.max(current, goal, benchmark) + 5;
  const pctCurrent = (current / max) * 100;
  const pctGoal = (goal / max) * 100;
  const pctBench = (benchmark / max) * 100;
  const barColor = current >= goal ? "#16A34A" : current >= goal - 5 ? "#D97706" : "#DC2626";
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6B7280", marginBottom: 4 }}><span>{label}</span><span>Goal: {goal}%</span></div>
      <div style={{ position: "relative", height: 28, background: "#F3F4F6", borderRadius: 6, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${pctCurrent}%`, background: barColor, borderRadius: 6 }} />
        <div style={{ position: "absolute", left: `${pctBench}%`, top: 0, height: "100%", width: 2, background: "#6B7280", opacity: 0.5 }} />
        <div style={{ position: "absolute", left: `${pctGoal}%`, top: 0, height: "100%", width: 2, background: "#1B5E7B" }} />
        <div style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", fontSize: 12, fontWeight: 700, color: "#fff" }}>{current}%</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#9CA3AF", marginTop: 2 }}><span>Current: {current}%</span><span>NIC Avg: {benchmark}% │ Goal: {goal}%</span></div>
    </div>
  );
}

// ── OVERVIEW PAGE ──

function OverviewPage() {
  const vendors = [
    { name: "Yardi", role: "Financials & Property Mgmt", api: "Open API + developer portal", color: "#1B5E7B" },
    { name: "WelcomeHome", role: "CRM & Sales Pipeline", api: "Open API, Zapier integration", color: "#2563EB" },
    { name: "Inspiren", role: "Care Monitoring & Alerts", api: "Yardi interface, Inspiren HQ data hub", color: "#7C3AED" },
    { name: "AllieHealth", role: "Care Revenue & Scheduling", api: "Integrated with Yardi + major EHRs", color: "#059669" },
    { name: "TSOLife", role: "Resident Engagement", api: "AI platform with analytics layer", color: "#D97706" },
  ];

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px 60px" }}>
      {/* Hero - full width text */}
      <div style={{ paddingTop: 40, paddingBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#1A1A2E", margin: 0, lineHeight: 1.3 }}>
          Start every day knowing what matters.
        </h1>
        <p style={{ fontSize: 16, color: "#4B5563", marginTop: 12, lineHeight: 1.6 }}>
          A recruiter lives in Candid all day. A clinical director lives in Inspiren. Each role has systems they go deep in, and that's how it should be. But an Executive Director is the general manager of a 220-unit building. They need the headlines from across every system, surfaced in one place, with clear action items attached.
        </p>
        <p style={{ fontSize: 16, color: "#4B5563", marginTop: 8, lineHeight: 1.6 }}>
          Today, that probably means logging into Yardi for financials, WelcomeHome for the sales pipeline, checking Inspiren for care alerts, and scanning emails for staffing updates. This tool replaces that routine with a single weekly briefing: here's what's happening, here's what it means, and here's what you need to do about it.
        </p>
        <p style={{ fontSize: 16, color: "#4B5563", marginTop: 8, lineHeight: 1.6 }}>
          This isn't a reporting dashboard. It's an operating tool. Every section surfaces specific, prioritized action items. The goal is for an ED to read this in 3 minutes, know exactly what needs their attention today, and get back to running their building.
        </p>
      </div>

      {/* Data flow visual */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A1A2E", marginBottom: 20 }}>How it works</div>

        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 200 }}>
            {vendors.map((v, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#F9FAFB", borderRadius: 8, borderLeft: `3px solid ${v.color}` }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A2E" }}>{v.name}</div>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>{v.role}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "0 8px" }}>
            <div style={{ fontSize: 11, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>API / MCP</div>
            <div style={{ fontSize: 28, color: "#D1D5DB" }}>→</div>
          </div>

          <div style={{ background: "#1B5E7B", borderRadius: 10, padding: "20px 24px", color: "#fff", minWidth: 180, textAlign: "center" }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Briefing Engine</div>
            <div style={{ fontSize: 11, opacity: 0.8, lineHeight: 1.4 }}>Pre-compute metrics<br/>Pull industry benchmarks<br/>Generate narrative + actions</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "0 8px" }}>
            <div style={{ fontSize: 28, color: "#D1D5DB" }}>→</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 160 }}>
            <div style={{ border: "2px solid #1B5E7B", borderRadius: 10, padding: "14px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1B5E7B" }}>ED Briefing</div>
              <div style={{ fontSize: 10, color: "#6B7280", marginTop: 2 }}>Per-community view<br/>Configurable goals</div>
            </div>
            <div style={{ border: "2px solid #7C3AED", borderRadius: 10, padding: "14px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#7C3AED" }}>COO Portfolio View</div>
              <div style={{ fontSize: 10, color: "#6B7280", marginTop: 2 }}>Cross-community rollup<br/>Drill into any building</div>
            </div>
          </div>
        </div>
      </div>

      {/* Two-altitude section */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A1A2E", marginBottom: 16 }}>Two views, two altitudes</div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 0", minWidth: 280, padding: 20, background: "#F9FAFB", borderRadius: 10, borderTop: "3px solid #1B5E7B" }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1B5E7B", marginBottom: 8 }}>Executive Director</div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Each ED sees only their community. Their goals, their thresholds, their action items. An ED running a 220-unit IL/AL/MC community in Northern Virginia has different priorities than one running a 90-unit memory care community in Las Vegas. The briefing adapts to what each operator cares about and how they define success for their building.
            </p>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 280, padding: 20, background: "#F9FAFB", borderRadius: 10, borderTop: "3px solid #7C3AED" }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#7C3AED", marginBottom: 8 }}>COO / Portfolio View</div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              The COO sees a portfolio-level rollup: aggregated metrics across all 15 communities, the most urgent priorities surfaced to the top, big wins worth recognizing. Each community is a tile that drills into that building's briefing. Goals may be unique per community based on market, acuity mix, or building profile, and the portfolio view reflects that.
            </p>
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A1A2E", marginBottom: 6 }}>Tech stack & integration readiness</div>
        <p style={{ fontSize: 13, color: "#6B7280", marginTop: 0, marginBottom: 6 }}>
          Every vendor in Solera's current stack either has an open API or already integrates with the others. The gap isn't data access. It's synthesis.
        </p>
        <p style={{ fontSize: 13, color: "#6B7280", marginTop: 0, marginBottom: 16 }}>
          Integration could take the form of direct API connections, or custom MCP (Model Context Protocol) servers that give the briefing engine a standardized interface to each vendor's data. MCP servers abstract away API complexity so the AI layer can pull from Yardi, WelcomeHome, Inspiren, and AllieHealth through one consistent pattern instead of managing five separate integrations. I've built and deployed custom MCP servers in production.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {vendors.map((v, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "#F9FAFB", borderRadius: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#16A34A", flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#1A1A2E" }}>{v.name}</span>
                <span style={{ fontSize: 13, color: "#6B7280" }}> · {v.role}</span>
              </div>
              <div style={{ fontSize: 12, color: "#4B5563" }}>{v.api}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Operationalization */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A1A2E", marginBottom: 6 }}>How I'd roll this out</div>
        <p style={{ fontSize: 14, color: "#4B5563", marginTop: 0, marginBottom: 20, lineHeight: 1.6 }}>
          Building the tool is the straightforward part. Getting 15 Executive Directors to actually change how they start their week is the hard part. The rollout is where this role lives.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ padding: "16px 20px", background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>🎙️</span>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>Start with the operators, not the tool</div>
            </div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Sit down with each ED individually. Understand what drives their decisions week to week. What do they check first on Monday morning? Where do they spend time they wish they didn't? What signals matter most for their specific building? A 220-unit community with all three care levels has different pressure points than a standalone memory care building. The briefing gets built around their actual workflow, not around what the data makes easy to show.
            </p>
          </div>

          <div style={{ padding: "16px 20px", background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>🧪</span>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>Pilot with 2-3 communities, not 15</div>
            </div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Pick communities with different profiles (size, acuity mix, market). Run the briefing alongside their current routine for 4-6 weeks. Measure whether EDs are opening it, whether the action items are landing, and what they're ignoring. The things they ignore tell you as much as the things they act on. Iterate before scaling.
            </p>
          </div>

          <div style={{ padding: "16px 20px", background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>🎯</span>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>Make it theirs</div>
            </div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Each ED sets their own goals and thresholds: occupancy target, days-to-fill target per role, overtime budget. One ED might target 90% occupancy because their market is soft. Another targets 96% because they're in a high-demand area. Those aren't just configurable settings. They're adoption mechanisms. When someone sets their own number, they're checking back because it's their target, not corporate's. That's the difference between a tool people are told to use and a tool people choose to use.
            </p>
          </div>

          <div style={{ padding: "16px 20px", background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>📊</span>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>Measure adoption, not features shipped</div>
            </div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Success isn't "the briefing is live." Success is: EDs open it weekly without being reminded. Action items lead to measurable changes in occupancy velocity, shift coverage, or incident response. Regional leaders use it in their operating reviews. The briefing becomes part of how communities are run, not something that runs alongside how they're run.
            </p>
          </div>

          <div style={{ padding: "16px 20px", background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>🔄</span>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>Build the feedback loop</div>
            </div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              After each cycle, review what EDs acted on, what they skipped, and what they asked for that wasn't there. Feed that back into the briefing design. The tool improves because the operators are shaping it from real use, not because we're guessing what they need from a conference room.
            </p>
          </div>

          <div style={{ padding: "16px 20px", background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>📅</span>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>Embed into daily, weekly, and monthly cadences</div>
            </div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              The weekly briefing is the starting point, not the only surface. Daily alerts for immediate items (open shifts today, overnight incidents) would layer on top. Monthly operating reviews for regional leaders and corporate would pull from the same data at a higher altitude. The goal is one data layer powering every management cadence, so the daily standup, the weekly briefing, and the monthly review are all reading from the same source of truth.
            </p>
          </div>
        </div>
      </div>

      {/* Beyond the ED */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A1A2E", marginBottom: 6 }}>Beyond the ED briefing</div>
        <p style={{ fontSize: 14, color: "#4B5563", marginTop: 0, marginBottom: 16, lineHeight: 1.6 }}>
          The ED briefing is one view into a broader platform. The same data layer would power role-specific views for each user type.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {[
            { role: "Executive Directors", desc: "Weekly operational briefing (this prototype). What needs attention, what's on track, what to act on." },
            { role: "Regional Leaders", desc: "Multi-community rollup with drill-down. Identify which buildings need support and where to focus." },
            { role: "Clinical Managers", desc: "Deep care quality view. Incident patterns, care plan compliance, Inspiren analytics, staffing-to-acuity ratios." },
            { role: "Sales Directors", desc: "Full WelcomeHome pipeline. Lead source performance, tour conversion by counselor, competitive pricing intel." },
            { role: "Corporate Operators", desc: "Portfolio-level financials, labor efficiency, care revenue capture, margin trends across all communities." },
          ].map((p, i) => (
            <div key={i} style={{ flex: "1 1 0", minWidth: 240, padding: "12px 16px", background: "#F9FAFB", borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A2E", marginBottom: 4 }}>{p.role}</div>
              <div style={{ fontSize: 12, color: "#6B7280", lineHeight: 1.5 }}>{p.desc}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 13, color: "#6B7280", marginTop: 16, marginBottom: 0, lineHeight: 1.6 }}>
          Each view is tailored to what that role needs to act on, drawing from the same underlying data. A role-based AI assistant could extend any view, allowing users to ask follow-up questions in natural language: "Tell me more about the B-Wing falls" or "What's the float pool cost breakdown for this weekend."
        </p>
      </div>

      {/* Governance & Build/Buy/Integrate */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E5E7EB", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A1A2E", marginBottom: 16 }}>Governance & build decisions</div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 0", minWidth: 280, padding: 16, background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E", marginBottom: 6 }}>Data governance</div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Senior living operates under HIPAA, state licensing, and resident data privacy requirements. As data flows between vendor systems and the briefing layer, governance needs to be built in from day one: what data crosses system boundaries, who has access to what level of detail, audit trails for every action. The Alliance for Connected Senior Care that Solera is already part of is navigating exactly this with shared data across Inspiren, ALIS, Senior Doc, and EmpowerMe. The governance patterns from that pilot would inform this platform.
            </p>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 280, padding: 16, background: "#F9FAFB", borderRadius: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E", marginBottom: 6 }}>Build vs. buy vs. integrate</div>
            <p style={{ fontSize: 13, color: "#4B5563", margin: 0, lineHeight: 1.6 }}>
              Not everything needs to be built custom. The role's job is evaluating that tradeoff for each capability. Some things (like the synthesis layer) are custom-build because no vendor does it. Some (like care revenue capture) are already solved by AllieHealth. Some (like care quality dashboards) might be served by deeper integration with Inspiren HQ. The framework is: what's the fastest path to the operator having the right information at the right time, and what's the most durable architecture for maintaining it?
            </p>
          </div>
        </div>
      </div>

      {/* What this prototype shows */}
      <div style={{ background: "#F0F9FF", borderRadius: 12, border: "1px solid #BAE6FD", padding: 28, marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#0C4A6E", marginBottom: 8 }}>What this prototype shows</div>
        <div style={{ fontSize: 14, color: "#0C4A6E", lineHeight: 1.7 }}>
          <p style={{ margin: "0 0 8px 0" }}>
            This is a working prototype, not a production tool. The data is illustrative, modeled on a real Solera community (Hunters Woods at Trails Edge, 220 units). Three sections are built out (Occupancy, Staffing, Care Quality) with three more scoped as next steps (Revenue, Sales, Compliance).
          </p>
          <p style={{ margin: "0 0 8px 0" }}>
            The architecture separates deterministic metrics (computed in code, auditable, no hallucination risk) from AI-generated narrative and action items. Industry benchmarks (NIC for occupancy, BLS for staffing) are retrieved contextually so the briefing isn't just showing numbers but explaining what they mean relative to the market. In production, the engine would surface its own operating cost per community per cycle for full transparency on unit economics.
          </p>
          <p style={{ margin: 0 }}>
            The point isn't the prototype. It's the vision of what becomes possible when you connect the systems Solera already has into a single operating surface that EDs actually want to use.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ paddingTop: 20, borderTop: "1px solid #E5E7EB", textAlign: "center" }}>
        <div style={{ fontSize: 12, color: "#9CA3AF" }}>
          Built by Aaron Bleiweiss · Prototype for Solera Senior Living
        </div>
      </div>
    </div>
  );
}

// ── BRIEFING PAGE ──

function BriefingPage() {
  const d = MOCK_DATA;
  const [occGoal, setOccGoal] = useState(d.occupancy.goal);
  const [hiringTargets, setHiringTargets] = useState({ CNA: 21, LPN: 21 });

  const occColor = (rate) => STATUS_COLORS[getStatus(rate, occGoal, occGoal - 5)];

  const incidentColor = (current, avg) => {
    if (avg === 0 && current === 0) return STATUS_COLORS.green;
    if (avg === 0 && current > 0) return STATUS_COLORS.yellow;
    if (current >= avg * 2) return STATUS_COLORS.red;
    if (current >= avg * 1.5) return STATUS_COLORS.yellow;
    return STATUS_COLORS.green;
  };

  return (
    <div>
      {/* Header */}
      <div style={{ background: "#1B5E7B", color: "#fff", padding: "20px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginBottom: 4 }}>Weekly Operations Briefing</div>
              <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{d.community.name}</h1>
              <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>{d.community.location} · {d.community.totalUnits} units</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{d.community.briefingDate}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>Reporting: {d.community.briefingWeek}</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, padding: "16px 0", borderTop: "1px solid rgba(255,255,255,0.15)" }}>
            {[
              { label: "Occupancy", value: `${d.occupancy.totalRate}%`, sub: `${d.occupancy.totalOccupied}/${d.community.totalUnits} units`, href: "#occupancy" },
              { label: "Net Move-Ins", value: `+${d.occupancy.netChange}`, sub: `${d.occupancy.moveIns} in / ${d.occupancy.moveOuts} out`, href: "#occupancy" },
              { label: "Open Shifts", value: d.staffing.shifts.gaps.length, sub: "next 7 days", href: "#staffing" },
              { label: "Open Roles", value: d.staffing.openPositions.reduce((a, p) => a + p.count, 0), sub: `${d.staffing.candidPipeline.readyForInterview} interview-ready`, href: "#staffing" },
              { label: "Incidents", value: d.careQuality.incidents.falls.thisWeek + d.careQuality.incidents.hospitalizations.thisWeek, sub: `${d.careQuality.incidents.falls.thisWeek} falls`, href: "#care-quality" },
            ].map((s, i) => (
              <a key={i} href={s.href} style={{ textAlign: "center", flex: "1 1 0", textDecoration: "none", color: "inherit", borderRadius: 8, padding: "4px 0", transition: "background 0.15s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.08)"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", opacity: 0.6, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>{s.sub}</div>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px 60px" }}>
        {/* Wins */}
        <div style={{ paddingTop: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 18 }}>🏆</span>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "#166534" }}>Wins This Week</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {d.wins.map((w, i) => <WinItem key={i} item={w} />)}
          </div>
        </div>

        {/* Priorities */}
        <div style={{ paddingTop: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 18 }}>🔴</span>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Attention Needed Today</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
            {d.priorityActions.filter(a => a.timeframe === "today").map((a, i) => <ActionItem key={a.id} item={a} index={i + 1} />)}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 18 }}>🟡</span>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Attention Needed This Week</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {d.priorityActions.filter(a => a.timeframe === "week").map((a, i) => <ActionItem key={a.id} item={a} index={i + 1 + d.priorityActions.filter(x => x.timeframe === "today").length} />)}
          </div>
        </div>

        <div style={{ marginTop: 32, borderTop: "2px solid #E5E7EB", paddingTop: 8 }}><ColorKey /></div>

        {/* OCCUPANCY */}
        <SectionHeader icon="🏠" title="Occupancy & Census" id="occupancy" />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <MetricCard label="Overall Occupancy" value={d.occupancy.totalRate} unit="%" sub={`${d.occupancy.totalOccupied} of ${d.community.totalUnits} units`} trend={`${d.occupancy.totalRate > d.occupancy.priorWeekRate ? "↑" : "→"} from ${d.occupancy.priorWeekRate}% last week`} color={occColor(d.occupancy.totalRate)} />
          <MetricCard label="Net Change" value={`+${d.occupancy.netChange}`} unit="units" sub={`${d.occupancy.moveIns} move-ins, ${d.occupancy.moveOuts} move-outs`} />
          <MetricCard label="Tours This Week" value={d.occupancy.pipeline.toursCompleted} unit={`of ${d.occupancy.pipeline.toursScheduled}`} sub={`${d.occupancy.pipeline.qualifiedLeads} qualified leads`} />
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Your Occupancy Goal</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input type="number" value={occGoal} onChange={(e) => setOccGoal(Number(e.target.value))} style={{ width: 56, padding: "4px 8px", border: "1px solid #D1D5DB", borderRadius: 6, fontSize: 13, textAlign: "center" }} />
              <span style={{ fontSize: 13, color: "#6B7280" }}>%</span>
            </div>
          </div>
          <GoalBar current={d.occupancy.totalRate} goal={occGoal} benchmark={d.occupancy.benchmark} label="Overall Community" />
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB", marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Occupancy by Care Level</div>
          <DataTable headers={["Segment", "Units", "Occupied", "Rate", "Prior Wk", "NIC Avg", "vs Goal"]}
            rows={d.occupancy.segments.map(s => {
              const gap = s.rate - occGoal;
              return [s.label, s.units, s.occupied, { value: `${s.rate}%`, color: occColor(s.rate), bold: true }, `${s.priorWeek}%`, `${s.benchmark}%`, { value: `${gap >= 0 ? "+" : ""}${gap.toFixed(1)}%`, color: occColor(s.rate) }];
            })} />
          <ContextNote>NIC Q1 2026 regional benchmarks for Northern Virginia IL/AL/MC communities. IL occupancy (90.0%) is below the NIC average of 91.5% for the region. MC dropped 3.3 pts this week due to 1 move-out (small denominator effect in a 30-unit segment).</ContextNote>
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB" }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Vacancy Duration</div>
          <DataTable headers={["Segment", "Vacant Units", "Avg Days Vacant", "Portfolio Avg", "Status"]}
            rows={d.occupancy.vacantUnits.map(v => {
              const over = v.avgDaysVacant > v.portfolioAvg;
              return [v.segment, v.count, `${v.avgDaysVacant} days`, `${v.portfolioAvg} days`, { value: over ? `${v.avgDaysVacant - v.portfolioAvg}d above avg` : "On track", color: over ? STATUS_COLORS.red : STATUS_COLORS.green, bold: true }];
            })} />
          <ActionBox>12 IL units vacant with 38-day avg duration (10 days above portfolio avg of 28). {d.occupancy.pipeline.stalledLeads} qualified leads have stalled {d.occupancy.pipeline.stalledDays}+ days without a scheduled tour. At current IL rates, each filled unit represents ~$4,500-6,000/month in revenue. Recommend prioritizing outreach and tour scheduling this week.</ActionBox>
        </div>

        {/* STAFFING */}
        <SectionHeader icon="👥" title="Staffing & Labor" id="staffing" />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <MetricCard label="Open Positions" value={3} sub="2 CNA, 1 LPN" />
          <MetricCard label="Shift Coverage" value={`${Math.round((d.staffing.shifts.covered / d.staffing.shifts.totalNext7Days) * 100)}%`} sub={`${d.staffing.shifts.gaps.length} gaps next 7 days`} color={d.staffing.shifts.gaps.length === 0 ? STATUS_COLORS.green : d.staffing.shifts.gaps.length <= 2 ? STATUS_COLORS.yellow : STATUS_COLORS.red} />
          <MetricCard label="Overtime" value={`${d.staffing.overtime.currentPeriod}%`} sub={`Budget target: ${d.staffing.overtime.budgetTarget}%`} trend={`↑ from ${d.staffing.overtime.priorPeriod}% prior period`} color={d.staffing.overtime.currentPeriod > d.staffing.overtime.budgetTarget * 1.5 ? STATUS_COLORS.red : d.staffing.overtime.currentPeriod > d.staffing.overtime.budgetTarget ? STATUS_COLORS.yellow : STATUS_COLORS.green} />
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB", marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Open Shifts — Next 7 Days</div>
          <DataTable headers={["Day", "Shift", "Role", "Wing"]} rows={d.staffing.shifts.gaps.map(g => [{ value: g.day, bold: true }, g.shift, g.role, g.wing])} />
          <ActionBox>3 CNA shifts uncovered this weekend. Overtime already {d.staffing.overtime.currentPeriod}% above budget (est. ${d.staffing.overtime.estimatedCostOverrun} cost overrun this period). Float pool fill estimated at $680. OT approval estimated at $520 but pushes OT ratio to ~17%. Decision needed by Thursday for weekend coverage.</ActionBox>
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Hiring Pipeline</div>
            <span style={{ fontSize: 11, color: "#6B7280", background: "#F3F4F6", padding: "2px 8px", borderRadius: 4 }}>via Candid AI Screening</span>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            {[
              { label: "Applied this week", value: d.staffing.candidPipeline.applicationsThisWeek },
              { label: "AI screenings completed", value: d.staffing.candidPipeline.aiScreeningsCompleted },
              { label: "Passed threshold", value: `${d.staffing.candidPipeline.readyForInterview} candidates` },
              { label: "Avg to hiring manager", value: d.staffing.candidPipeline.avgTimeToHiringManager },
            ].map((m, i) => (
              <div key={i} style={{ flex: "1 1 0", minWidth: 120, padding: "8px 12px", background: "#F9FAFB", borderRadius: 8 }}>
                <div style={{ fontSize: 10, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>{m.label}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#1B5E7B", marginTop: 2 }}>{m.value}</div>
              </div>
            ))}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>
                {["Role", "Open", "Days Open", "Target", "Screened", "Interview-Ready"].map((h, i) => (
                  <th key={i} style={{ textAlign: i === 0 ? "left" : "right", padding: "8px 12px", borderBottom: "2px solid #E5E7EB", color: "#6B7280", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {d.staffing.openPositions.map((p, ri) => {
                  const target = hiringTargets[p.role] || 21;
                  const overTarget = p.avgDaysOpen > target;
                  return (
                    <tr key={ri}>
                      <td style={{ textAlign: "left", padding: "10px 12px", borderBottom: "1px solid #F3F4F6" }}>{p.role}</td>
                      <td style={{ textAlign: "right", padding: "10px 12px", borderBottom: "1px solid #F3F4F6" }}>{p.count}</td>
                      <td style={{ textAlign: "right", padding: "10px 12px", borderBottom: "1px solid #F3F4F6", color: overTarget ? STATUS_COLORS.red : STATUS_COLORS.green, fontWeight: 600 }}>{p.avgDaysOpen}d</td>
                      <td style={{ textAlign: "right", padding: "10px 12px", borderBottom: "1px solid #F3F4F6" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <input type="number" value={target} onChange={(e) => setHiringTargets(prev => ({ ...prev, [p.role]: Number(e.target.value) }))} style={{ width: 42, padding: "2px 4px", border: "1px solid #D1D5DB", borderRadius: 4, fontSize: 13, textAlign: "center" }} />
                          <span style={{ fontSize: 12, color: "#9CA3AF" }}>d</span>
                        </div>
                      </td>
                      <td style={{ textAlign: "right", padding: "10px 12px", borderBottom: "1px solid #F3F4F6" }}>{p.candidatesScreened}</td>
                      <td style={{ textAlign: "right", padding: "10px 12px", borderBottom: "1px solid #F3F4F6", color: "#1B5E7B", fontWeight: 600 }}>{p.pastThreshold}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ContextNote>Candid AI screening enables application-to-hiring-manager review in avg 22 hours (vs industry avg of 5-7 days for manual screening). {d.staffing.candidPipeline.readyForInterview} candidates are past the screening threshold and ready for hiring manager interviews.</ContextNote>
          <ActionBox>2 CNA roles open {d.staffing.openPositions[0].avgDaysOpen} days (above {hiringTargets.CNA}-day target). 3 screened candidates are ready for interview. Scheduling this week could close both CNA gaps and reduce weekend overtime dependency.</ActionBox>
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB" }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Turnover Snapshot</div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <MetricCard label="30-Day Separations" value={d.staffing.turnover.thirtyDay} />
            <MetricCard label="90-Day New-Hire Loss" value={d.staffing.turnover.ninetyDay} />
            <MetricCard label="Annualized Rate" value={`${d.staffing.turnover.annualizedRate}%`} sub={`Industry avg: ${d.staffing.turnover.industryAvg}%`} color={d.staffing.turnover.annualizedRate <= d.staffing.turnover.industryAvg ? STATUS_COLORS.green : STATUS_COLORS.red} trend={d.staffing.turnover.annualizedRate <= d.staffing.turnover.industryAvg ? "Below industry average" : "Above industry average"} />
          </div>
        </div>

        {/* CARE QUALITY */}
        <SectionHeader icon="🩺" title="Care Quality & Risk" id="care-quality" />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <MetricCard label="Falls" value={d.careQuality.incidents.falls.thisWeek} sub={`30-day avg: ${d.careQuality.incidents.falls.thirtyDayAvg}`} trend={`${((d.careQuality.incidents.falls.thisWeek / d.careQuality.incidents.falls.thirtyDayAvg - 1) * 100).toFixed(0)}% above average`} color={incidentColor(d.careQuality.incidents.falls.thisWeek, d.careQuality.incidents.falls.thirtyDayAvg)} />
          <MetricCard label="Hospitalizations" value={d.careQuality.incidents.hospitalizations.thisWeek} sub={`30-day avg: ${d.careQuality.incidents.hospitalizations.thirtyDayAvg}`} color={incidentColor(d.careQuality.incidents.hospitalizations.thisWeek, d.careQuality.incidents.hospitalizations.thirtyDayAvg)} />
          <MetricCard label="Medication Errors" value={d.careQuality.incidents.medErrors.thisWeek} sub={`30-day avg: ${d.careQuality.incidents.medErrors.thirtyDayAvg}`} color={incidentColor(d.careQuality.incidents.medErrors.thisWeek, d.careQuality.incidents.medErrors.thirtyDayAvg)} />
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB", marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "#DC2626" }}>⚠ Fall Incidents — Pattern Detected</div>
          <DataTable headers={["Resident", "Wing", "Day", "Time", "Injury", "Notes"]}
            rows={d.careQuality.fallDetail.map(f => [f.resident, { value: f.wing, bold: true }, f.day, f.time, { value: f.injury, color: f.injury === "No injury" ? STATUS_COLORS.green : STATUS_COLORS.yellow }, f.notes])} />
          <ContextNote>All 3 falls occurred in B-Wing. Resident A fell twice at the same location (near bathroom, overnight). This pattern suggests environmental or care plan factors rather than isolated incidents. Virginia Assisted Living regulations require incident documentation and care plan review for repeat falls.</ContextNote>
          <ActionBox>(1) Care plan review for Resident A with PT consult. (2) Environmental assessment of B-Wing bathroom area (lighting, grab bars, floor surface). (3) Consider adjusting Inspiren alert sensitivity for B-Wing overnight monitoring. (4) Document pattern in incident log per Virginia ALF regulatory requirements.</ActionBox>
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: "1px solid #E5E7EB" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Response & Monitoring</div>
            <span style={{ fontSize: 11, color: "#6B7280", background: "#F3F4F6", padding: "2px 8px", borderRadius: 4 }}>via Inspiren</span>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <MetricCard label="Avg Response Time" value={d.careQuality.inspiren.avgResponseTime} unit="sec" sub={`Target: ≤${d.careQuality.inspiren.responseTarget}s`} color={d.careQuality.inspiren.avgResponseTime <= d.careQuality.inspiren.responseTarget ? STATUS_COLORS.green : STATUS_COLORS.yellow} />
            <MetricCard label="Alerts Triggered" value={d.careQuality.inspiren.alertsTriggered} sub={`${d.careQuality.inspiren.alertsResolved} resolved (${Math.round(d.careQuality.inspiren.alertsResolved / d.careQuality.inspiren.alertsTriggered * 100)}%)`} />
            <MetricCard label="Avg Resolution" value={d.careQuality.inspiren.avgResolutionTime} />
          </div>
        </div>

        {/* Coming Soon */}
        <div style={{ paddingTop: 40 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#9CA3AF", marginBottom: 12 }}>Coming Soon</div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[
              { icon: "💰", title: "Revenue & Care Capture", sub: "Care revenue per resident, unbilled care identification, documentation compliance. AllieHealth is already surfacing this data portfolio-wide (4.4x ROI at Modena Cherry Creek). The briefing brings it alongside occupancy and staffing so the full picture is in one place." },
              { icon: "📈", title: "Sales & Marketing", sub: "Lead sources, conversion funnel, competitive pricing. WelcomeHome integration." },
              { icon: "✅", title: "Compliance & Training", sub: "Inspection readiness, staff certifications, documentation gaps. ALIS EHR + AllieHealth integration." },
            ].map((s, i) => (
              <div key={i} style={{ flex: "1 1 0", minWidth: 200, padding: 16, background: "#fff", borderRadius: 10, border: "1px dashed #D1D5DB", opacity: 0.7 }}>
                <div style={{ fontSize: 20, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#6B7280" }}>{s.title}</div>
                <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 48, paddingTop: 20, borderTop: "1px solid #E5E7EB", textAlign: "center" }}>
          <div style={{ fontSize: 12, color: "#9CA3AF" }}>Prototype by Aaron Bleiweiss · Data is illustrative · Built to demonstrate the AI-enabled operating platform vision</div>
        </div>
      </div>
    </div>
  );
}

// ── COO PORTFOLIO PAGE ──

const PORTFOLIO_DATA = {
  date: "June 16, 2026",
  week: "June 9 – June 15, 2026",
  communities: [
    { name: "Hunters Woods at Trails Edge", location: "Reston, VA", units: 220, care: "IL / AL / MC", occupancy: 89.1, occGoal: 95, openShifts: 3, openRoles: 3, falls: 3, fallAvg: 1.5, hosp: 0, medErr: 0, overtime: 14.2, otBudget: 8.0 },
    { name: "Modena Cherry Creek", location: "Denver, CO", units: 185, care: "IL / AL / MC", occupancy: 93.2, occGoal: 95, openShifts: 1, openRoles: 1, falls: 1, fallAvg: 1.2, hosp: 0, medErr: 0, overtime: 6.5, otBudget: 8.0 },
    { name: "Echo Lake", location: "Malvern, PA", units: 200, care: "IL / AL / MC", occupancy: 96.0, occGoal: 95, openShifts: 0, openRoles: 0, falls: 0, fallAvg: 0.8, hosp: 0, medErr: 0, overtime: 5.2, otBudget: 8.0 },
    { name: "Lumina Las Vegas", location: "Las Vegas, NV", units: 72, care: "MC", occupancy: 86.1, occGoal: 90, openShifts: 2, openRoles: 2, falls: 2, fallAvg: 1.8, hosp: 1, medErr: 0, overtime: 11.3, otBudget: 8.0 },
    { name: "Daylesford Crossing", location: "Paoli, PA", units: 108, care: "PC / MC", occupancy: 91.7, occGoal: 93, openShifts: 0, openRoles: 1, falls: 1, fallAvg: 1.0, hosp: 0, medErr: 0, overtime: 7.8, otBudget: 8.0 },
    { name: "Edgeworth Park at Newtown", location: "Williamsburg, VA", units: 96, care: "AL / MC", occupancy: 88.5, occGoal: 92, openShifts: 2, openRoles: 2, falls: 0, fallAvg: 0.6, hosp: 0, medErr: 1, overtime: 9.1, otBudget: 8.0 },
    { name: "Modena Reserve at Kensington", location: "Kensington, MD", units: 145, care: "IL / AL / MC", occupancy: 94.5, occGoal: 95, openShifts: 1, openRoles: 0, falls: 1, fallAvg: 1.1, hosp: 0, medErr: 0, overtime: 4.9, otBudget: 8.0 },
    { name: "Trulee Evanston", location: "Evanston, IL", units: 160, care: "IL / AL / MC", occupancy: 91.3, occGoal: 94, openShifts: 0, openRoles: 1, falls: 1, fallAvg: 1.3, hosp: 0, medErr: 0, overtime: 6.0, otBudget: 8.0 },
    { name: "Modena Reserve at Bethesda", location: "Bethesda, MD", units: 130, care: "AL / MC", occupancy: 87.7, occGoal: 93, openShifts: 4, openRoles: 3, falls: 2, fallAvg: 0.9, hosp: 0, medErr: 0, overtime: 16.8, otBudget: 8.0 },
    { name: "Reserve at Lake Austin", location: "Austin, TX", units: 175, care: "IL / AL / MC", occupancy: 92.6, occGoal: 94, openShifts: 1, openRoles: 1, falls: 0, fallAvg: 0.7, hosp: 0, medErr: 0, overtime: 5.5, otBudget: 8.0 },
    { name: "Artisan at Hudson", location: "Hudson, MA", units: 165, care: "IL / AL / MC", occupancy: 88.5, occGoal: 93, openShifts: 1, openRoles: 2, falls: 1, fallAvg: 1.0, hosp: 0, medErr: 0, overtime: 7.2, otBudget: 8.0 },
    { name: "Modena Cary", location: "Cary, NC", units: 110, care: "IL", occupancy: 94.5, occGoal: 95, openShifts: 0, openRoles: 0, falls: 0, fallAvg: 0.3, hosp: 0, medErr: 0, overtime: 3.1, otBudget: 8.0 },
    { name: "Modena Green Oaks", location: "Lake Bluff, IL", units: 155, care: "IL / AL / MC", occupancy: 91.0, occGoal: 94, openShifts: 1, openRoles: 1, falls: 1, fallAvg: 1.1, hosp: 0, medErr: 0, overtime: 6.8, otBudget: 8.0 },
    { name: "Plush Mills", location: "Wallingford, PA", units: 140, care: "IL / AL", occupancy: 93.6, occGoal: 95, openShifts: 0, openRoles: 1, falls: 0, fallAvg: 0.5, hosp: 0, medErr: 0, overtime: 4.4, otBudget: 8.0 },
    { name: "The 501 at Mattison Estate", location: "Ambler, PA", units: 120, care: "IL / AL / MC", occupancy: 90.8, occGoal: 93, openShifts: 1, openRoles: 1, falls: 1, fallAvg: 0.9, hosp: 0, medErr: 0, overtime: 7.5, otBudget: 8.0 },
  ],
  portfolioWins: [
    { icon: "📈", title: "Portfolio occupancy up 0.4% week-over-week", detail: "12 of 15 communities held or improved. Echo Lake hit 96%, above its 95% goal." },
    { icon: "⚡", title: "Candid screening live across all communities", detail: "Portfolio-wide avg time to hiring manager: 24 hours. 12 candidates interview-ready across the portfolio this week." },
    { icon: "🩺", title: "Zero medication errors portfolio-wide", detail: "Clean week across all 15 communities. Second consecutive week at zero." },
  ],
};

function PortfolioPage({ onDrillDown }) {
  const pd = PORTFOLIO_DATA;
  const totalUnits = pd.communities.reduce((a, c) => a + c.units, 0);
  const totalOccupied = pd.communities.reduce((a, c) => a + Math.round(c.units * c.occupancy / 100), 0);
  const avgOccupancy = (totalOccupied / totalUnits * 100).toFixed(1);
  const totalOpenShifts = pd.communities.reduce((a, c) => a + c.openShifts, 0);
  const totalOpenRoles = pd.communities.reduce((a, c) => a + c.openRoles, 0);
  const totalFalls = pd.communities.reduce((a, c) => a + c.falls, 0);
  const totalHosp = pd.communities.reduce((a, c) => a + c.hosp, 0);

  const todayItems = [
    ...pd.communities.filter(c => c.overtime > c.otBudget * 1.5).map(c => ({
      severity: "high", title: `${c.name}: overtime at ${c.overtime}% (budget ${c.otBudget}%)`
    })),
    ...pd.communities.filter(c => c.falls >= c.fallAvg * 2 && c.falls > 1).map(c => ({
      severity: "high", title: `${c.name}: ${c.falls} falls this week (${((c.falls/c.fallAvg-1)*100).toFixed(0)}% above avg)`
    })),
    ...pd.communities.filter(c => c.openShifts >= 3).map(c => ({
      severity: "high", title: `${c.name}: ${c.openShifts} open shifts this weekend`
    })),
  ];

  const weekItems = [
    ...pd.communities.filter(c => c.occupancy < c.occGoal - 5).map(c => ({
      severity: "medium", title: `${c.name}: occupancy ${c.occupancy}% (goal ${c.occGoal}%)`
    })),
    ...pd.communities.filter(c => c.openRoles >= 2 && c.overtime <= c.otBudget * 1.5).map(c => ({
      severity: "medium", title: `${c.name}: ${c.openRoles} open roles, interview scheduling recommended`
    })),
  ];

  const tileStatus = (c) => {
    const issues = [];
    if (c.overtime > c.otBudget * 1.5) issues.push("high");
    if (c.falls >= c.fallAvg * 2 && c.falls > 1) issues.push("high");
    if (c.openShifts >= 3) issues.push("high");
    if (c.occupancy < c.occGoal - 5) issues.push("medium");
    if (c.overtime > c.otBudget) issues.push("medium");
    if (c.openShifts > 0) issues.push("medium");
    if (issues.includes("high")) return "high";
    if (issues.includes("medium")) return "medium";
    return "good";
  };

  const tileBorder = { high: "#EF4444", medium: "#F59E0B", good: "#22C55E" };

  return (
    <div>
      <div style={{ background: "#7C3AED", color: "#fff", padding: "20px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginBottom: 4 }}>Portfolio Operations Briefing</div>
              <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Solera Senior Living</h1>
              <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>{pd.communities.length} communities · {totalUnits} units</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{pd.date}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>Reporting: {pd.week}</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, padding: "16px 0", borderTop: "1px solid rgba(255,255,255,0.15)" }}>
            {[
              { label: "Avg Occupancy", value: `${avgOccupancy}%`, sub: `${totalOccupied} / ${totalUnits} units` },
              { label: "Open Shifts", value: totalOpenShifts, sub: "across portfolio" },
              { label: "Open Roles", value: totalOpenRoles, sub: "across portfolio" },
              { label: "Falls", value: totalFalls, sub: `${totalHosp} hospitalizations` },
              { label: "Communities", value: pd.communities.length, sub: `${pd.communities.filter(c => tileStatus(c) === "good").length} on track` },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center", flex: "1 1 0" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", opacity: 0.6, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px 60px" }}>
        {/* Wins */}
        <div style={{ paddingTop: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 18 }}>🏆</span>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "#166534" }}>Portfolio Wins This Week</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {pd.portfolioWins.map((w, i) => <WinItem key={i} item={w} />)}
          </div>
        </div>

        {/* Priorities - Today */}
        {todayItems.length > 0 && (
          <div style={{ paddingTop: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 18 }}>🔴</span>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Attention Needed Today</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {todayItems.map((item, i) => {
                const colors = SEVERITY_STYLES[item.severity];
                return (
                  <div key={i} style={{ background: colors.bg, borderLeft: `4px solid ${colors.border}`, borderRadius: "0 8px 8px 0", padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", background: colors.border, color: "#fff", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{item.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Priorities - This Week */}
        {weekItems.length > 0 && (
          <div style={{ paddingTop: todayItems.length > 0 ? 20 : 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 18 }}>🟡</span>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Attention Needed This Week</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {weekItems.map((item, i) => {
                const colors = SEVERITY_STYLES[item.severity];
                return (
                  <div key={i} style={{ background: colors.bg, borderLeft: `4px solid ${colors.border}`, borderRadius: "0 8px 8px 0", padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", background: colors.border, color: "#fff", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{item.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Community tiles */}
        <div style={{ paddingTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 18 }}>🏘️</span>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Communities</h2>
            <div style={{ display: "flex", gap: 10, marginLeft: "auto", fontSize: 11, color: "#6B7280" }}>
              {[{ c: "#22C55E", l: "On track" }, { c: "#F59E0B", l: "Monitor" }, { c: "#EF4444", l: "Attention" }].map((s, i) => (
                <span key={i} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.c, display: "inline-block" }} />{s.l}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {pd.communities.map((c, i) => {
              const status = tileStatus(c);
              const occColor = c.occupancy >= c.occGoal ? "#16A34A" : c.occupancy >= c.occGoal - 5 ? "#D97706" : "#DC2626";
              return (
                <div
                  key={i}
                  onClick={() => onDrillDown(c.name)}
                  style={{
                    background: "#fff", borderRadius: 10, padding: "16px 20px",
                    border: "1px solid #E5E7EB", borderLeft: `4px solid ${tileBorder[status]}`,
                    cursor: "pointer", transition: "box-shadow 0.15s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)"}
                  onMouseLeave={(e) => e.currentTarget.style.boxShadow = "none"}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A2E" }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: "#9CA3AF" }}>{c.location} · {c.units} units · {c.care}</div>
                    </div>
                    <span style={{ fontSize: 11, color: "#9CA3AF" }}>→</span>
                  </div>
                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 10, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Occupancy</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: occColor }}>{c.occupancy}%</div>
                      <div style={{ fontSize: 10, color: "#9CA3AF" }}>goal {c.occGoal}%</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Shifts</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: c.openShifts === 0 ? "#16A34A" : c.openShifts <= 2 ? "#D97706" : "#DC2626" }}>{c.openShifts}</div>
                      <div style={{ fontSize: 10, color: "#9CA3AF" }}>open</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Falls</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: c.falls >= c.fallAvg * 2 && c.falls > 1 ? "#DC2626" : c.falls >= c.fallAvg * 1.5 ? "#D97706" : "#16A34A" }}>{c.falls}</div>
                      <div style={{ fontSize: 10, color: "#9CA3AF" }}>avg {c.fallAvg}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Overtime</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: c.overtime > c.otBudget * 1.5 ? "#DC2626" : c.overtime > c.otBudget ? "#D97706" : "#16A34A" }}>{c.overtime}%</div>
                      <div style={{ fontSize: 10, color: "#9CA3AF" }}>budget {c.otBudget}%</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: 48, paddingTop: 20, borderTop: "1px solid #E5E7EB", textAlign: "center" }}>
          <div style={{ fontSize: 12, color: "#9CA3AF" }}>Prototype by Aaron Bleiweiss · Data is illustrative · Built to demonstrate the AI-enabled operating platform vision</div>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──

export default function SoleraApp() {
  const [page, setPage] = useState("overview");

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", background: "#F8F9FA", minHeight: "100vh", color: "#1A1A2E" }}>
      {/* Nav */}
      <div style={{ background: "#1B5E7B", padding: "0 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "12px 0" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: "0.02em" }}>SOLERA</span>
            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.5)" }}>·</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>Community Operations Briefing</span>
          </div>
          <div style={{ display: "flex", gap: 0 }}>
            {[
              { id: "overview", label: "Overview" },
              { id: "portfolio", label: "Portfolio (COO)" },
              { id: "briefing", label: "Community (ED)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPage(tab.id)}
                style={{
                  padding: "12px 20px",
                  background: "transparent",
                  border: "none",
                  borderBottom: page === tab.id ? "2px solid #fff" : "2px solid transparent",
                  color: page === tab.id ? "#fff" : "rgba(255,255,255,0.6)",
                  fontSize: 13,
                  fontWeight: page === tab.id ? 600 : 400,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {page === "overview" && <OverviewPage />}
      {page === "portfolio" && <PortfolioPage onDrillDown={() => setPage("briefing")} />}
      {page === "briefing" && <BriefingPage />}
    </div>
  );
}
