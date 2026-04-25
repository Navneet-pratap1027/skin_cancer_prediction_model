import React, { useEffect, useState } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RISK_DOT = {
  high: "#C87967",
  medium: "#E0A96D",
  low: "#7CA982",
};

export default function Footer() {
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    axios
      .get(`${API}/classes`)
      .then((r) => setClasses(r.data?.classes || []))
      .catch(() => {});
  }, []);

  return (
    <footer
      id="classes"
      className="border-t border-[#E6E2D8] bg-white"
      data-testid="footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <p className="overline">Reference</p>
            <h2 className="font-heading text-3xl font-bold mt-2 text-[#1A2421] leading-tight">
              The 7 HAM10000<br />categories
            </h2>
            <p className="text-[#5C6B64] mt-4 max-w-sm">
              The dataset taxonomy your trained CNN was designed for —
              now powering this real-time classifier.
            </p>
          </div>

          <div className="lg:col-span-8">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {classes.map((c) => (
                <li
                  key={c.key}
                  className="p-4 rounded-2xl border border-[#E6E2D8] hover:border-[#4A5D4E]/40 transition-colors"
                  data-testid={`class-card-${c.key}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5C6B64]">
                      {c.code}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: RISK_DOT[c.risk_level] }}
                      title={c.risk_level}
                    />
                  </div>
                  <p className="font-heading font-semibold text-[#1A2421]">
                    {c.full_name}
                  </p>
                  <p className="text-xs text-[#5C6B64] mt-1.5 leading-relaxed line-clamp-2">
                    {c.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#E6E2D8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-[#5C6B64]">
            DermaSight · Educational dermoscopy assistant · Not a medical device.
          </p>
          <p className="text-xs text-[#5C6B64]">
            Notebook source ·{" "}
            <a
              href="https://github.com/ChetanGautam090/project_one"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#1A2421]"
            >
              ChetanGautam090/project_one
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
