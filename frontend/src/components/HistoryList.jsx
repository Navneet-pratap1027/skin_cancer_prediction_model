import React from "react";
import { Clock } from "lucide-react";

const RISK_COLOR = {
  high: "#C87967",
  medium: "#E0A96D",
  low: "#7CA982",
};

function timeAgo(iso) {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  const diff = (Date.now() - t) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function HistoryList({ items, onSelect }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="card mt-6" data-testid="history-list">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="overline">History</p>
          <h3 className="font-heading text-xl font-semibold mt-1 text-[#1A2421]">
            Recent scans
          </h3>
        </div>
        <Clock size={16} className="text-[#5C6B64]" />
      </div>

      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.id}>
            <button
              onClick={() => onSelect(it)}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F9F8F6] transition-colors text-left"
              data-testid={`history-item-${it.id}`}
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F0EDE3] flex-shrink-0 border border-[#E6E2D8]">
                {it.image_thumbnail ? (
                  <img
                    src={it.image_thumbnail}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-[#1A2421] truncate">
                  {it.predicted_full_name}
                </p>
                <p className="text-xs text-[#5C6B64] mt-0.5">
                  {(it.confidence * 100).toFixed(0)}% · {timeAgo(it.created_at)}
                </p>
              </div>
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: RISK_COLOR[it.risk_level] || "#7CA982" }}
                aria-label={it.risk_level}
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
