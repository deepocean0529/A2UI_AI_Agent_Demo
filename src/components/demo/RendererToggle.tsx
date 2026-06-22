"use client";

import { useChat, RendererMode } from "@/lib/a2ui/chat-context";
import { cn } from "@/lib/utils";

const OPTIONS: { value: RendererMode; label: string; description: string }[] = [
  {
    value: "shadcn",
    label: "shadcn/ui",
    description: "Custom renderer using Tailwind + shadcn components",
  },
  {
    value: "native",
    label: "A2UI Native",
    description: "Official @a2ui/react renderer with bundled styles",
  },
];

export function RendererToggle() {
  const { mode, setMode } = useChat();

  return (
    <div className="flex flex-col gap-1.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setMode(opt.value)}
          className={cn(
            "flex flex-col gap-0.5 text-left px-3 py-2 rounded-md border text-sm transition-all",
            mode === opt.value
              ? "border-primary bg-primary/5 text-primary"
              : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
          )}
        >
          <span className="font-medium">{opt.label}</span>
          <span className="text-xs opacity-70">{opt.description}</span>
        </button>
      ))}
    </div>
  );
}
