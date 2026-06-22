"use client";

import { Separator } from "@/components/ui/separator";

interface DividerComponentProps {
  axis?: "horizontal" | "vertical";
}

export function DividerComponent({ axis = "horizontal" }: DividerComponentProps) {
  return <Separator orientation={axis} className="my-1" />;
}
