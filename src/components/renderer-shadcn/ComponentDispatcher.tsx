"use client";

import React, { useState } from "react";
import { SurfaceModel } from "@a2ui/web_core/v0_9";
import { ReactComponentImplementation } from "@a2ui/react/v0_9";

import { TextComponent } from "./components/TextComponent";
import { ButtonComponent } from "./components/ButtonComponent";
import { CardComponent } from "./components/CardComponent";
import { RowComponent } from "./components/RowComponent";
import { ColumnComponent } from "./components/ColumnComponent";
import { ImageComponent } from "./components/ImageComponent";
import { IconComponent } from "./components/IconComponent";
import { TextFieldComponent } from "./components/TextFieldComponent";
import { CheckBoxComponent } from "./components/CheckBoxComponent";
import { SliderComponent } from "./components/SliderComponent";
import { DividerComponent } from "./components/DividerComponent";
import { ChoicePickerComponent } from "./components/ChoicePickerComponent";
import { TabsComponent } from "./components/TabsComponent";
import { ListComponent } from "./components/ListComponent";

interface Props {
  componentId: string;
  surface: SurfaceModel<ReactComponentImplementation>;
  basePath?: string;
}

// ── Value resolution helpers ─────────────────────────────────────────────────

function resolvePath(rawPath: string, basePath: string): string {
  return rawPath.startsWith("/") ? rawPath : `${basePath}/${rawPath}`;
}

function resolveString(
  value: unknown,
  surface: SurfaceModel<ReactComponentImplementation>,
  basePath: string
): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "path" in value) {
    const resolved = surface.dataModel.get(resolvePath((value as { path: string }).path, basePath));
    return resolved !== undefined ? String(resolved) : "";
  }
  return "";
}

function resolveActionContext(
  context: Record<string, unknown>,
  surface: SurfaceModel<ReactComponentImplementation>,
  basePath: string
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(context)) {
    if (v && typeof v === "object" && "path" in v) {
      out[k] = surface.dataModel.get(resolvePath((v as { path: string }).path, basePath));
    } else {
      out[k] = v;
    }
  }
  return out;
}

// ── Stateful wrappers for interactive components ─────────────────────────────
// Each reads its initial value from the data model and keeps local React state
// so controlled inputs stay responsive without needing signals/observables.

interface SurfaceProps {
  surface: SurfaceModel<ReactComponentImplementation>;
  basePath: string;
  properties: Record<string, unknown>;
}

function ControlledTextField({ surface, basePath, properties: p }: SurfaceProps) {
  const rawPath = p.value && typeof p.value === "object" && "path" in p.value
    ? (p.value as { path: string }).path : null;
  const resolvedPath = rawPath ? resolvePath(rawPath, basePath) : null;
  const initial = resolvedPath ? String(surface.dataModel.get(resolvedPath) ?? "") : "";
  const [value, setValue] = useState(initial);

  return (
    <TextFieldComponent
      label={p.label as string | undefined}
      value={value}
      variant={p.variant as "shortText" | "longText" | undefined}
      onChange={(val) => {
        setValue(val);
        if (resolvedPath) surface.dataModel.set(resolvedPath, val);
      }}
    />
  );
}

function ControlledCheckBox({ surface, basePath, properties: p }: SurfaceProps) {
  const rawPath = p.value && typeof p.value === "object" && "path" in p.value
    ? (p.value as { path: string }).path : null;
  const resolvedPath = rawPath ? resolvePath(rawPath, basePath) : null;
  const initial = resolvedPath ? Boolean(surface.dataModel.get(resolvedPath)) : false;
  const [checked, setChecked] = useState(initial);

  return (
    <CheckBoxComponent
      label={resolveString(p.label, surface, basePath) || undefined}
      value={checked}
      onChange={(val) => {
        setChecked(val);
        if (resolvedPath) surface.dataModel.set(resolvedPath, val);
      }}
    />
  );
}

function ControlledSlider({ surface, basePath, properties: p }: SurfaceProps) {
  const rawPath = p.value && typeof p.value === "object" && "path" in p.value
    ? (p.value as { path: string }).path : null;
  const resolvedPath = rawPath ? resolvePath(rawPath, basePath) : null;
  const min = (p.min as number) ?? 0;
  const initial = resolvedPath ? (Number(surface.dataModel.get(resolvedPath)) || min) : min;
  const [value, setValue] = useState(initial);

  return (
    <SliderComponent
      min={min}
      max={(p.max as number) ?? 100}
      value={value}
      onChange={(val) => {
        setValue(val);
        if (resolvedPath) surface.dataModel.set(resolvedPath, val);
      }}
    />
  );
}

