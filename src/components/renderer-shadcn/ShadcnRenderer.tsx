"use client";

import { SurfaceModel } from "@a2ui/web_core/v0_9";
import { ReactComponentImplementation } from "@a2ui/react/v0_9";
import { ComponentDispatcher } from "./ComponentDispatcher";

interface Props {
  surface: SurfaceModel<ReactComponentImplementation>;
}

export function ShadcnRenderer({ surface }: Props) {
  return (
    <ComponentDispatcher
      componentId="root"
      surface={surface}
      basePath="/"
    />
  );
}
