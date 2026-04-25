import React from "react";
import { ShieldAlert } from "lucide-react";

export default function Disclaimer() {
  return (
    <div
      className="flex items-start gap-3 p-4 rounded-2xl border"
      style={{
        background: "#F5F0E6",
        color: "#8C6B4A",
        borderColor: "rgba(224,169,109,0.35)",
      }}
      data-testid="disclaimer"
    >
      <ShieldAlert size={18} className="shrink-0 mt-0.5" />
      <p className="text-sm leading-relaxed">
        <span className="font-semibold">Educational tool only.</span> DermaSight
        is not a medical device and its predictions must not be used for
        diagnosis or treatment decisions. If you are concerned about a skin
        lesion, please consult a qualified dermatologist.
      </p>
    </div>
  );
}
