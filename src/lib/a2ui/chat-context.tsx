"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { MessageProcessor, SurfaceModel } from "@a2ui/web_core/v0_9";
import { basicCatalog, ReactComponentImplementation } from "@a2ui/react/v0_9";
import { CRM_CHATBOT_STEPS, CrmStep } from "./mock/crm-chatbot";

export type RendererMode = "native" | "shadcn";

export interface ActionEntry {
  id: string;
  timestamp: string;
  name: string;
  surfaceId: string;
  context: Record<string, unknown>;
}

export interface ChatTurn {
  id: string;
  stepIndex: number;
  surfaceId: string;
  messages: unknown[];
  surface: SurfaceModel<ReactComponentImplementation>;
  processor: MessageProcessor<ReactComponentImplementation>;
  /** Filled in once the user interacts and the conversation advances */
  userMessage: string | null;
}

interface PendingAdvance {
  turnId: string;
  stepIndex: number;
  userMessage: string;
  actionEntry: ActionEntry;
}

interface ChatContextValue {
  mode: RendererMode;
  setMode: (mode: RendererMode) => void;
  turns: ChatTurn[];
  currentTurn: ChatTurn | null;
  currentStep: CrmStep | null;
  actions: ActionEntry[];
  isStarted: boolean;
  restart: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildUserMessage(name: string, context: Record<string, unknown>): string {
  if (name === "select_action") {
    return String(context.label ?? "Action selected");
  }
  if (name === "choose_scope") {
    const items = context.selected as Array<{ label: string; checked: boolean }> | undefined;
    if (!Array.isArray(items)) return name;
    const selected = items.filter((i) => i.checked).map((i) => i.label);
    return selected.length > 0 ? selected.join(", ") : "(nothing selected)";
  }
  if (name === "select_carat") {
    const v = String(context.carat ?? "").trim();
    return v || "(no carat entered)";
  }
  return name;
}

let turnSeq = 0;
function makeTurnId(stepIndex: number) {
  return `turn_${++turnSeq}_s${stepIndex}`;
}

// ── Provider ──────────────────────────────────────────────────────────────────

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<RendererMode>("shadcn");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [actions, setActions] = useState<ActionEntry[]>([]);
  const [isStarted, setIsStarted] = useState(false);
  const [pendingAdvance, setPendingAdvance] = useState<PendingAdvance | null>(null);

  const actionCountRef = useRef(0);
  /** Prevents the same turn from advancing twice (e.g. double-click) */
  const handledTurnsRef = useRef(new Set<string>());
  /** Stable ref to the action handler so createTurn closures always call the latest */
  const onActionRef = useRef<
    ((turnId: string, stepIndex: number, name: string, context: Record<string, unknown>, surfaceId: string) => void) | undefined
  >(undefined);
  /** Mirror of turns for use inside callbacks without stale closures */
  const turnsRef = useRef<ChatTurn[]>([]);
  turnsRef.current = turns;

  // ── Create a single processor+surface for one step ─────────────────────────
  const createTurn = useCallback((stepIndex: number): ChatTurn => {
    const step = CRM_CHATBOT_STEPS[stepIndex];
    const turnId = makeTurnId(stepIndex);

    const processor = new MessageProcessor<ReactComponentImplementation>(
      [basicCatalog],
      (action) => {
        onActionRef.current?.(
          turnId,
          stepIndex,
          action.name,
          (action.context as Record<string, unknown>) ?? {},
          action.surfaceId
        );
      }
    );

    processor.processMessages(step.messages);
    const surface = processor.model.getSurface(
      step.surfaceId
    ) as SurfaceModel<ReactComponentImplementation>;

    return {
      id: turnId,
      stepIndex,
      surfaceId: step.surfaceId,
      messages: step.messages,
      surface,
      processor,
      userMessage: null,
    };
  }, []);

  // ── Action handler (called by any turn's processor) ─────────────────────────
  const handleAction = useCallback(
    (
      turnId: string,
      stepIndex: number,
      name: string,
      context: Record<string, unknown>,
      surfaceId: string
    ) => {
      if (handledTurnsRef.current.has(turnId)) return;
      handledTurnsRef.current.add(turnId);

      actionCountRef.current += 1;
      const entry: ActionEntry = {
        id: String(actionCountRef.current),
        timestamp: new Date().toLocaleTimeString(),
        name,
        surfaceId,
        context,
      };

      setPendingAdvance({
        turnId,
        stepIndex,
        userMessage: buildUserMessage(name, context),
        actionEntry: entry,
      });
    },
    []
  );

  onActionRef.current = handleAction;

  // ── Process pending advance in an effect (avoids side-effects in setState) ──
  useEffect(() => {
    if (!pendingAdvance) return;
    const { turnId, stepIndex, userMessage, actionEntry } = pendingAdvance;
    setPendingAdvance(null);

    const nextStepIndex = (stepIndex + 1) % CRM_CHATBOT_STEPS.length;
    const newTurn = createTurn(nextStepIndex);

    setTurns((prev) =>
      [
        ...prev.map((t) => (t.id === turnId ? { ...t, userMessage } : t)),
        newTurn,
      ]
    );
    setActions((prev) => [actionEntry, ...prev]);
  }, [pendingAdvance, createTurn]);

  // ── Start / Restart ─────────────────────────────────────────────────────────
  const start = useCallback(() => {
    const firstTurn = createTurn(0);
    setTurns([firstTurn]);
    setActions([]);
    setIsStarted(true);
    handledTurnsRef.current.clear();
  }, [createTurn]);

  const restart = useCallback(() => {
    setTurns((prev) => {
      prev.forEach((t) => {
        try { t.processor.model.dispose(); } catch { /* ignore */ }
      });
      return [];
    });
    setActions([]);
    setIsStarted(false);
    setPendingAdvance(null);
    handledTurnsRef.current.clear();
  }, []);

  // Auto-start on mount and after restart
  useEffect(() => {
    if (!isStarted) {
      start();
    }
  }, [isStarted, start]);

  // Cleanup processors on unmount
  useEffect(() => {
    return () => {
      turnsRef.current.forEach((t) => {
        try { t.processor.model.dispose(); } catch { /* ignore */ }
      });
    };
  }, []);

  const currentTurn = turns.at(-1) ?? null;
  const currentStep = currentTurn ? CRM_CHATBOT_STEPS[currentTurn.stepIndex] : null;

  return (
    <ChatContext.Provider
      value={{
        mode,
        setMode,
        turns,
        currentTurn,
        currentStep,
        actions,
        isStarted,
        restart,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside ChatProvider");
  return ctx;
}
