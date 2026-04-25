import React from "react";
import { motion } from "framer-motion";

const CRITERIA = [
  { key: "asymmetry", letter: "A", label: "Asymmetry", desc: "Axial / structural symmetry" },
  { key: "border", letter: "B", label: "Border", desc: "Edge regularity & sharpness" },
  { key: "color", letter: "C", label: "Color", desc: "Variegation & distribution" },
  { key: "diameter", letter: "D", label: "Diameter", desc: "Size estimation (concern >6mm)" },
  { key: "evolution", letter: "E", label: "Evolution", desc: "Change over time" },
];

function severity(score) {
  if (score >= 0.66) return { label: "High", color: "#C87967", bg: "rgba(200,121,103,0.10)" };
  if (score >= 0.34) return { label: "Moderate", color: "#B4843F", bg: "rgba(224,169,109,0.15)" };
  return { label: "Low", color: "#5E8A66", bg: "rgba(124,169,130,0.12)" };
}

export default function ABCDECard({ abcde }) {
  if (!abcde) return null;
  const totalSev = severity(abcde.total_score);

  return (
    <div className="card" data-testid="abcde-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="overline">Clinical Checklist</p>
          <h3 className="font-heading text-xl font-semibold mt-1 text-[#1A2421]">
            ABCDE breakdown
          </h3>
          <p className="text-xs text-[#5C6B64] mt-1">
            Each criterion scored 0 (benign) → 1 (concerning)
          </p>
        </div>
        <div
          className="text-right shrink-0 px-4 py-2 rounded-2xl"
          style={{ background: totalSev.bg }}
          data-testid="abcde-total"
        >
          <p
            className="overline"
            style={{ color: totalSev.color, opacity: 0.8 }}
          >
            Aggregate
          </p>
          <p
            className="font-heading text-2xl font-bold leading-none"
            style={{ color: totalSev.color }}
          >
            {(abcde.total_score * 100).toFixed(0)}
          </p>
          <p
            className="text-[10px] uppercase tracking-wider font-semibold mt-0.5"
            style={{ color: totalSev.color }}
          >
            {totalSev.label}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {CRITERIA.map((c, idx) => {
          const item = abcde[c.key] || { score: 0, note: "" };
          const sev = severity(item.score);
          const pct = (item.score * 100).toFixed(0);
          return (
            <motion.div
              key={c.key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="flex items-start gap-4 p-3 rounded-xl border border-[#E6E2D8] bg-white"
              data-testid={`abcde-${c.key}`}
            >
              <div
                className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-lg"
                style={{ background: sev.bg, color: sev.color }}
              >
                {c.letter}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div>
                    <p className="text-sm font-semibold text-[#1A2421]">
                      {c.label}
                    </p>
                    <p className="text-[11px] text-[#5C6B64] -mt-0.5">
                      {c.desc}
                    </p>
                  </div>
                  <span
                    className="text-sm font-mono shrink-0"
                    style={{ color: sev.color }}
                  >
                    {pct}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F0EDE3] overflow-hidden mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: sev.color }}
                  />
                </div>
                {item.note && (
                  <p className="text-xs text-[#5C6B64] leading-snug">
                    {item.note}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
