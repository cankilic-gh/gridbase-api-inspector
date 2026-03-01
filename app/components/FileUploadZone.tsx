"use client";

import { useState, useRef, useCallback } from "react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const FileUploadZone = ({
  spaceId,
  onUploadComplete,
  disabled,
}: {
  spaceId: string;
  onUploadComplete: () => void;
  disabled?: boolean;
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = useCallback(
    async (files: FileList | File[]) => {
      setError(null);
      const valid: File[] = [];
      for (const f of Array.from(files)) {
        if (f.size > MAX_FILE_SIZE) {
          setError(`${f.name} exceeds 10 MB limit`);
          return;
        }
        valid.push(f);
      }
      if (valid.length === 0) return;

      setUploading(true);
      try {
        const form = new FormData();
        for (const f of valid) form.append("file", f);

        const res = await fetch(`/api/upload/${spaceId}`, {
          method: "POST",
          body: form,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Upload failed");
        } else {
          onUploadComplete();
        }
      } catch {
        setError("Upload failed — try again");
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [spaceId, onUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (disabled || uploading) return;
      if (e.dataTransfer.files.length > 0) upload(e.dataTransfer.files);
    },
    [disabled, uploading, upload]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && !uploading) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && !uploading && inputRef.current?.click()}
      className={`relative rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer p-8 text-center ${
        dragOver
          ? "border-accent-cyan bg-accent-cyan/5 glow-cyan"
          : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.03]"
      } ${disabled || uploading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && upload(e.target.files)}
      />

      {uploading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin" />
          <p className="text-sm text-text-secondary">Uploading...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-accent-cyan/10 flex items-center justify-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-accent-cyan"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-text-primary font-medium">
              Drop files here or click to browse
            </p>
            <p className="text-xs text-text-muted mt-1">Max 10 MB per file</p>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-3 text-xs text-red-400">{error}</p>
      )}
    </div>
  );
};
