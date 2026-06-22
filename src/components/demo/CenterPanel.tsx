"use client";

import { useState } from "react";
import { useChat } from "@/lib/a2ui/chat-context";
import { CRM_CHATBOT_STEPS } from "@/lib/a2ui/mock/crm-chatbot";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Database, FileJson, ScrollText, ChevronDown, ChevronRight } from "lucide-react";

// ── Simple JSON block ─────────────────────────────────────────────────────────

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="text-xs font-mono leading-relaxed text-emerald-300 bg-zinc-950 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-all">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

// ── Collapsible section ───────────────────────────────────────────────────────

function Section({
  title,
  badge,
  children,
  defaultOpen = true,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 w-full text-left py-1.5 hover:opacity-80 transition-opacity"
      >
        {open ? (
          <ChevronDown size={12} className="text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight size={12} className="text-muted-foreground shrink-0" />
        )}
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          {title}
        </span>
        {badge && (
          <Badge variant="secondary" className="text-xs h-4 px-1.5 ml-auto">
            {badge}
          </Badge>
        )}
      </button>
      {open && <div className="mt-1.5">{children}</div>}
    </div>
  );
}

// ── Tab button ────────────────────────────────────────────────────────────────

function TabBtn({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: React.ElementType;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
        active
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
      }`}
    >
      <Icon size={12} />
      {label}
    </button>
  );
}

// ── Main panel ────────────────────────────────────────────────────────────────

type Tab = "schema" | "data" | "log";

export function CenterPanel() {
  const { currentTurn, actions } = useChat();
  const [tab, setTab] = useState<Tab>("schema");

  const step = currentTurn ? CRM_CHATBOT_STEPS[currentTurn.stepIndex] : null;

  // Extract message parts
  const msgs = step?.messages ?? [];
  const createMsg = msgs.find((m: unknown) => (m as Record<string, unknown>).createSurface);
  const updateComponentsMsg = msgs.find((m: unknown) => (m as Record<string, unknown>).updateComponents) as
    | { updateComponents: { components: unknown[] } }
    | undefined;
  const updateDataModelMsg = msgs.find((m: unknown) => (m as Record<string, unknown>).updateDataModel) as
    | { updateDataModel: { value: unknown } }
    | undefined;

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background border-r border-border">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <Database size={14} className="text-primary" />
          <span className="text-sm font-semibold">Protocol Inspector</span>
        </div>
        {step && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{step.description}</p>
        )}
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-border shrink-0 bg-muted/20">
        <TabBtn label="Schema" icon={FileJson} active={tab === "schema"} onClick={() => setTab("schema")} />
        <TabBtn label="Data" icon={Database} active={tab === "data"} onClick={() => setTab("data")} />
        <TabBtn label="Log" icon={ScrollText} active={tab === "log"} onClick={() => setTab("log")} />
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
        {!currentTurn ? (
          <p className="text-xs text-muted-foreground italic">Starting…</p>
        ) : tab === "schema" ? (
          <>
            <Section title="createSurface">
              <JsonBlock value={(createMsg as Record<string, unknown>)?.createSurface} />
            </Section>
            <Separator />
            <Section title="Components" badge={String(updateComponentsMsg?.updateComponents.components.length ?? 0)}>
              <JsonBlock value={updateComponentsMsg?.updateComponents.components} />
            </Section>
          </>
        ) : tab === "data" ? (
          <>
            {updateDataModelMsg ? (
              <Section title="updateDataModel">
                <JsonBlock value={updateDataModelMsg.updateDataModel.value} />
              </Section>
            ) : (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs text-muted-foreground italic">
                  Step &ldquo;{step?.label}&rdquo; uses no data model — all values are literals in the component
                  definitions.
                </p>
                <Section title="Full message payload" defaultOpen={false}>
                  <JsonBlock value={msgs} />
                </Section>
              </div>
            )}
          </>
        ) : (
          /* Log tab */
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Actions
              </span>
              <Badge variant="outline" className="text-xs">
                {actions.length}
              </Badge>
            </div>
            {actions.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No actions yet — interact with the chat.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {actions.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-lg border border-border bg-muted/30 p-2.5 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary truncate">
                        {a.name}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto shrink-0">
                        {a.timestamp}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono truncate">
                      surface: {a.surfaceId}
                    </div>
                    <JsonBlock value={a.context} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
