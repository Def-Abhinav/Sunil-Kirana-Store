import React, { useState, useRef } from "react";
import { Upload, X, AlertCircle } from "lucide-react";
import {
  validateImageFile,
  ALLOWED_MIME_TYPES,
  FALLBACK_PRODUCT_IMAGE,
} from "../../services/storageService";

interface ImageUploadZoneProps {
  currentImageUrl?: string;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export const ImageUploadZone: React.FC<ImageUploadZoneProps> = ({
  currentImageUrl,
  onFileSelect,
  disabled = false,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayImage = previewUrl || currentImageUrl || null;

  const handleFile = (file: File) => {
    setErrorMsg(null);
    const validation = validateImageFile(file);

    if (!validation.valid) {
      setErrorMsg(validation.error || "Invalid image file");
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl(null);
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload product or category image"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`relative border-2 border-dashed rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer flex flex-col items-center justify-center text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
          isDragging
            ? "border-forest-700 bg-forest-50"
            : "border-line bg-cream-50 hover:bg-cream-100 hover:border-forest-700/50"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_MIME_TYPES.join(",")}
          onChange={handleInputChange}
          disabled={disabled}
          className="hidden"
        />

        {displayImage ? (
          <div className="relative group w-full max-w-[220px] aspect-square rounded-xl overflow-hidden bg-white border border-line shadow-soft-sm">
            <img
              src={displayImage}
              alt="Selected preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
            />
            {!disabled && (
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white p-3">
                <span className="text-xs font-semibold bg-forest-800 px-3 py-1.5 rounded-lg">
                  Click or drop to replace
                </span>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="p-1.5 rounded-full bg-tomato-600 hover:bg-tomato-700 text-white transition-colors"
                    title="Remove selected image"
                    aria-label="Remove selected image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="py-5 flex flex-col items-center">
            <div className="w-11 h-11 rounded-xl bg-forest-50 border border-line text-forest-800 flex items-center justify-center mb-3">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-charcoal-900">
              Click to upload or drag &amp; drop photo
            </p>
            <p className="text-[11px] text-charcoal-700 mt-1">
              JPG, PNG, or WebP • Maximum size 5 MB
            </p>
          </div>
        )}
      </div>

      {selectedFile && (
        <div className="flex items-center justify-between text-xs text-charcoal-700 bg-cream-50 px-3 py-2 rounded-xl border border-line">
          <span className="font-medium truncate max-w-xs">
            {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
          </span>
          <button
            type="button"
            onClick={handleRemove}
            className="text-tomato-600 hover:underline font-semibold ml-2 shrink-0"
          >
            Clear
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs text-tomato-600 font-medium bg-tomato-50 p-3 rounded-xl border border-tomato-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
