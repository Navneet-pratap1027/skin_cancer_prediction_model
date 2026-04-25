import React from "react";

const ITEMS = [
  { key: "atypical_pigment_network", label: "Atypical pigment network", weight: "Major" },
  { key: "blue_white_veil", label: "Blue-whitish veil", weight: "Major" },
  { key: "atypical_vascular_pattern", label: "Atypical vascular pattern", weight: "Major" },
  { key: "irregular_streaks", label: "Irregular streaks", weight: "Minor" },
  { key: "irregular_pigmentation", label: "Irregular pigmentation", weight: "Minor" },
  { key: "irregular_dots_globules", label: "Irregular dots / globules", weight: "Minor" },
  { key: "regression_structures", label: "Regression structures", weight: "Minor" },
];

const STATE = {
  0: { label: "Absent", color: "#7CA982", bg: "rgba(124,169,130,0.12)" },
  1: { label: "Present (minor)", color: "#B4843F", bg: "rgba(224,169,109,0.15)" },
  2: { label: "Present (major)", color: "#C87967", bg: "rgba(200,121,103,0.12)" },
};

export default function SevenPointCard({ sevenPoint }) {
  if (!sevenPoint) return null;
  const total = sevenPoint.total ?? 0;
  const tone =
    total >= 3
      ? { color: "#C87967", bg: "rgba(200,121,103,0.10)", label: "Melanoma suspicion" }
      : total >= 1
      ? { color: "#B4843F", bg: "rgba(224,169,109,0.15)", label: "Borderline" }
      : { color: "#5E8A66", bg: "rgba(124,169,130,0.12)", label: "Reassuring" };

  return (
    <div className="card" data-testid="seven-point-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="overline">Dermoscopic 7-point</p>
          <h3 className="font-heading text-xl font-semibold mt-1 text-[#1A2421]">
            Argenziano checklist
          </h3>
          <p className="text-xs text-[#5C6B64] mt-1">
            Major = 2, Minor = 1. Total ≥ 3 raises melanoma suspicion.
          </p>
        </div>
        <div
          className="shrink-0 px-4 py-2 rounded-2xl text-right"
          style={{ background: tone.bg }}
          data-testid="seven-point-total"
        >
          <p className="overline" style={{ color: tone.color, opacity: 0.85 }}>
            Score
          </p>
          <p
            className="font-heading text-2xl font-bold leading-none"
            style={{ color: tone.color }}
          >
            {total}/14
          </p>
          <p
            className="text-[10px] uppercase tracking-wider font-semibold mt-0.5"
            style={{ color: tone.color }}
          >
            {tone.label}
          </p>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-[#E6E2D8]">
        {ITEMS.map((it) => {
          const v = sevenPoint[it.key] ?? 0;
          const s = STATE[v];
          return (
            <li
              key={it.key}
              className="py-2.5 flex items-center justify-between gap-3"
              data-testid={`sp-${it.key}`}
            >
              <div className="min-w-0">
                <p className="text-sm text-[#1A2421] truncate">{it.label}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#9CA89E] font-mono">
                  {it.weight}
                </p>
              </div>
              <span
                className="shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{ background: s.bg, color: s.color }}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
