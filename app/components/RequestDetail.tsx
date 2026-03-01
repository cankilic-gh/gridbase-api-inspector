"use client";

import { useState } from "react";
import { CapturedRequest } from "@/lib/types";
import { MethodBadge } from "./MethodBadge";
import { JsonViewer } from "./JsonViewer";
import { HeadersTable } from "./HeadersTable";
import { FilesTab } from "./FilesTab";
import { formatFullDate, formatBytes } from "@/lib/utils";

type Tab = "overview" | "headers" | "body" | "params" | "files";

export const RequestDetail = ({ request }: { request: CapturedRequest | null }) => {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  if (!request) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] flex items-center justify-center mx-auto mb-4">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-text-muted"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
          </div>
          <p className="text-text-muted text-sm">Select a request to inspect</p>
          <p className="text-text-muted/50 text-xs mt-1">
            Click on any request from the list
          </p>
        </div>
      </div>
    );
  }

  const fileCount = request.files?.length || 0;

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "headers", label: "Headers", count: Object.keys(request.headers).length },
    { id: "body", label: "Body" },
    { id: "params", label: "Params", count: Object.keys(request.queryParams).length },
    ...(fileCount > 0 ? [{ id: "files" as Tab, label: "Files", count: fileCount }] : []),
  ];

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3 mb-3">
          <MethodBadge method={request.method} size="md" />
          <span className="font-mono text-sm text-text-secondary">
            {formatFullDate(request.timestamp)}
          </span>
        </div>

        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs rounded-md transition-all flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20"
                  : "text-text-muted hover:text-text-secondary hover:bg-white/[0.03]"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className={`text-[9px] px-1 py-0 rounded-full ${
                    activeTab === tab.id
                      ? "bg-accent-cyan/20 text-accent-cyan"
                      : "bg-white/[0.05] text-text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === "overview" && <OverviewTab request={request} />}
        {activeTab === "headers" && <HeadersTable headers={request.headers} />}
        {activeTab === "body" && <BodyTab request={request} />}
        {activeTab === "params" && <ParamsTab params={request.queryParams} />}
        {activeTab === "files" && request.files && (
          <FilesTab files={request.files} endpointId={request.endpointId} />
        )}
      </div>
    </div>
  );
};

const OverviewTab = ({ request }: { request: CapturedRequest }) => {
  const fields = [
    { label: "Method", value: request.method },
    { label: "Timestamp", value: formatFullDate(request.timestamp) },
    { label: "Content-Type", value: request.contentType || "—" },
    { label: "Body Size", value: formatBytes(request.bodySize) },
    { label: "Source IP", value: request.sourceIp || "—" },
    { label: "Request ID", value: request.id },
    {
      label: "Query Params",
      value: Object.keys(request.queryParams).length > 0
        ? Object.entries(request.queryParams)
            .map(([k, v]) => `${k}=${v}`)
            .join("&")
        : "—",
    },
  ];

  return (
    <div className="p-4">
      <div className="grid gap-3">
        {fields.map((field) => (
          <div
            key={field.label}
            className="flex items-start gap-4 py-2 border-b border-white/[0.03] last:border-0"
          >
            <span className="text-xs text-text-muted w-28 shrink-0 uppercase tracking-wider pt-0.5">
              {field.label}
            </span>
            <span className="text-sm font-mono text-text-primary break-all">
              {field.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const BodyTab = ({ request }: { request: CapturedRequest }) => {
  const [viewMode, setViewMode] = useState<"pretty" | "raw">("pretty");

  if (!request.body) {
    return <div className="text-text-muted p-4 text-sm">No body content</div>;
  }

  return (
    <div>
      {!!request.parsedBody && (
        <div className="flex items-center gap-2 p-3 border-b border-white/[0.03]">
          <button
            onClick={() => setViewMode("pretty")}
            className={`text-xs px-2 py-1 rounded ${
              viewMode === "pretty"
                ? "bg-accent-cyan/10 text-accent-cyan"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            Pretty
          </button>
          <button
            onClick={() => setViewMode("raw")}
            className={`text-xs px-2 py-1 rounded ${
              viewMode === "raw"
                ? "bg-accent-cyan/10 text-accent-cyan"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            Raw
          </button>
        </div>
      )}
      {viewMode === "pretty" && request.parsedBody ? (
        <JsonViewer data={request.parsedBody} />
      ) : (
        <pre className="font-mono text-sm p-4 text-text-secondary whitespace-pre-wrap break-all">
          {request.body}
        </pre>
      )}
    </div>
  );
};

const ParamsTab = ({ params }: { params: Record<string, string> }) => {
  const entries = Object.entries(params);

  if (entries.length === 0) {
    return <div className="text-text-muted p-4 text-sm">No query parameters</div>;
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/5">
            <th className="text-left py-2 px-4 text-text-muted font-medium text-xs uppercase tracking-wider w-1/3">
              Parameter
            </th>
            <th className="text-left py-2 px-4 text-text-muted font-medium text-xs uppercase tracking-wider">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([key, value]) => (
            <tr
              key={key}
              className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
            >
              <td className="py-2 px-4 font-mono text-accent-cyan text-xs">{key}</td>
              <td className="py-2 px-4 font-mono text-text-secondary text-xs break-all">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
