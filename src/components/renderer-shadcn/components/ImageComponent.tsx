"use client";

import { cn } from "@/lib/utils";
import NextImage from "next/image";

interface ImageComponentProps {
  url: string;
  fit?: "contain" | "cover" | "fill";
  variant?: "standard" | "avatar" | "hero";
}

const fitMap: Record<string, string> = {
  contain: "object-contain",
  cover: "object-cover",
  fill: "object-fill",
};

const sizeMap: Record<string, { w: number; h: number; cls: string }> = {
  avatar: { w: 64, h: 64, cls: "w-16 h-16 rounded-full" },
  hero: { w: 640, h: 320, cls: "w-full h-64 rounded-lg" },
  standard: { w: 240, h: 240, cls: "w-48 h-48 rounded-md" },
};

export function ImageComponent({ url, fit = "contain", variant = "standard" }: ImageComponentProps) {
  const sz = sizeMap[variant] ?? sizeMap.standard;
  return (
    <div className={cn("relative overflow-hidden flex-shrink-0", sz.cls)}>
      <NextImage
        src={url}
        alt=""
        width={sz.w}
        height={sz.h}
        className={cn("w-full h-full", fitMap[fit] ?? "object-contain")}
        unoptimized
      />
    </div>
  );
}
