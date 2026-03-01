"use client";

import { useState, useRef } from "react";

type BodyMode = "json" | "formdata";

interface FormField {
  id: string;
  key: string;
  type: "text" | "file";
  value: string;
  file: File | null;
}

const createField = (): FormField => ({
  id: crypto.randomUUID(),
  key: "",
  type: "text",
  value: "",
  file: null,
});

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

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
  const [bodyMode, setBodyMode] = useState<BodyMode>("json");
  const [body, setBody] = useState(
    JSON.stringify(
      { test: true, message: "Hello from API Inspector", data: { key: "value" } },
      null,
      2
    )
  );
  const [formFields, setFormFields] = useState<FormField[]>([createField()]);
  const [customHeaders, setCustomHeaders] = useState(
    JSON.stringify({ "X-Custom-Header": "test-value" }, null, 2)
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  if (!isOpen) return null;

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFormFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  };

  const removeField = (id: string) => {
    setFormFields((prev) => {
      if (prev.length <= 1) return [createField()];
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleSend = async () => {
    setSending(true);
    try {
      if (bodyMode === "formdata" && !["GET", "HEAD", "OPTIONS"].includes(method)) {
        const formData = new FormData();
        for (const field of formFields) {
          if (!field.key) continue;
          if (field.type === "file" && field.file) {
            formData.append(field.key, field.file);
          } else if (field.type === "text") {
            formData.append(field.key, field.value);
          }
        }

        let parsedHeaders: Record<string, string> = {};
        try {
          parsedHeaders = JSON.parse(customHeaders);
        } catch {
          // ignore
        }

        const params = new URLSearchParams({ method });
        if (Object.keys(parsedHeaders).length > 0) {
          params.set("headers", JSON.stringify(parsedHeaders));
        }

        await fetch(`/api/test/${endpointId}?${params.toString()}`, {
          method: "POST",
          body: formData,
        });
      } else {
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
      }
      setSent(true);
      setTimeout(() => setSent(false), 2000);
    } catch (err) {
      console.error("Test send failed:", err);
    } finally {
      setSending(false);
    }
  };

  const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"];
  const showBody = !["GET", "HEAD", "OPTIONS"].includes(method);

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

          {showBody && (
            <>
              <div>
                <label className="text-xs text-text-muted block mb-1.5 uppercase tracking-wider">
                  Body
                </label>
                <div className="flex gap-1">
                  {(["json", "formdata"] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setBodyMode(mode)}
                      className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${
                        bodyMode === mode
                          ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20"
                          : "text-text-muted hover:text-text-secondary bg-white/[0.02] border border-white/[0.06]"
                      }`}
                    >
                      {mode === "json" ? "JSON" : "Form Data"}
                    </button>
                  ))}
                </div>
              </div>

              {bodyMode === "json" ? (
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={6}
                  className="w-full bg-black/30 border border-white/[0.06] rounded-md p-3 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30 resize-none"
                  spellCheck={false}
                />
              ) : (
                <div className="space-y-2">
                  {formFields.map((field) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="key"
                        value={field.key}
                        onChange={(e) => updateField(field.id, { key: e.target.value })}
                        className="w-28 shrink-0 bg-black/30 border border-white/[0.06] rounded-md px-2 py-1.5 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30"
                      />
                      {field.type === "text" ? (
                        <input
                          type="text"
                          placeholder="value"
                          value={field.value}
                          onChange={(e) => updateField(field.id, { value: e.target.value })}
                          className="flex-1 min-w-0 bg-black/30 border border-white/[0.06] rounded-md px-2 py-1.5 font-mono text-xs text-text-primary focus:outline-none focus:border-accent-cyan/30"
                        />
                      ) : (
                        <button
                          onClick={() => fileInputRefs.current[field.id]?.click()}
                          className="flex-1 min-w-0 bg-black/30 border border-dashed border-white/[0.1] rounded-md px-2 py-1.5 text-xs text-left truncate hover:border-accent-cyan/20 transition-colors"
                        >
                          {field.file ? (
                            <span className="text-text-secondary">
                              {field.file.name}{" "}
                              <span className="text-text-muted">
                                ({formatFileSize(field.file.size)})
                              </span>
                            </span>
                          ) : (
                            <span className="text-text-muted">Choose file...</span>
                          )}
                          <input
                            ref={(el) => { fileInputRefs.current[field.id] = el; }}
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null;
                              updateField(field.id, { file });
                            }}
                          />
                        </button>
                      )}
                      <button
                        onClick={() =>
                          updateField(field.id, {
                            type: field.type === "text" ? "file" : "text",
                            value: "",
                            file: null,
                          })
                        }
                        className="shrink-0 px-2 py-1.5 text-[10px] font-mono rounded border border-white/[0.06] text-text-muted hover:text-accent-cyan hover:border-accent-cyan/20 transition-colors"
                        title={field.type === "text" ? "Switch to file" : "Switch to text"}
                      >
                        {field.type === "text" ? "Txt" : "File"}
                      </button>
                      <button
                        onClick={() => removeField(field.id)}
                        className="shrink-0 text-text-muted hover:text-red-400 transition-colors"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => setFormFields((prev) => [...prev, createField()])}
                    className="text-xs text-text-muted hover:text-accent-cyan transition-colors"
                  >
                    + Add Field
                  </button>
                </div>
              )}
            </>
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
