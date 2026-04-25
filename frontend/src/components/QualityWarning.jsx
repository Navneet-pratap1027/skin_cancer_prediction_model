import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function QualityWarning({ quality, onRetry }) {
  if (!quality) return null;
  const meters = [
    { key: "sharpness", label: "Sharpness", value: quality.sharpness },
    { key: "lighting", label: "Lighting", value: quality.lighting },
    { key: "framing", label: "Framing", value: quality.framing },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="card border-[#E0A96D]/40"
      data-testid="quality-warning"
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#E0A96D]/15 flex items-center justify-center">
          <AlertTriangle size={20} className="text-[#B4843F]" />
        </div>
        <div className="flex-1">
          <p className="overline">Quality Gate</p>
          <h3 className="font-heading text-2xl font-semibold text-[#1A2421] mt-1">
            Image quality is too low for reliable analysis
          </h3>
          <p className="text-sm text-[#5C6B64] mt-2 leading-relaxed">
            For clinically meaningful output, the image must clearly show a
            single lesion with even lighting and sharp focus.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {meters.map((m) => {
          const pct = Math.round((m.value || 0) * 100);
          const ok = (m.value || 0) >= 0.45;
          return (
            <div key={m.key} data-testid={`quality-${m.key}`}>
              <div className="flex items-center justify-between mb-1.5 text-sm">
                <span className="text-[#1A2421] font-medium">{m.label}</span>
                <span
                  className="font-mono"
                  style={{ color: ok ? "#5E8A66" : "#B4843F" }}
                >
                  {pct}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#F0EDE3] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.7 }}
                  className="h-full rounded-full"
                  style={{ background: ok ? "#7CA982" : "#E0A96D" }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {quality.issues && quality.issues.length > 0 && (
        <ul
          className="mt-5 p-4 rounded-xl bg-[#F5F0E6] border border-[#E0A96D]/30 space-y-1.5"
          data-testid="quality-issues"
        >
          {quality.issues.map((issue, i) => (
            <li
              key={i}
              className="text-sm text-[#8C6B4A] flex items-start gap-2"
            >
              <span className="mt-1.5 w-1 h-1 rounded-full bg-[#8C6B4A] shrink-0" />
              <span>{issue}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#5C6B64]">
        <Tip title="Hold steady">Use both hands or rest the phone on a surface.</Tip>
        <Tip title="Even light">Daylight or a desk lamp works best — avoid harsh shadows.</Tip>
        <Tip title="Get close">The lesion should fill 30–70% of the frame.</Tip>
        <Tip title="Tap to focus">Tap the lesion on screen before capturing.</Tip>
      </div>

      <button
        onClick={onRetry}
        className="btn-primary mt-6 w-full justify-center"
        data-testid="quality-retry"
      >
        <RotateCcw size={16} /> Retake or Upload Another Image
      </button>
    </motion.div>
  );
}

function Tip({ title, children }) {
  return (
    <div className="p-3 rounded-xl bg-[#F9F8F6] border border-[#E6E2D8]">
      <p className="font-semibold text-[#1A2421] text-xs mb-0.5">{title}</p>
      <p>{children}</p>
    </div>
  );
}
