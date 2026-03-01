"use client";

import { useState } from "react";

export const TestPanel = ({
  endpointId,
  isOpen,
  onClose,
}: {
  endpointId: string;
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [method, setMethod] = useState("POST");
  const [body, setBody] = useState(
    JSON.stringify(
      { test: true, message: "Hello from API Inspector", data: { key: "value" } },
      null,
      2
    )
  );
  const [customHeaders, setCustomHeaders] = useState(
    JSON.stringify({ "X-Custom-Header": "test-value" }, null, 2)
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    setSending(true);
    try {
      let parsedBody;
      try {
        parsedBody = JSON.parse(body);
      } catch {
        parsedBody = body;
      }

      let parsedHeaders;
      try {
        parsedHeaders = JSON.parse(customHeaders);
      } catch {
        parsedHeaders = {};
      }

      await fetch(`/api/test/${endpointId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          body: parsedBody,
          headers: parsedHeaders,
        }),
      });
      setSent(true);
      setTimeout(() => setSent(false), 2000);
    } catch (err) {
      console.error("Test send failed:", err);
    } finally {
      setSending(false);
    }
  };

  const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="glass rounded-xl w-full max-w-lg border border-white/[0.08] shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-medium text-text-primary">Send Test Request</h3>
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
              Method
            </label>
            <div className="flex gap-1">
              {methods.map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${
                    method === m
                      ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20"
                      : "text-text-muted hover:text-text-secondary bg-white/[0.02] border border-white/[0.06]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {!["GET", "HEAD", "OPTIONS"].includes(method) && (
            <div>
              <label className="text-xs text-text-muted block mb-1.5 uppercase tracking-wider">
                Body (JSON)
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={6}
                className="w-full bg-black/30 border border-white/[0.06] rounded-md p-3 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30 resize-none"
                spellCheck={false}
              />
            </div>
          )}

          <div>
            <label className="text-xs text-text-muted block mb-1.5 uppercase tracking-wider">
              Custom Headers (JSON)
            </label>
            <textarea
              value={customHeaders}
              onChange={(e) => setCustomHeaders(e.target.value)}
              rows={3}
              className="w-full bg-black/30 border border-white/[0.06] rounded-md p-3 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30 resize-none"
              spellCheck={false}
            />
          </div>
        </div>

        <div className="p-4 border-t border-white/[0.06] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs text-text-muted hover:text-text-secondary transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={sending}
            className={`px-6 py-2 text-xs rounded-md font-medium transition-all ${
              sent
                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                : "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 hover:bg-accent-cyan/20"
            } disabled:opacity-50`}
          >
            {sending ? "Sending..." : sent ? "Sent!" : "Send Request"}
          </button>
        </div>
      </div>
    </div>
  );
};
