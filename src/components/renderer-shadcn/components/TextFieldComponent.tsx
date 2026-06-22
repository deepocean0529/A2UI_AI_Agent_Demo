"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface TextFieldComponentProps {
  label?: string;
  value: string;
  variant?: "shortText" | "longText" | "number" | "password";
  onChange: (value: string) => void;
}

export function TextFieldComponent({
  label,
  value,
  variant = "shortText",
  onChange,
}: TextFieldComponentProps) {
  const isLong = variant === "longText";
  const inputType =
    variant === "number" ? "number" : variant === "password" ? "password" : "text";

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <Label>{label}</Label>}
      {isLong ? (
        <Textarea
          value={value ?? ""}
          placeholder={label}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
        />
      ) : (
        <Input
          type={inputType}
          value={value ?? ""}
          placeholder={label}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
