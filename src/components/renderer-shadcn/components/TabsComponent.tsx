"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface TabItem {
  label: string;
  child: React.ReactNode;
}

interface TabsComponentProps {
  tabs: TabItem[];
}

export function TabsComponent({ tabs }: TabsComponentProps) {
  if (!tabs || tabs.length === 0) return null;
  return (
    <Tabs defaultValue={tabs[0]?.label} className="w-full">
      <TabsList className="w-full">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.label} value={tab.label} className="flex-1">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.label} value={tab.label} className="mt-3">
          {tab.child}
        </TabsContent>
      ))}
    </Tabs>
  );
}
