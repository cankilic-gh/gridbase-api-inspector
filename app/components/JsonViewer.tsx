"use client";

import { useState } from "react";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

const JsonNode = ({
  data,
  depth = 0,
  isLast = true,
}: {
  data: JsonValue;
  depth?: number;
  isLast?: boolean;
}) => {
  const [collapsed, setCollapsed] = useState(depth > 3);
  const indent = "  ".repeat(depth);
  const comma = isLast ? "" : ",";

  if (data === null) return <span className="text-gray-500">null{comma}</span>;
  if (typeof data === "boolean")
    return <span className="text-amber-400">{data.toString()}{comma}</span>;
  if (typeof data === "number")
    return <span className="text-purple-400">{data}{comma}</span>;
  if (typeof data === "string")
    return <span className="text-green-400">&quot;{data}&quot;{comma}</span>;

  if (Array.isArray(data)) {
    if (data.length === 0) return <span className="text-text-secondary">[]{comma}</span>;
    if (collapsed) {
      return (
        <span>
          <button
            onClick={() => setCollapsed(false)}
            className="text-text-muted hover:text-accent-cyan transition-colors"
          >
            [{" "}
            <span className="text-text-muted text-xs">{data.length} items</span>{" "}
            ]
          </button>
          {comma}
        </span>
      );
    }
    return (
      <span>
        <button
          onClick={() => setCollapsed(true)}
          className="text-text-muted hover:text-accent-cyan transition-colors"
        >
          [
        </button>
        {"\n"}
        {data.map((item, i) => (
          <span key={i}>
            {indent}{"  "}
            <JsonNode data={item as JsonValue} depth={depth + 1} isLast={i === data.length - 1} />
            {"\n"}
          </span>
        ))}
        {indent}]{comma}
      </span>
    );
  }

  if (typeof data === "object") {
    const entries = Object.entries(data);
    if (entries.length === 0)
      return <span className="text-text-secondary">{"{}"}{comma}</span>;
    if (collapsed) {
      return (
        <span>
          <button
            onClick={() => setCollapsed(false)}
            className="text-text-muted hover:text-accent-cyan transition-colors"
          >
            {"{ "}
            <span className="text-text-muted text-xs">{entries.length} keys</span>
            {" }"}
          </button>
          {comma}
        </span>
      );
    }
    return (
      <span>
        <button
          onClick={() => setCollapsed(true)}
          className="text-text-muted hover:text-accent-cyan transition-colors"
        >
          {"{"}
        </button>
        {"\n"}
        {entries.map(([key, value], i) => (
          <span key={key}>
            {indent}{"  "}
            <span className="text-cyan-300">&quot;{key}&quot;</span>
            <span className="text-text-secondary">: </span>
            <JsonNode data={value as JsonValue} depth={depth + 1} isLast={i === entries.length - 1} />
            {"\n"}
          </span>
        ))}
        {indent}{"}"}{comma}
      </span>
    );
  }

  return <span className="text-text-primary">{String(data)}</span>;
};

export const JsonViewer = ({ data }: { data: unknown }) => {
  if (data === null || data === undefined) {
    return (
      <div className="text-text-muted font-mono text-sm p-4">No body content</div>
    );
  }

  return (
    <pre className="font-mono text-sm leading-relaxed p-4 overflow-auto whitespace-pre">
      <JsonNode data={data as JsonValue} />
    </pre>
  );
};
