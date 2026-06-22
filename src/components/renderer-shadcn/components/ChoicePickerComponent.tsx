"use client";

import { cn } from "@/lib/utils";

interface Option {
  label: string;
  value: string;
}

interface ChoicePickerComponentProps {
  options: Option[];
  variant?: "mutuallyExclusive" | "multipleSelection";
  value: string[];
  onChange: (value: string[]) => void;
}

export function ChoicePickerComponent({
  options,
  variant = "mutuallyExclusive",
  value = [],
  onChange,
}: ChoicePickerComponentProps) {
  const selected = Array.isArray(value) ? value : [value].filter(Boolean);

  const toggle = (optValue: string) => {
    if (variant === "mutuallyExclusive") {
      onChange([optValue]);
    } else {
      if (selected.includes(optValue)) {
        onChange(selected.filter((v) => v !== optValue));
      } else {
        onChange([...selected, optValue]);
      }
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isSelected = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            className={cn(
              "px-3 py-1.5 text-sm rounded-full border transition-colors",
              isSelected
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-border hover:border-primary hover:text-primary"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
