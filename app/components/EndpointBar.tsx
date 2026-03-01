"use client";

import { useState, useEffect } from "react";

export const EndpointBar = ({
  endpointId,
  baseUrl,
  onNewEndpoint,
}: {
  endpointId: string;
  baseUrl: string;
  onNewEndpoint: () => void;
}) => {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const fullUrl = `${baseUrl}/api/hook/${endpointId}`;

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 100);
    return () => clearTimeout(timer);
  }, [endpointId]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
          Your Endpoint
        </span>
        <button
          onClick={onNewEndpoint}
          className="text-xs text-text-muted hover:text-accent-cyan transition-colors flex items-center gap-1"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
          </svg>
          New Endpoint
        </button>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 relative overflow-hidden">
          <div
            className={`font-mono text-sm text-accent-cyan bg-black/30 rounded-md px-4 py-2.5 border border-accent-cyan/10 glow-cyan transition-all duration-500 ${
              revealed ? "opacity-100" : "opacity-0"
            }`}
          >
            {fullUrl}
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="glass-hover rounded-md px-3 py-2.5 border border-white/[0.06] hover:border-accent-cyan/20 transition-all flex items-center gap-2 shrink-0"
        >
          {copied ? (
            <>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#22c55e"
                strokeWidth="2"
                className="animate-fade-in"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span className="text-green-400 text-xs">Copied!</span>
            </>
          ) : (
            <>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span className="text-text-secondary text-xs">Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
