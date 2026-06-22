"use client";

import { Slider } from "@/components/ui/slider";

interface SliderComponentProps {
  min?: number;
  max?: number;
  value: number;
  onChange: (value: number) => void;
}

export function SliderComponent({ min = 0, max = 100, value, onChange }: SliderComponentProps) {
  return (
    <div className="flex items-center gap-3 w-full">
      <span className="text-xs text-muted-foreground w-6 text-right">{min}</span>
      <Slider
        min={min}
        max={max}
        step={1}
        value={[value ?? min]}
        onValueChange={(vals) => onChange(vals[0])}
        className="flex-1"
      />
      <span className="text-xs text-muted-foreground w-6">{max}</span>
      <span className="text-sm font-medium w-8 text-center">{value ?? min}</span>
    </div>
  );
}
