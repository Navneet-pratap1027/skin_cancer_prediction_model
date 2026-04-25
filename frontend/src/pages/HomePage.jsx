import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ShieldAlert, Github, RefreshCw } from "lucide-react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import UploadZone from "@/components/UploadZone";
import ResultPanel from "@/components/ResultPanel";
import HistoryList from "@/components/HistoryList";
import Disclaimer from "@/components/Disclaimer";
import Footer from "@/components/Footer";
import CameraCapture from "@/components/CameraCapture";
import QualityWarning from "@/components/QualityWarning";
import MedicalLimitations from "@/components/MedicalLimitations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function HomePage() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [qualityFailure, setQualityFailure] = useState(null);
  const [history, setHistory] = useState([]);
  const [cameraOpen, setCameraOpen] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/history?limit=10`);
      setHistory(r.data || []);
    } catch (e) {
      console.error("history error", e);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleImageSelected = (file, presetDataUrl) => {
    setError(null);
    setQualityFailure(null);
    setResult(null);
    setImageFile(file);
    if (presetDataUrl) {
      setImagePreview(presetDataUrl);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile || !imagePreview) return;
    setLoading(true);
    setError(null);
    setQualityFailure(null);
    setResult(null);
    try {
      const base64 = imagePreview.split(",")[1];
      const mime = imageFile.type || "image/jpeg";
      const resp = await axios.post(`${API}/predict`, {
        image_base64: base64,
        mime_type: mime,
      });
      setResult(resp.data);
      fetchHistory();
    } catch (e) {
      console.error(e);
      const detail = e?.response?.data?.detail;
      if (e?.response?.status === 422 && detail?.code === "image_quality_insufficient") {
        setQualityFailure(detail.quality);
      } else if (typeof detail === "string") {
        setError(detail);
      } else if (detail?.message) {
        setError(detail.message);
      } else {
        setError("Analysis failed. Please try a clearer skin lesion image (JPEG/PNG/WEBP).");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
    setQualityFailure(null);
  };

  const handleHistoryClick = (item) => {
    setResult(item);
    setQualityFailure(null);
    setImagePreview(item.image_thumbnail || null);
    const target = document.getElementById("analysis");
    if (target) window.scrollTo({ top: target.offsetTop - 80, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      <Header />
      <Hero />

      <section id="analysis" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <Disclaimer />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10">
          {/* Upload + preview column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
            data-testid="upload-column"
          >
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="overline">Step 01</p>
                  <h2 className="font-heading text-2xl font-semibold mt-1">
                    Capture or Upload
                  </h2>
                </div>
                {imagePreview && (
                  <button
                    onClick={handleReset}
                    className="text-sm text-[#5C6B64] hover:text-[#1A2421] flex items-center gap-1.5"
                    data-testid="reset-button"
                  >
                    <RefreshCw size={14} /> Reset
                  </button>
                )}
              </div>

              <UploadZone
                imagePreview={imagePreview}
                onImageSelected={handleImageSelected}
                onOpenCamera={() => setCameraOpen(true)}
                disabled={loading}
              />

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  className="btn-primary w-full sm:w-auto justify-center"
                  onClick={handleAnalyze}
                  disabled={!imageFile || loading}
                  data-testid="analyze-button"
                >
                  {loading ? (
                    <>
                      <span className="dot-pulse" /> Analyzing…
                    </>
                  ) : (
                    <>
                      <Activity size={16} /> Run Analysis
                    </>
                  )}
                </button>
                <a
                  href="https://github.com/ChetanGautam090/project_one"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full sm:w-auto justify-center"
                  data-testid="source-link"
                >
                  <Github size={16} /> Source Notebook
                </a>
              </div>

              {error && (
                <div
                  className="mt-4 p-4 rounded-xl bg-[#C87967]/10 text-[#C87967] flex items-start gap-3 text-sm"
                  data-testid="error-message"
                >
                  <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <HistoryList items={history} onSelect={handleHistoryClick} />
          </motion.div>

          {/* Results column */}
          <div className="lg:col-span-7" data-testid="result-column">
            <AnimatePresence mode="wait">
              {loading ? (
                <LoadingState key="loading" />
              ) : qualityFailure ? (
                <QualityWarning
                  key="quality"
                  quality={qualityFailure}
                  onRetry={handleReset}
                />
              ) : result ? (
                <ResultPanel key={result.id || "result"} result={result} />
              ) : (
                <EmptyState key="empty" />
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <MedicalLimitations />
      <Footer />

      <CameraCapture
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(file, dataUrl) => handleImageSelected(file, dataUrl)}
      />
    </div>
  );
}

function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="card h-full min-h-[480px] flex flex-col items-center justify-center text-center"
      data-testid="loading-state"
    >
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-[#E6E2D8]" />
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-[#4A5D4E] border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <p className="overline mb-2">Step 02</p>
      <h3 className="font-heading text-2xl font-semibold mb-2">
        Running 4-stage clinical analysis
      </h3>
      <p className="text-[#5C6B64] max-w-md">
        Quality gate → ABCDE checklist → 7-point dermoscopic checklist →
        HAM10000 classification.
      </p>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="card h-full min-h-[480px] flex flex-col items-center justify-center text-center"
      data-testid="empty-state"
    >
      <div className="w-20 h-20 rounded-full bg-[#F9F8F6] border border-[#E6E2D8] flex items-center justify-center mb-6">
        <Activity size={28} className="text-[#4A5D4E]" />
      </div>
      <p className="overline mb-2">Awaiting Input</p>
      <h3 className="font-heading text-2xl font-semibold mb-2">
        Your clinical report appears here
      </h3>
      <p className="text-[#5C6B64] max-w-md">
        Capture or upload a clear, well-lit photograph of a single skin lesion
        and click <em>Run Analysis</em> to receive a structured ABCDE breakdown,
        7-point checklist score, and HAM10000 classification.
      </p>
    </motion.div>
  );
}
