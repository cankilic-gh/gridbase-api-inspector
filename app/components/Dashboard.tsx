"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { CapturedRequest } from "@/lib/types";
import { EndpointBar } from "./EndpointBar";
import { RequestList } from "./RequestList";
import { RequestDetail } from "./RequestDetail";
import { TestPanel } from "./TestPanel";
import { ResponseConfig } from "./ResponseConfig";

export const Dashboard = ({
  endpointId,
  baseUrl,
  onNewEndpoint,
  onBack,
}: {
  endpointId: string;
  baseUrl: string;
  onNewEndpoint: () => void;
  onBack: () => void;
}) => {
  const [requests, setRequests] = useState<CapturedRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [testPanelOpen, setTestPanelOpen] = useState(false);
  const [responseConfigOpen, setResponseConfigOpen] = useState(false);
  const [newRequestPulse, setNewRequestPulse] = useState(false);
  const lastTimestampRef = useRef<string | null>(null);
  const prevCountRef = useRef(0);

  const fetchRequests = useCallback(async () => {
    try {
      const since = lastTimestampRef.current
        ? `?since=${encodeURIComponent(lastTimestampRef.current)}`
        : "";
      const res = await fetch(`/api/requests/${endpointId}${since}`);
      const data: CapturedRequest[] = await res.json();

      if (lastTimestampRef.current && data.length > 0) {
        setRequests((prev) => {
          const existingIds = new Set(prev.map((r) => r.id));
          const newItems = data.filter((r) => !existingIds.has(r.id));
          return [...newItems, ...prev].slice(0, 50);
        });
        setNewRequestPulse(true);
        setTimeout(() => setNewRequestPulse(false), 1000);
      } else if (!lastTimestampRef.current) {
        setRequests(data);
      }

      if (data.length > 0) {
        lastTimestampRef.current = data[0].timestamp;
      }
    } catch {
      // Silently fail polling
    }
  }, [endpointId]);

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, 2000);
    return () => clearInterval(interval);
  }, [fetchRequests]);

  useEffect(() => {
    if (requests.length > prevCountRef.current && prevCountRef.current > 0) {
      setSelectedId(requests[0].id);
    }
    prevCountRef.current = requests.length;
  }, [requests]);

  const handleClear = async () => {
    await fetch(`/api/clear/${endpointId}`, { method: "POST" });
    setRequests([]);
    setSelectedId(null);
    lastTimestampRef.current = null;
  };

  const handleSendTest = () => {
    setTestPanelOpen(true);
  };

  const selectedRequest =
    requests.find((r) => r.id === selectedId) || null;

  return (
    <div className="h-screen flex flex-col bg-bg-primary dot-grid">
      <header className="border-b border-white/[0.06] px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full bg-accent-cyan ${newRequestPulse ? "animate-pulse-glow" : ""}`} />
            <h1 className="text-sm font-medium text-text-primary font-mono">
              GridBase API Inspector
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setResponseConfigOpen(true)}
            className="text-xs text-text-muted hover:text-text-secondary transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-white/[0.03]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
            Response Config
          </button>
        </div>
      </header>

      <div className="px-4 py-3 border-b border-white/[0.06] shrink-0">
        <EndpointBar
          endpointId={endpointId}
          baseUrl={baseUrl}
          onNewEndpoint={onNewEndpoint}
        />
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Mobile: stack layout */}
        <div className="flex flex-col md:flex-row w-full">
          <div className="w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-white/[0.06] flex-shrink-0 h-64 md:h-full overflow-hidden">
            <RequestList
              requests={requests}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onClear={handleClear}
              onSendTest={handleSendTest}
            />
          </div>
          <div className="flex-1 overflow-hidden">
            <RequestDetail request={selectedRequest} />
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.06] px-4 py-2 flex items-center justify-between shrink-0">
        <span className="text-[10px] text-text-muted font-mono">
          {requests.length} request{requests.length !== 1 ? "s" : ""} captured
        </span>
        <span className="text-[10px] text-text-muted/50">
          Requests are stored temporarily and may be cleared on server restart
        </span>
      </div>

      <TestPanel
        endpointId={endpointId}
        isOpen={testPanelOpen}
        onClose={() => setTestPanelOpen(false)}
      />
      <ResponseConfig
        endpointId={endpointId}
        isOpen={responseConfigOpen}
        onClose={() => setResponseConfigOpen(false)}
      />
    </div>
  );
};
