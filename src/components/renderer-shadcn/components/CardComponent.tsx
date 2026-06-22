"use client";

import { Card, CardContent } from "@/components/ui/card";

interface CardComponentProps {
  children: React.ReactNode;
}

export function CardComponent({ children }: CardComponentProps) {
  return (
    <Card className="w-full">
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  );
}
