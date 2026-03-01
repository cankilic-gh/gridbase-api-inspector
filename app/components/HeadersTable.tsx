"use client";

export const HeadersTable = ({ headers }: { headers: Record<string, string> }) => {
  const entries = Object.entries(headers);

  if (entries.length === 0) {
    return <div className="text-text-muted p-4 text-sm">No headers</div>;
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/5">
            <th className="text-left py-2 px-4 text-text-muted font-medium text-xs uppercase tracking-wider w-1/3">
              Key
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
              <td className="py-2 px-4 font-mono text-accent-cyan text-xs">
                {key}
              </td>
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
