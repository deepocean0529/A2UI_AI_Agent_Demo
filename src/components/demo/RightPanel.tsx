"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@/lib/a2ui/chat-context";
import { ShadcnRenderer } from "@/components/renderer-shadcn/ShadcnRenderer";
import { NativeRenderer } from "@/components/renderer-native/NativeRenderer";
import { Badge } from "@/components/ui/badge";
import { Bot, Cpu } from "lucide-react";
import { CRM_CHATBOT_STEPS } from "@/lib/a2ui/mock/crm-chatbot";

export function RightPanel() {
  const { turns, mode, currentTurn } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom whenever a new turn is added
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns.length]);

  return (
    <div className="flex flex-col h-full bg-muted/30">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background shrink-0">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
          <Bot size={16} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold">CRM AI Agent</span>
          <span className="text-xs text-muted-foreground">Powered by A2UI Protocol</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="outline" className="text-xs gap-1">
            <Cpu size={10} />
            {mode === "shadcn" ? "shadcn/ui" : "A2UI Native"}
          </Badge>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
        {turns.map((turn, idx) => {
          const step = CRM_CHATBOT_STEPS[turn.stepIndex];
          const isActive = turn.id === currentTurn?.id;
          const isCompleted = turn.userMessage !== null;

          return (
            <div key={turn.id} className="flex flex-col gap-3">
              {/* AI bubble */}
              <div className="flex gap-2 items-start">
                <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary shrink-0 mt-0.5">
                  <Bot size={13} />
                </div>
                <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="secondary" className="text-xs">
                      A2UI · {step.label}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">
                      {turn.surfaceId}
                    </span>
                    {isActive && (
                      <Badge variant="outline" className="text-xs text-green-600 border-green-400">
                        active
                      </Badge>
                    )}
                  </div>

                  {/* Rendered surface */}
                  <div
                    className={`bg-background border border-border rounded-2xl rounded-tl-sm p-4 w-full overflow-hidden transition-opacity ${
                      isCompleted ? "opacity-40 pointer-events-none select-none" : ""
                    }`}
                  >
                    {mode === "shadcn" ? (
                      <ShadcnRenderer surface={turn.surface} />
                    ) : (
                      <NativeRenderer surface={turn.surface} />
                    )}
                  </div>

                  {idx === 0 && (
                    <p className="text-xs text-muted-foreground">
                      Step{" "}
                      <span className="font-medium text-foreground">
                        {turn.stepIndex + 1} / {CRM_CHATBOT_STEPS.length}
                      </span>{" "}
                      — rendered via{" "}
                      <span className="font-medium text-foreground">
                        {mode === "shadcn" ? "shadcn/ui renderer" : "A2UI native renderer"}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* User reply bubble */}
              {turn.userMessage && (
                <div className="flex justify-end">
                  <div className="bg-primary text-primary-foreground text-sm px-4 py-2 rounded-2xl rounded-tr-sm max-w-xs">
                    {turn.userMessage}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Empty state */}
        {turns.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot size={24} className="text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">Starting conversation…</p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Decorative input area */}
      <div className="border-t border-border bg-background px-4 py-3 shrink-0">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-muted/30 text-xs text-muted-foreground">
          <span className="flex-1">Interact through the A2UI components above…</span>
          <Badge variant="outline" className="text-xs shrink-0">Read only</Badge>
        </div>
      </div>
    </div>
  );
}
