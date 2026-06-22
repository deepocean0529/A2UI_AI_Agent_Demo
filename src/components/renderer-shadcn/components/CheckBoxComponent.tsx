"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CheckBoxComponentProps {
  label?: string;
  value: boolean;
  onChange: (checked: boolean) => void;
}

export function CheckBoxComponent({ label, value, onChange }: CheckBoxComponentProps) {
  const id = `cb-${label?.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        checked={!!value}
        onCheckedChange={(checked) => onChange(checked === true)}
      />
      {label && (
        <Label htmlFor={id} className="cursor-pointer">
          {label}
        </Label>
      )}
    </div>
  );
}
