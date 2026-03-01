"use client";

import { useState, useEffect, useCallback } from "react";
import { FileUploadZone } from "./FileUploadZone";
import { formatBytes, formatRelativeTime, getFileCategory, categoryIcons } from "@/lib/utils";

interface FileMeta {
  id: string;
  spaceId: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

interface SpaceUsage {
  used: number;
  limit: number;
  fileCount: number;
}

export const FileHub = ({
  spaceId,
  baseUrl,
  onBack,
  onNewSpace,
}: {
  spaceId: string;
  baseUrl: string;
  onBack: () => void;
  onNewSpace: () => void;
}) => {
  const [files, setFiles] = useState<FileMeta[]>([]);
  const [usage, setUsage] = useState<SpaceUsage>({ used: 0, limit: 100 * 1024 * 1024, fileCount: 0 });
  const [copied, setCopied] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch(`/api/shared/${spaceId}`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.files);
        setUsage(data.usage);
      }
    } catch { /* ignore */ }
  }, [spaceId]);

  useEffect(() => {
    fetchFiles();
    const interval = setInterval(fetchFiles, 3000);
    return () => clearInterval(interval);
  }, [fetchFiles]);

  const copyToClipboard = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDelete = async (fileId: string) => {
    setDeleting(fileId);
    try {
      const res = await fetch(`/api/shared/${spaceId}/${fileId}`, { method: "DELETE" });
      if (res.ok) {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
        fetchFiles();
      }
    } catch { /* ignore */ }
    setDeleting(null);
  };

  const shareUrl = `${baseUrl}/api/shared/${spaceId}`;
  const usagePercent = usage.limit > 0 ? Math.min(100, (usage.used / usage.limit) * 100) : 0;

  return (
    <div className="min-h-screen bg-bg-primary dot-grid">
      {/* Header */}
      <header className="border-b border-white/[0.06] bg-bg-secondary/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-text-muted hover:text-text-primary transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" />
              <h1 className="text-sm font-medium text-text-primary">File Hub</h1>
            </div>
          </div>
          <button
            onClick={onNewSpace}
            className="text-xs text-text-muted hover:text-accent-cyan transition-colors flex items-center gap-1"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Space
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* Share URL Bar */}
        <div className="glass rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
              Share Link
            </span>
            <span className="text-xs text-text-muted font-mono">
              {spaceId}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 overflow-hidden">
              <div className="font-mono text-sm text-accent-cyan bg-black/30 rounded-md px-4 py-2.5 border border-accent-cyan/10 glow-cyan truncate">
                {shareUrl}
              </div>
            </div>
            <button
              onClick={() => copyToClipboard(shareUrl, "url")}
              className="glass-hover rounded-md px-3 py-2.5 border border-white/[0.06] hover:border-accent-cyan/20 transition-all flex items-center gap-2 shrink-0"
            >
              {copied === "url" ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span className="text-green-400 text-xs">Copied!</span>
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span className="text-text-secondary text-xs">Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Upload Zone */}
        <FileUploadZone
          spaceId={spaceId}
          onUploadComplete={fetchFiles}
          disabled={usage.fileCount >= 20}
        />

        {/* Usage Bar */}
        <div className="glass rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted">
              {formatBytes(usage.used)} / {formatBytes(usage.limit)}
            </span>
            <span className="text-xs text-text-muted">
              {usage.fileCount} / 20 files
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-accent-cyan/60 transition-all duration-500"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>

        {/* File List */}
        {files.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-muted">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                <polyline points="13 2 13 9 20 9" />
              </svg>
            </div>
            <p className="text-sm text-text-muted">No files yet — upload something to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {files.map((file) => {
              const category = getFileCategory(file.mimeType);
              const downloadUrl = `/api/shared/${spaceId}/${file.id}`;
              const directLink = `${baseUrl}/api/shared/${spaceId}/${file.id}`;

              return (
                <div
                  key={file.id}
                  className="glass rounded-lg p-4 flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center shrink-0">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-accent-cyan"
                    >
                      <path d={categoryIcons[category]} />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono text-text-primary truncate">
                      {file.fileName}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-text-muted font-mono">
                        {formatBytes(file.size)}
                      </span>
                      <span className="text-white/10">|</span>
                      <span className="text-[10px] text-text-muted font-mono">
                        {file.mimeType}
                      </span>
                      <span className="text-white/10">|</span>
                      <span className="text-[10px] text-text-muted font-mono">
                        {formatRelativeTime(file.uploadedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => copyToClipboard(directLink, file.id)}
                      title="Copy link"
                      className="p-2 rounded-md hover:bg-white/[0.06] transition-colors"
                    >
                      {copied === file.id ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted">
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                      )}
                    </button>
                    <a
                      href={downloadUrl}
                      download={file.fileName}
                      title="Download"
                      className="p-2 rounded-md hover:bg-white/[0.06] transition-colors"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </a>
                    <button
                      onClick={() => handleDelete(file.id)}
                      disabled={deleting === file.id}
                      title="Delete"
                      className="p-2 rounded-md hover:bg-red-500/10 transition-colors"
                    >
                      {deleting === file.id ? (
                        <div className="w-3.5 h-3.5 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted hover:text-red-400">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-6 mt-8 text-center">
        <p className="text-text-muted text-xs">
          Files auto-expire after 24 hours &middot; In-memory only
        </p>
      </footer>
    </div>
  );
};
