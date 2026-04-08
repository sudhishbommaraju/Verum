"use client";

import { cn } from "@/lib/utils";

interface Props {
  rows: Record<string, unknown>[];
  columns: Array<{ name: string; type: string }>;
  className?: string;
}

function cellValue(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object") return JSON.stringify(v).slice(0, 60) + "…";
  return String(v).slice(0, 80);
}

export function PreviewTable({ rows, columns, className }: Props) {
  if (columns.length === 0) {
    return (
      <p className="text-xs text-text-secondary py-4 text-center">
        No columns found for this table.
      </p>
    );
  }

  return (
    <div className={cn("rounded-lg border border-border overflow-auto max-h-52", className)}>
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="bg-panel/60 border-b border-border">
            {columns.map((col) => (
              <th
                key={col.name}
                className="text-left px-3 py-2 font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap"
              >
                <span className="font-mono text-accent">{col.name}</span>
                <span className="ml-1.5 text-text-secondary/50 normal-case font-normal">
                  {col.type}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="text-center py-6 text-text-secondary"
              >
                No rows found.
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border last:border-0 hover:bg-panel/30 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.name}
                    className="px-3 py-2 text-text-secondary font-mono whitespace-nowrap"
                  >
                    {cellValue(row[col.name])}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
