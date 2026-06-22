"use client";

import { SurfaceModel } from "@a2ui/web_core/v0_9";
import { ReactComponentImplementation } from "@a2ui/react/v0_9";
import { A2uiSurface } from "@a2ui/react/v0_9";

interface Props {
  surface: SurfaceModel<ReactComponentImplementation>;
}

export function NativeRenderer({ surface }: Props) {
  return (
    <div className="a2ui-native-container w-full">
      <A2uiSurface surface={surface} />
    </div>
  );
}
