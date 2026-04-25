import React from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, Sparkles } from "lucide-react";

const BG =
  "https://images.pexels.com/photos/29390707/pexels-photo-29390707.jpeg";

const STATS = [
  { value: "7", label: "HAM10000 classes" },
  { value: "<3s", label: "avg analysis time" },
  { value: "ABCDE", label: "rule applied" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E6E2D8] text-xs text-[#5C6B64] mb-6">
              <Sparkles size={12} className="text-[#4A5D4E]" />
              <span>Powered by Gemini 3 Flash · HAM10000 taxonomy</span>
            </div>

            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold leading-[0.95] tracking-tight text-[#1A2421]">
              Read what the
              <br />
              <span className="text-[#4A5D4E] italic font-medium">skin</span> is
              telling you.
            </h1>

            <p className="mt-6 text-lg text-[#5C6B64] max-w-xl leading-relaxed">
              An educational dermoscopy assistant that classifies a lesion image
              into one of seven categories, drawing from the HAM10000 dataset
              taxonomy your notebook trained on.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#analysis" className="btn-primary" data-testid="hero-cta-analyze">
                Analyze a lesion <ArrowDownRight size={16} />
              </a>
              <a href="#classes" className="btn-secondary" data-testid="hero-cta-learn">
                Learn the 7 classes
              </a>
            </div>

            <dl className="mt-12 grid grid-cols-3 gap-6 max-w-md">
              {STATS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  data-testid={`stat-${i}`}
                >
                  <dt className="font-heading text-3xl font-bold text-[#1A2421]">
                    {s.value}
                  </dt>
                  <dd className="text-xs text-[#5C6B64] mt-1 leading-tight">
                    {s.label}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </motion.div>

          {/* Visual card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-[#E6E2D8] shadow-[0_20px_60px_rgba(74,93,78,0.15)]">
              <img
                src={BG}
                alt="Abstract organic shapes representing skin texture analysis"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2421]/40 via-transparent to-transparent" />

              <div className="absolute top-6 left-6 right-6 flex items-start justify-between">
                <div className="px-3 py-1.5 rounded-full bg-white/90 backdrop-blur text-[10px] uppercase tracking-[0.2em] font-semibold text-[#4A5D4E]">
                  Live Demo
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur">
                  <span className="dot-pulse" />
                  <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#4A5D4E]">
                    online
                  </span>
                </div>
              </div>

              <div className="absolute bottom-6 left-6 right-6">
                <div className="bg-white/95 backdrop-blur rounded-2xl p-5 border border-white/60">
                  <p className="overline mb-2">Sample Output</p>
                  <p className="font-heading text-xl font-semibold text-[#1A2421]">
                    Melanocytic Nevus
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-[#5C6B64]">Confidence</span>
                    <span className="font-heading font-semibold text-[#7CA982]">
                      92.4%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 bg-[#E6E2D8] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "92.4%" }}
                      transition={{ duration: 1.2, delay: 0.6 }}
                      className="h-full bg-[#7CA982]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
