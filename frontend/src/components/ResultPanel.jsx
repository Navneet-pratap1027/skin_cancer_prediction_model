import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, ArrowRight } from "lucide-react";
import ABCDECard from "@/components/ABCDECard";
import SevenPointCard from "@/components/SevenPointCard";

const RISK_TOKENS = {
  high: {
    bg: "rgba(200,121,103,0.10)",
    fg: "#C87967",
    bar: "#C87967",
    label: "High Concern",
    Icon: AlertTriangle,
  },
  medium: {
    bg: "rgba(224,169,109,0.12)",
    fg: "#B4843F",
    bar: "#E0A96D",
    label: "Monitor",
    Icon: Info,
  },
  low: {
    bg: "rgba(124,169,130,0.12)",
    fg: "#5E8A66",
    bar: "#7CA982",
    label: "Low Concern",
    Icon: CheckCircle2,
  },
};

const ORDER = ["mel", "bcc", "akiec", "bkl", "nv", "df", "vasc"];

export default function ResultPanel({ result }) {
  if (!result) return null;
  const risk = RISK_TOKENS[result.risk_level] || RISK_TOKENS.low;
  const RiskIcon = risk.Icon;

  // sorted probabilities, predicted first then by probability desc
  const sortedProbs = [...result.probabilities].sort((a, b) => {
    if (a.key === result.predicted_key) return -1;
    if (b.key === result.predicted_key) return 1;
    return b.probability - a.probability;
  });

  const allProbs = sortedProbs.slice(0, 7);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
      data-testid="result-panel"
    >
      {/* Top diagnosis card */}
      <div className="card relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"
          style={{ background: risk.bar }}
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="overline">Step 02 · Result</p>
              <h2
                className="font-heading text-3xl sm:text-4xl font-bold mt-2 leading-tight text-[#1A2421]"
                data-testid="predicted-name"
              >
                {result.predicted_full_name}
              </h2>
              <p className="text-sm text-[#5C6B64] mt-1.5 font-mono">
                Code · {result.predicted_code}
              </p>
            </div>
            <span
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: risk.bg, color: risk.fg }}
              data-testid="risk-badge"
            >
              <RiskIcon size={13} /> {risk.label}
            </span>
          </div>

          {/* confidence ring */}
          <div className="mt-6 flex items-center gap-6">
            <ConfidenceRing value={result.confidence} color={risk.bar} />
            <div className="flex-1">
              <p className="overline">Confidence</p>
              <p
                className="font-heading text-4xl font-bold text-[#1A2421] mt-1"
                data-testid="confidence-value"
              >
                {(result.confidence * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-[#5C6B64] mt-1">
                Based on dermoscopic feature analysis
              </p>
            </div>
          </div>

          <p
            className="mt-6 text-[#1A2421] leading-relaxed"
            data-testid="description-text"
          >
            {result.description}
          </p>

          {result.visual_observations && (
            <div className="mt-5 p-4 rounded-xl bg-[#F9F8F6] border border-[#E6E2D8]">
              <p className="overline mb-1.5">Visual observations</p>
              <p
                className="text-sm text-[#1A2421] leading-relaxed"
                data-testid="observations-text"
              >
                {result.visual_observations}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Clinical breakdown */}
      <ABCDECard abcde={result.abcde} />
      <SevenPointCard sevenPoint={result.seven_point} />

      {/* All probabilities */}
      <div className="card" data-testid="probabilities-card">
        <p className="overline">Class probabilities</p>
        <h3 className="font-heading text-xl font-semibold mt-1 mb-5 text-[#1A2421]">
          All 7 HAM10000 categories
        </h3>
        <div className="space-y-3">
          {allProbs.map((p) => {
            const isTop = p.key === result.predicted_key;
            const bar = isTop ? risk.bar : "#B8C2BB";
            return (
              <div key={p.key} data-testid={`prob-${p.key}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm ${
                        isTop ? "font-semibold text-[#1A2421]" : "text-[#5C6B64]"
                      }`}
                    >
                      {p.full_name}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#9CA89E] font-mono">
                      {p.code}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-mono ${
                      isTop ? "font-bold text-[#1A2421]" : "text-[#5C6B64]"
                    }`}
                  >
                    {(p.probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F0EDE3] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(p.probability * 100).toFixed(2)}%` }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: bar }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="card" data-testid="recommendations-card">
        <p className="overline">Recommended next steps</p>
        <h3 className="font-heading text-xl font-semibold mt-1 mb-4 text-[#1A2421]">
          What to do next
        </h3>
        <ul className="space-y-3">
          {result.recommendations.map((r, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-[#1A2421]"
              data-testid={`recommendation-${i}`}
            >
              <span
                className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
                style={{ background: risk.bg }}
              >
                <ArrowRight size={12} style={{ color: risk.fg }} />
              </span>
              <span className="text-sm leading-relaxed">{r}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

function ConfidenceRing({ value, color }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const dash = c * (value || 0);
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" data-testid="confidence-ring">
      <circle cx="50" cy="50" r={r} fill="none" stroke="#E6E2D8" strokeWidth="8" />
      <motion.circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform="rotate(-90 50 50)"
        initial={{ strokeDasharray: `0 ${c}` }}
        animate={{ strokeDasharray: `${dash} ${c}` }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
    </svg>
  );
}
