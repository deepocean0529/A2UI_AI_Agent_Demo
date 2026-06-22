"use client";

import { useChat } from "@/lib/a2ui/chat-context";
import { RendererToggle } from "./RendererToggle";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CRM_CHATBOT_STEPS } from "@/lib/a2ui/mock/crm-chatbot";
import { RotateCcw, Bot } from "lucide-react";

export function LeftPanel() {
  const { currentTurn, turns, actions, restart, mode } = useChat();

  const step = currentTurn ? CRM_CHATBOT_STEPS[currentTurn.stepIndex] : null;
  const stepNumber = currentTurn ? currentTurn.stepIndex + 1 : 0;
  const totalSteps = CRM_CHATBOT_STEPS.length;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <Bot size={15} className="text-primary" />
          <span className="text-base font-semibold">A2UI CRM Demo</span>
          <Badge variant="outline" className="text-xs">v0.9.1</Badge>
        </div>
        <p className="text-xs text-muted-foreground leading-snug">
          3-step looping chatbot flow rendered from declarative A2UI JSON.
        </p>
      </div>

      <div className="flex flex-col gap-5 p-4 overflow-y-auto flex-1">
        {/* Renderer */}
        <section>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Renderer
          </h3>
          <RendererToggle />
        </section>

        <Separator />

        {/* Current step */}
        {step && (
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Current Step
            </h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge className="text-xs">
                  {stepNumber} / {totalSteps}
                </Badge>
                <span className="text-sm font-medium truncate">{step.label}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-snug">{step.description}</p>
            </div>
          </section>
        )}

        {step && (
          <>
            <Separator />

            {/* A2UI highlights */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                A2UI Features
              </h3>
              <ul className="flex flex-col gap-1">
                {step.highlights.map((h) => (
                  <li key={h} className="text-xs text-foreground flex items-start gap-1.5">
                    <span className="text-primary mt-0.5">•</span>
                    {h}
                  </li>
                ))}
              </ul>
            </section>

            <Separator />

            {/* Protocol stats */}
            <section>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Session
              </h3>
              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Turns</span>
                  <span className="font-mono">{turns.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Actions fired</span>
                  <span className="font-mono">{actions.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Renderer</span>
                  <span className="font-mono">{mode === "shadcn" ? "shadcn/ui" : "@a2ui/react"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Surface</span>
                  <span className="font-mono truncate max-w-[90px]">{currentTurn?.surfaceId ?? "—"}</span>
                </div>
              </div>
            </section>
          </>
        )}

        <Separator />

        {/* Restart */}
        <section>
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2"
            onClick={restart}
          >
            <RotateCcw size={13} />
            Restart Conversation
          </Button>
        </section>

        {/* Footer */}
        <div className="mt-auto pt-2 border-t border-border">
          <a
            href="https://a2ui.org"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            a2ui.org ↗
          </a>
        </div>
      </div>
    </div>
  );
}
