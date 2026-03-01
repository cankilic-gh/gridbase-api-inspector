"use client";

import { CapturedRequest } from "@/lib/types";
import { MethodBadge } from "./MethodBadge";
import { formatTimestamp, formatBytes } from "@/lib/utils";

export const RequestList = ({
  requests,
  selectedId,
  onSelect,
  onClear,
  onSendTest,
}: {
  requests: CapturedRequest[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
  onSendTest: () => void;
}) => {
  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-medium text-text-secondary uppercase tracking-wider">
            Requests
          </h2>
          {requests.length > 0 && (
            <span className="text-[10px] font-mono text-accent-cyan bg-accent-cyan/10 px-1.5 py-0.5 rounded-full">
              {requests.length}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-white/[0.03] flex items-center justify-center mb-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-text-muted"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <p className="text-text-muted text-xs mb-1">No requests yet</p>
            <p className="text-text-muted/60 text-[10px]">
              Send a request to your endpoint
            </p>
          </div>
        ) : (
          <div className="py-1">
            {requests.map((req, i) => (
              <button
                key={req.id}
                onClick={() => onSelect(req.id)}
                className={`w-full text-left px-3 py-2.5 border-l-2 transition-all ${
                  selectedId === req.id
                    ? "bg-accent-cyan/5 border-l-accent-cyan"
                    : "border-l-transparent hover:bg-white/[0.02]"
                } ${i === 0 ? "animate-slide-in" : ""}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <MethodBadge method={req.method} />
                  <span className="text-[10px] text-text-muted font-mono">
                    {formatTimestamp(req.timestamp)}
                  </span>
                  {req.files && req.files.length > 0 && (
                    <span title={`${req.files.length} file(s)`}>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-accent-cyan/60"
                      >
                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                      </svg>
                    </span>
                  )}
                </div>
                {req.bodySize > 0 && (
                  <p className="text-[10px] text-text-muted/60 font-mono truncate ml-0.5">
                    {formatBytes(req.bodySize)} payload
                  </p>
                )}
                {Object.keys(req.queryParams).length > 0 && (
                  <p className="text-[10px] text-text-muted/60 font-mono truncate ml-0.5">
                    ?{Object.keys(req.queryParams).join("&")}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/[0.06] flex flex-col gap-2">
        <button
          onClick={onSendTest}
          className="w-full text-xs py-2 rounded-md bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 hover:bg-accent-cyan/20 transition-all font-medium"
        >
          Send Test Request
        </button>
        {requests.length > 0 && (
          <button
            onClick={onClear}
            className="w-full text-xs py-1.5 rounded-md text-text-muted hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            Clear All
          </button>
        )}
      </div>
    </div>
  );
};
