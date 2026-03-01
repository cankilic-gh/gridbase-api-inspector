"use client";

import { CapturedFile } from "@/lib/types";
import { formatBytes, getFileCategory, categoryIcons } from "@/lib/utils";

export const FilesTab = ({
  files,
  endpointId,
}: {
  files: CapturedFile[];
  endpointId: string;
}) => {
  if (!files || files.length === 0) {
    return <div className="text-text-muted p-4 text-sm">No files attached</div>;
  }

  return (
    <div className="p-4 grid gap-3">
      {files.map((file) => {
        const category = getFileCategory(file.mimeType);
        const downloadUrl = `/api/files/${endpointId}/${file.id}`;

        return (
          <div
            key={file.id}
            className="border border-white/[0.06] rounded-lg overflow-hidden bg-white/[0.02]"
          >
            {category === "image" && (
              <div className="p-3 bg-white/[0.01] border-b border-white/[0.04] flex items-center justify-center max-h-48 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={downloadUrl}
                  alt={file.fileName}
                  className="max-h-44 max-w-full object-contain rounded"
                />
              </div>
            )}

            <div className="p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent-cyan/10 flex items-center justify-center shrink-0">
                <svg
                  width="16"
                  height="16"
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
                    field: {file.fieldName}
                  </span>
                </div>
              </div>

              <a
                href={downloadUrl}
                download={file.fileName}
                className="shrink-0 px-2.5 py-1.5 text-[10px] font-medium rounded-md bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 hover:bg-accent-cyan/20 transition-all"
              >
                Download
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
};
