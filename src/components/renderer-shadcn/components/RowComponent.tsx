"use client";

import { cn } from "@/lib/utils";

const justifyMap: Record<string, string> = {
  start: "justify-start",
  end: "justify-end",
  center: "justify-center",
  spaceBetween: "justify-between",
  spaceAround: "justify-around",
  spaceEvenly: "justify-evenly",
};

const alignMap: Record<string, string> = {
  start: "items-start",
  end: "items-end",
  center: "items-center",
  stretch: "items-stretch",
};

interface RowComponentProps {
  children: React.ReactNode;
  justify?: string;
  align?: string;
}

export function RowComponent({ children, justify = "start", align = "center" }: RowComponentProps) {
  return (
    <div
      className={cn(
        "flex flex-row gap-3 w-full",
        justifyMap[justify] ?? "justify-start",
        alignMap[align] ?? "items-center"
      )}
    >
      {children}
    </div>
  );
}
