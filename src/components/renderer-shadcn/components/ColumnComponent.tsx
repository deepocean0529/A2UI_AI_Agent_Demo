"use client";

import { cn } from "@/lib/utils";

const alignMap: Record<string, string> = {
  start: "items-start",
  end: "items-end",
  center: "items-center",
  stretch: "items-stretch",
};

interface ColumnComponentProps {
  children: React.ReactNode;
  align?: string;
}

export function ColumnComponent({ children, align = "stretch" }: ColumnComponentProps) {
  return (
    <div className={cn("flex flex-col gap-3 w-full", alignMap[align] ?? "items-stretch")}>
      {children}
    </div>
  );
}
