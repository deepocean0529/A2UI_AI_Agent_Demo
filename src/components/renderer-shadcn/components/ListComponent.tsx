"use client";

interface ListComponentProps {
  children?: React.ReactNode;
}

export function ListComponent({ children }: ListComponentProps) {
  return <div className="flex flex-col gap-3 w-full">{children}</div>;
}
