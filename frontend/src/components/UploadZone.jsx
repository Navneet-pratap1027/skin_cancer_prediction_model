import React, { useRef, useState } from "react";
import { UploadCloud, ImageIcon, Camera } from "lucide-react";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export default function UploadZone({
  imagePreview,
  onImageSelected,
  onOpenCamera,
  disabled,
}) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const validate = (file) => {
    if (!file) return false;
    if (!ACCEPTED.includes(file.type)) {
      alert("Please upload a JPEG, PNG, or WEBP image.");
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("Image too large (max 10MB).");
      return false;
    }
    return true;
  };

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (validate(f)) onImageSelected(f);
  };

  return (
    <div data-testid="upload-zone-wrapper">
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden
          ${drag ? "border-[#4A5D4E] bg-[#F9F8F6]" : "border-[#4A5D4E]/30 bg-white hover:border-[#4A5D4E] hover:bg-[#F9F8F6]"}
          ${disabled ? "opacity-60 pointer-events-none" : ""}
          ${imagePreview ? "p-0" : "p-10 sm:p-12"}`}
        data-testid="upload-dropzone"
        role="button"
        aria-label="Upload skin lesion image"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          data-testid="file-input"
        />

        {imagePreview ? (
          <div className="relative aspect-square w-full bg-[#F9F8F6]">
            <img
              src={imagePreview}
              alt="Selected skin lesion preview"
              className="absolute inset-0 w-full h-full object-cover"
              data-testid="image-preview"
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur text-xs font-medium text-[#4A5D4E]">
                <ImageIcon size={12} className="inline mr-1.5" />
                Image ready
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur text-xs text-[#5C6B64]">
                Click to change
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: "rgba(74,93,78,0.08)" }}
            >
              <UploadCloud size={26} className="text-[#4A5D4E]" />
            </div>
            <p className="font-heading text-lg font-semibold text-[#1A2421]">
              Drag &amp; drop your image
            </p>
            <p className="text-sm text-[#5C6B64] mt-1">
              JPEG, PNG, WEBP · max 10MB
            </p>
          </div>
        )}
      </div>

      {/* Source toggle row */}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          disabled={disabled}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E6E2D8] bg-white text-sm font-medium text-[#1A2421] hover:bg-[#F9F8F6] transition-colors disabled:opacity-50"
          data-testid="upload-file-button"
        >
          <UploadCloud size={14} /> Upload file
        </button>
        <button
          type="button"
          onClick={onOpenCamera}
          disabled={disabled}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#4A5D4E] bg-[#4A5D4E] text-sm font-medium text-white hover:bg-[#3A4A3E] transition-colors disabled:opacity-50"
          data-testid="open-camera-button"
        >
          <Camera size={14} /> Use camera
        </button>
      </div>
    </div>
  );
}