function ControlledChoicePicker({ surface, basePath, properties: p }: SurfaceProps) {
  const rawPath = p.value && typeof p.value === "object" && "path" in p.value
    ? (p.value as { path: string }).path : null;
  const resolvedPath = rawPath ? resolvePath(rawPath, basePath) : null;
  const raw = resolvedPath ? surface.dataModel.get(resolvedPath) : [];
  const initial: string[] = Array.isArray(raw) ? raw : (raw ? [String(raw)] : []);
  const [selected, setSelected] = useState<string[]>(initial);

  return (
    <ChoicePickerComponent
      options={(p.options as Array<{ label: string; value: string }>) ?? []}
      variant={p.variant as "mutuallyExclusive" | "multipleSelection" | undefined}
      value={selected}
      onChange={(val) => {
        setSelected(val);
        if (resolvedPath) surface.dataModel.set(resolvedPath, val);
      }}
    />
  );
}

// ── Main dispatcher ──────────────────────────────────────────────────────────

export function ComponentDispatcher({ componentId, surface, basePath = "/" }: Props) {
  const model = surface.componentsModel.get(componentId);
  if (!model) return null;

  const { type, properties: p } = model;

  const child = (id: string, bPath?: string) => (
    <ComponentDispatcher
      key={id}
      componentId={id}
      surface={surface}
      basePath={bPath ?? basePath}
    />
  );

  const children = (ids: string[], bPath?: string) =>
    Array.isArray(ids) ? ids.map((id) => child(id, bPath)) : null;

  switch (type) {
    case "Text":
      return (
        <TextComponent
          text={resolveString(p.text, surface, basePath)}
          variant={p.variant as "h1" | "h2" | "h3" | "h4" | "h5" | "caption" | "body" | undefined}
        />
      );

    case "Icon":
      return <IconComponent name={String(p.name ?? "")} />;

    case "Divider":
      return <DividerComponent axis={p.axis as "horizontal" | "vertical" | undefined} />;

    case "Image":
      return (
        <ImageComponent
          url={resolveString(p.url, surface, basePath)}
          fit={p.fit as "contain" | "cover" | "fill" | undefined}
          variant={p.variant as "standard" | "avatar" | "hero" | undefined}
        />
      );

    case "Card":
      return (
        <CardComponent>
          {typeof p.child === "string" ? child(p.child) : null}
        </CardComponent>
      );

    case "Row":
      return (
        <RowComponent justify={p.justify as string | undefined} align={p.align as string | undefined}>
          {Array.isArray(p.children) ? children(p.children as string[]) : null}
        </RowComponent>
      );

    case "Column":
      return (
        <ColumnComponent align={p.align as string | undefined}>
          {Array.isArray(p.children) ? children(p.children as string[]) : null}
        </ColumnComponent>
      );

    case "List": {
      const childrenDef = p.children as
        | string[]
        | { path: string; componentId: string }
        | undefined;

      if (childrenDef && !Array.isArray(childrenDef) && "path" in childrenDef) {
        const resolvedListPath = resolvePath(childrenDef.path, basePath);
        const items = surface.dataModel.get(resolvedListPath);
        const arr = Array.isArray(items) ? items : [];
        return (
          <ListComponent>
            {arr.map((_item, idx) => (
              <ComponentDispatcher
                key={idx}
                componentId={childrenDef.componentId}
                surface={surface}
                basePath={`${resolvedListPath}/${idx}`}
              />
            ))}
          </ListComponent>
        );
      }
      if (Array.isArray(childrenDef)) {
        return <ListComponent>{children(childrenDef)}</ListComponent>;
      }
      return <ListComponent />;
    }

    case "Tabs": {
      const tabs = p.tabs as Array<{ label: string; child: string }> | undefined;
      if (!tabs) return null;
      return (
        <TabsComponent
          tabs={tabs.map((t) => ({
            label: t.label,
            child: (
              <ComponentDispatcher
                componentId={t.child}
                surface={surface}
                basePath={basePath}
              />
            ),
          }))}
        />
      );
    }

    case "Button": {
      const handleClick = () => {
        if (!p.action || typeof p.action !== "object") return;
        const action = p.action as { event?: { name: string; context?: Record<string, unknown> } };
        if (!action.event) return;
        const { name, context = {} } = action.event;
        const resolved = resolveActionContext(context, surface, basePath);
        // dispatchAction expects { event: { name, context } } — not { name, surfaceId, context }
        surface.dispatchAction({ event: { name, context: resolved } }, componentId);
      };
      return (
        <ButtonComponent variant={p.variant as "primary" | "borderless" | "outline" | undefined} onClick={handleClick}>
          {typeof p.child === "string" ? child(p.child) : null}
        </ButtonComponent>
      );
    }

    case "TextField":
      return <ControlledTextField surface={surface} basePath={basePath} properties={p} />;

    case "CheckBox":
      return <ControlledCheckBox surface={surface} basePath={basePath} properties={p} />;

    case "Slider":
      return <ControlledSlider surface={surface} basePath={basePath} properties={p} />;

    case "ChoicePicker":
      return <ControlledChoicePicker surface={surface} basePath={basePath} properties={p} />;

    default:
      return (
        <div className="text-xs text-muted-foreground border border-dashed rounded p-2">
          [{type}]
        </div>
      );
  }
}
