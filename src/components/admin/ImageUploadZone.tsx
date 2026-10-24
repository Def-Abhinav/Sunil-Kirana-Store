import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, AlertCircle } from "lucide-react";
import {
  validateImageFile,
  MAX_FILE_SIZE_BYTES,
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

    // Create local object URL for instant preview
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
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-4 sm:p-6 transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
          isDragging
            ? "border-forest-600 bg-forest-50/80 scale-[1.01]"
            : "border-forest-800/20 bg-cream-50/50 hover:bg-forest-50/40 hover:border-forest-600/60"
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
          <div className="relative group w-full max-w-xs aspect-square rounded-xl overflow-hidden bg-white border border-forest-800/15 shadow-soft-sm">
            <img
              src={displayImage}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
            />
            {!disabled && (
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white p-3">
                <span className="text-xs font-bold bg-forest-800/90 px-2.5 py-1 rounded-lg">
                  Click or drag to replace
                </span>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="p-1.5 rounded-full bg-tomato-500 hover:bg-tomato-600 text-white transition-colors"
                    title="Remove selected image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-xs sm:text-sm font-bold text-forest-950">
              Click to upload or drag & drop photo
            </p>
            <p className="text-[11px] text-charcoal-700/70 mt-1">
              Supports JPG, PNG, WebP • Maximum size 5 MB
            </p>
          </div>
        )}
      </div>

      {selectedFile && (
        <div className="flex items-center justify-between text-xs text-charcoal-700 bg-white p-2.5 rounded-xl border border-forest-800/10">
          <span className="font-semibold truncate max-w-xs">
            {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
          </span>
          <button
            type="button"
            onClick={handleRemove}
            className="text-tomato-500 hover:text-tomato-600 font-bold ml-2"
          >
            Clear
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-1.5 text-xs text-tomato-500 font-semibold bg-tomato-50 p-2.5 rounded-xl border border-tomato-200">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
