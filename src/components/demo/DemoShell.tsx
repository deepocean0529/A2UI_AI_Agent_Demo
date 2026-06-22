"use client";

import { ChatProvider } from "@/lib/a2ui/chat-context";
import { LeftPanel } from "./LeftPanel";
import { CenterPanel } from "./CenterPanel";
import { RightPanel } from "./RightPanel";

export function DemoShell() {
  return (
    <ChatProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-background">
        {/* Left panel — config & step info */}
        <div className="w-60 shrink-0 border-r border-border overflow-hidden flex flex-col bg-background">
          <LeftPanel />
        </div>

        {/* Center panel — A2UI protocol inspector */}
        <div className="w-96 shrink-0 border-r border-border overflow-hidden flex flex-col bg-background">
          <CenterPanel />
        </div>

        {/* Right panel — chatbot conversation */}
        <div className="flex-1 overflow-hidden">
          <RightPanel />
        </div>
      </div>
    </ChatProvider>
  );
}
