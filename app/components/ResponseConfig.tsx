"use client";

import { useState, useEffect } from "react";
import { ResponseConfig as ResponseConfigType, DEFAULT_RESPONSE_CONFIG } from "@/lib/types";

export const ResponseConfig = ({
  endpointId,
  isOpen,
  onClose,
}: {
  endpointId: string;
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [config, setConfig] = useState<ResponseConfigType>({
    ...DEFAULT_RESPONSE_CONFIG,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch(`/api/response-config/${endpointId}`)
        .then((r) => r.json())
        .then((data) => setConfig(data))
        .catch(() => {});
    }
  }, [isOpen, endpointId]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/response-config/${endpointId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 1000);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const statusCodes = [200, 201, 204, 301, 400, 401, 403, 404, 422, 429, 500, 502, 503];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="glass rounded-xl w-full max-w-lg border border-white/[0.08] shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-medium text-text-primary">
            Configure Response
          </h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="text-xs text-text-muted block mb-1.5 uppercase tracking-wider">
              Status Code
            </label>
            <div className="flex flex-wrap gap-1">
              {statusCodes.map((code) => (
                <button
                  key={code}
                  onClick={() => setConfig({ ...config, statusCode: code })}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all ${
                    config.statusCode === code
                      ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20"
                      : "text-text-muted hover:text-text-secondary bg-white/[0.02] border border-white/[0.06]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-text-muted block mb-1.5 uppercase tracking-wider">
              Response Body
            </label>
            <textarea
              value={config.body}
              onChange={(e) => setConfig({ ...config, body: e.target.value })}
              rows={5}
              className="w-full bg-black/30 border border-white/[0.06] rounded-md p-3 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30 resize-none"
              spellCheck={false}
            />
          </div>

          <div>
            <label className="text-xs text-text-muted block mb-1.5 uppercase tracking-wider">
              Delay (ms) — max 10,000
            </label>
            <input
              type="number"
              min={0}
              max={10000}
              step={100}
              value={config.delay}
              onChange={(e) =>
                setConfig({ ...config, delay: Math.min(10000, parseInt(e.target.value) || 0) })
              }
              className="w-32 bg-black/30 border border-white/[0.06] rounded-md px-3 py-2 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30"
            />
          </div>
        </div>

        <div className="p-4 border-t border-white/[0.06] flex items-center justify-between">
          <button
            onClick={() => setConfig({ ...DEFAULT_RESPONSE_CONFIG })}
            className="text-xs text-text-muted hover:text-text-secondary transition-colors"
          >
            Reset to defaults
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs text-text-muted hover:text-text-secondary transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className={`px-6 py-2 text-xs rounded-md font-medium transition-all ${
                saved
                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                  : "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 hover:bg-accent-cyan/20"
              } disabled:opacity-50`}
            >
              {saving ? "Saving..." : saved ? "Saved!" : "Save Config"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
