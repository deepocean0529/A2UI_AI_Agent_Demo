"use client";

import { Button } from "@/components/ui/button";

interface ButtonComponentProps {
  children: React.ReactNode;
  variant?: "primary" | "borderless" | "outline";
  disabled?: boolean;
  onClick?: () => void;
}

export function ButtonComponent({
  children,
  variant = "primary",
  disabled,
  onClick,
}: ButtonComponentProps) {
  const shadcnVariant =
    variant === "primary" ? "default" : variant === "outline" ? "outline" : "ghost";
  return (
    <Button
      variant={shadcnVariant}
      disabled={disabled}
      onClick={onClick}
      className="w-full sm:w-auto"
    >
      {children}
    </Button>
  );
}
