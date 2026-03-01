"use client";

const METHOD_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  GET: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20" },
  POST: { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/20" },
  PUT: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
  PATCH: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" },
  DELETE: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" },
  OPTIONS: { bg: "bg-gray-500/10", text: "text-gray-400", border: "border-gray-500/20" },
  HEAD: { bg: "bg-teal-500/10", text: "text-teal-400", border: "border-teal-500/20" },
};

export const MethodBadge = ({
  method,
  size = "sm",
}: {
  method: string;
  size?: "sm" | "md";
}) => {
  const style = METHOD_STYLES[method.toUpperCase()] || METHOD_STYLES.GET;
  const sizeClass = size === "md" ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[10px]";

  return (
    <span
      className={`${style.bg} ${style.text} ${style.border} ${sizeClass} border rounded font-mono font-bold tracking-wider`}
    >
      {method.toUpperCase()}
    </span>
  );
};
