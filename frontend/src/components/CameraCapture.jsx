import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, RefreshCw, Check, ImageIcon } from "lucide-react";

export default function CameraCapture({ open, onClose, onCapture }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [facingMode, setFacingMode] = useState("environment");

  useEffect(() => {
    if (!open) {
      stopStream();
      setSnapshot(null);
      setError(null);
      return;
    }
    startStream(facingMode);
    return stopStream;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facingMode]);

  const startStream = async (mode) => {
    setError(null);
    try {
      stopStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 1280 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (e) {
      console.error(e);
      setError(
        e?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access in your browser settings."
          : "Could not access camera. Try uploading an image file instead."
      );
    }
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const handleSnap = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth;
    const h = video.videoHeight;
    const size = Math.min(w, h);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    // crop center square
    ctx.drawImage(video, (w - size) / 2, (h - size) / 2, size, size, 0, 0, size, size);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setSnapshot(dataUrl);
    stopStream();
  };

  const handleRetake = () => {
    setSnapshot(null);
    startStream(facingMode);
  };

  const handleConfirm = () => {
    if (!snapshot) return;
    // Convert dataURL -> File (Blob)
    fetch(snapshot)
      .then((r) => r.blob())
      .then((blob) => {
        const file = new File([blob], `capture-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onCapture(file, snapshot);
        onClose();
      });
  };

  const flipCamera = () =>
    setFacingMode((m) => (m === "environment" ? "user" : "environment"));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          data-testid="camera-modal"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl bg-[#F9F8F6] rounded-3xl overflow-hidden border border-[#E6E2D8] shadow-2xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-[#E6E2D8]">
              <div className="flex items-center gap-2">
                <Camera size={18} className="text-[#4A5D4E]" />
                <h3 className="font-heading font-semibold text-[#1A2421]">
                  Capture Lesion
                </h3>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[#E6E2D8] flex items-center justify-center"
                aria-label="Close camera"
                data-testid="camera-close"
              >
                <X size={16} className="text-[#5C6B64]" />
              </button>
            </div>

            <div className="relative aspect-square bg-black">
              {!error && !snapshot && (
                <video
                  ref={videoRef}
                  className="absolute inset-0 w-full h-full object-cover"
                  playsInline
                  muted
                  data-testid="camera-video"
                />
              )}
              {snapshot && (
                <img
                  src={snapshot}
                  alt="Captured preview"
                  className="absolute inset-0 w-full h-full object-cover"
                  data-testid="camera-snapshot"
                />
              )}
              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 text-white">
                  <ImageIcon size={32} className="mb-3 opacity-70" />
                  <p className="text-sm" data-testid="camera-error">
                    {error}
                  </p>
                </div>
              )}

              {/* center crop guide */}
              {!snapshot && !error && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-3/4 h-3/4 border-2 border-white/60 rounded-2xl" />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/85 bg-black/40 backdrop-blur px-3 py-1 rounded-full">
                    Center the lesion · fill the frame
                  </span>
                </div>
              )}

              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="p-4 flex items-center justify-between gap-3 bg-white">
              {!snapshot ? (
                <>
                  <button
                    onClick={flipCamera}
                    disabled={!!error}
                    className="btn-secondary !py-2 !px-4 text-sm"
                    data-testid="camera-flip"
                  >
                    <RefreshCw size={14} /> Flip
                  </button>
                  <button
                    onClick={handleSnap}
                    disabled={!!error}
                    className="btn-primary !py-3 !px-8"
                    data-testid="camera-capture"
                  >
                    <Camera size={16} /> Capture
                  </button>
                  <span className="w-[68px]" />
                </>
              ) : (
                <>
                  <button
                    onClick={handleRetake}
                    className="btn-secondary !py-2 !px-4 text-sm"
                    data-testid="camera-retake"
                  >
                    <RefreshCw size={14} /> Retake
                  </button>
                  <button
                    onClick={handleConfirm}
                    className="btn-primary !py-3 !px-8"
                    data-testid="camera-use"
                  >
                    <Check size={16} /> Use this image
                  </button>
                  <span className="w-[68px]" />
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
