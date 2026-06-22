"use client";

import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface TextComponentProps {
  text: string;
  variant?: "h1" | "h2" | "h3" | "h4" | "h5" | "caption" | "body";
}

const variantStyles: Record<string, string> = {
  h1: "text-3xl font-bold tracking-tight",
  h2: "text-2xl font-semibold tracking-tight",
  h3: "text-xl font-semibold",
  h4: "text-lg font-semibold",
  h5: "text-base font-medium",
  caption: "text-xs text-muted-foreground",
  body: "text-sm text-foreground leading-relaxed",
};

export function TextComponent({ text, variant = "body" }: TextComponentProps) {
  const cls = cn(variantStyles[variant] ?? variantStyles.body);

  const isMarkdown =
    typeof text === "string" && (text.includes("#") || text.includes("**") || text.includes("_"));

  if (isMarkdown) {
    return (
      <div className={cls}>
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
    );
  }

  const Tag =
    variant === "h1"
      ? "h1"
      : variant === "h2"
        ? "h2"
        : variant === "h3"
          ? "h3"
          : variant === "h4"
            ? "h4"
            : variant === "h5"
              ? "h5"
              : "p";

  return <Tag className={cls}>{text}</Tag>;
}
