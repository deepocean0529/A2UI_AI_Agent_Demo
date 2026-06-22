# AI–Frontend Integration Guide

This document explains how the AI team and the frontend team collaborate through the A2UI schema, using the live CRM chatbot demo as the concrete reference. It also covers what each side owns going forward and how to extend the system when a new UI pattern is needed.

---

## How the Collaboration Works

The A2UI schema is the **only interface** between the two teams. Neither team needs to look at the other's code — they only need to agree on the schema contract.

```
AI Team                                      Frontend Team
────────────────────────────────────────────────────────────
Writes A2UI message arrays              Implements component renderers
Defines component templates once        Decides how each type looks
Controls all data via updateDataModel   Resolves path bindings at render time
Names events and context keys           Reads event name + context keys
Decides when to advance the turn        Never touches AI logic
```

---

## The Core Pattern: Template + Data

The most important principle: **component structure and content are separate things.**

`updateComponents` defines the **template** — the shape of the UI. It is defined once and should not need to change when the AI wants to vary its response.

`updateDataModel` provides the **data** — the values, options, and state. This is what the AI actually controls at runtime to drive different responses.

```
updateComponents            updateDataModel
────────────────────────    ─────────────────────────────────────
Column                      /actions = [
  Text (static header)        { key: "a", label: "Add lead", ... }
  List → action_btn tmpl      { key: "b", label: "Send SMS", ... }
    Button (template)         { key: "c", label: "Call",     ... }
      Text (template)       ]
```

The AI changes the menu entirely by sending a different `/actions` array. It does not redefine any components.

---

## The CRM Scenario: Step by Step

The demo has three steps that loop. Each step is one AI response — a self-contained messages array.

### Step 0 — CRM Actions (`crm_intro`)

The AI offers a menu of action buttons. The button template is defined once; the menu items come from the data model.

**`updateComponents` — template (defined once, never changes):**

```json
{ "id": "actions_list", "component": "List",
  "children": { "path": "/actions", "componentId": "action_btn" } },

{ "id": "action_btn",    "component": "Button", "child": "action_btn_txt",
  "variant": "outline",
  "action": { "event": { "name": "select_action",
    "context": { "key": { "path": "key" }, "label": { "path": "label" } } } } },

{ "id": "action_btn_txt", "component": "Text", "text": { "path": "display" } }
```

**`updateDataModel` — data (what the AI controls):**

```json
{
  "actions": [
    { "key": "a", "label": "Add new lead",            "display": "a   Add new lead" },
    { "key": "b", "label": "Team Performance Summary","display": "b   Team Performance Summary" },
    { "key": "c", "label": "Show dead leads",         "display": "c   Show dead leads" },
    { "key": "d", "label": "Send SMS",                "display": "d   Send SMS" },
    { "key": "e", "label": "Send WhatsApp",           "display": "e   Send WhatsApp" },
    { "key": "f", "label": "Send Email",              "display": "f   Send Email" },
    { "key": "j", "label": "Make a Call",             "display": "j   Make a Call" }
  ]
}
```

**How template paths resolve per list item:**

`{ "path": "key" }` → relative to each item's base path → reads `/actions/0/key`, `/actions/1/key`, etc.

**Event produced:** `select_action` → `{ key: "a", label: "Add new lead" }`

**To change this step:** only swap the `actions` array. Zero component changes.

---

### Step 1 — Scope Picker (`crm_scope`)

The AI offers a list of checkboxes. Both the label text and checked state come from the data model per item.

**`updateComponents` — template:**

```json
{ "id": "scope_list", "component": "List",
  "children": { "path": "/scope_items", "componentId": "scope_chk" } },

{ "id": "scope_chk", "component": "CheckBox",
  "label": { "path": "label" },
  "value": { "path": "checked" } },

{ "id": "btn_choose", "component": "Button", "child": "btn_choose_txt",
  "action": { "event": { "name": "choose_scope",
    "context": { "selected": { "path": "/scope_items" } } } } }
```

**`updateDataModel` — data:**

```json
{
  "scope_items": [
    { "label": "All Products", "checked": false },
    { "label": "Gold",         "checked": false },
    { "label": "Platinum",     "checked": false },
    { "label": "Silver",       "checked": false },
    { "label": "Diamond",      "checked": false },
    { "label": "Emerald",      "checked": false }
  ]
}
```

**How the checkbox state flows:**

When the user toggles a checkbox, the renderer writes back to `/scope_items/0/checked`, `/scope_items/1/checked`, etc. via `surface.dataModel.set()`. When the "Choose" button is clicked, `context.selected` resolves to the full updated array — the frontend filters `checked: true` items to build the user bubble text.

**Event produced:** `choose_scope` → `{ selected: [{ label: "Gold", checked: true }, ...] }`

**To change this step:** only swap the `scope_items` array. Add a tier, remove a tier, rename labels — zero component changes.

---

### Step 2 — Carat Weight (`crm_carat`)

The AI offers preset carat buttons plus a free-text fallback. The preset list comes from the data model; the free-text input stays as a static component because it is genuinely a one-off, not a list.

**`updateComponents` — template:**

```json
{ "id": "carats_list", "component": "List",
  "children": { "path": "/carats", "componentId": "carat_btn" } },

{ "id": "carat_btn",     "component": "Button", "child": "carat_btn_txt",
  "variant": "outline",
  "action": { "event": { "name": "select_carat",
    "context": { "carat": { "path": "value" } } } } },

{ "id": "carat_btn_txt", "component": "Text", "text": { "path": "value" } },

{ "id": "custom_input",  "component": "TextField",
  "label": "Carat weight", "value": { "path": "/custom_carat" }, "variant": "shortText" },

{ "id": "btn_custom",    "component": "Button", "child": "btn_custom_txt",
  "action": { "event": { "name": "select_carat",
    "context": { "carat": { "path": "/custom_carat" } } } } }
```

**`updateDataModel` — data:**

```json
{
  "carats": [
    { "value": "0.5 ct" },
    { "value": "1 ct" },
    { "value": "1.5 ct" },
    { "value": "2 ct" },
    { "value": "2.5 ct" }
  ],
  "custom_carat": ""
}
```

**Event produced:** `select_carat` → `{ carat: "1 ct" }` (preset) or `{ carat: "3 ct" }` (typed)

**To change this step:** swap the `carats` array to offer different weights. The custom input and its "Go" button are static and never change.

---

## What the AI Team Needs to Define per Step

| Item | Example | Notes |
|---|---|---|
| `surfaceId` | `"crm_scope"` | Unique per turn |
| `createSurface` | first message | Always required |
| `updateComponents` | template tree | Rarely changes; define once per flow |
| `updateDataModel` | `{ scope_items: [...] }` | **This is what the AI actually controls** |
| Event name | `"choose_scope"` | Agreed with frontend team |
| Context keys | `{ selected: { path: "/scope_items" } }` | Agreed with frontend team |

The `updateComponents` message is written once when a new flow is designed, then kept stable. The `updateDataModel` message is what the AI rewrites per response.

---

## What the Frontend Team Owns

### Component Renderers (`renderer-shadcn/components/`)

Each component type is one file. The renderer decides how it looks — the AI team only knows the type name and its property schema.

### Event Handling (`chat-context.tsx` → `buildUserMessage`)

The frontend converts action events into the user bubble text shown in the chat. Three event names are currently handled:

| Event | Context shape | User bubble |
|---|---|---|
| `select_action` | `{ key, label }` | `context.label` directly |
| `choose_scope` | `{ selected: [{label, checked}] }` | Labels where `checked: true`, joined by ", " |
| `select_carat` | `{ carat }` | `context.carat` directly |

When a new event name is added, the AI team tells the frontend: the event name and which context key holds the display value. The frontend adds one `if` block to `buildUserMessage`.

---

## Adding a New Conversation Step

```
AI team:
  1. Define surfaceId (e.g. "crm_confirm")
  2. Write updateComponents — one template per repeating element
  3. Write updateDataModel — the actual content as arrays/values
  4. Agree event name + context keys with frontend team
  5. Append step to CRM_CHATBOT_STEPS in crm-chatbot.ts

Frontend team:
  1. Add a case in buildUserMessage() for the new event name
  2. No renderer changes needed unless a new component type is introduced
```

---

## When to Use a Static Component vs. a List Template

| Use static component | Use List template binding |
|---|---|
| The content is fixed (header, divider, submit button) | The number of items can vary |
| It appears exactly once | The same structure repeats |
| Its text is a literal string | Text/state come from a data array |
| Example: "Choose scope" heading, "Choose" button | Example: the checkbox list, the action menu |

The custom TextField in Step 2 is a good example of correct static usage — it appears exactly once and is not part of a varying list.

---

## Extending the Component List

### When to extend

The 14 basic components cover most chat UI patterns. Extend when a required pattern cannot be composed from existing types.

### Step 1 — Agree the spec in JSON first

Define the type name, properties, and data binding shape before writing any code. Example for a `Rating` component:

```json
{ "id": "star_rating", "component": "Rating", "max": 5, "value": { "path": "/review/stars" } }
```

| Property | Type | Description |
|---|---|---|
| `max` | number | Maximum stars |
| `value` | number or `{ path }` | Current value, bound to data model |

### Step 2 — Frontend: add the renderer file and dispatcher case

**`src/components/renderer-shadcn/components/RatingComponent.tsx`:**

```tsx
"use client";

interface RatingComponentProps {
  max?: number;
  value: number;
  onChange: (value: number) => void;
}

export function RatingComponent({ max = 5, value, onChange }: RatingComponentProps) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }, (_, i) => (
        <button key={i} type="button" onClick={() => onChange(i + 1)}
          className={i < value ? "text-yellow-400" : "text-muted-foreground"}>
          ★
        </button>
      ))}
    </div>
  );
}
```

**In `ComponentDispatcher.tsx` — add a stateful wrapper and a `case`:**

```tsx
function ControlledRating({ surface, basePath, properties: p }: SurfaceProps) {
  const rawPath = p.value && typeof p.value === "object" && "path" in p.value
    ? (p.value as { path: string }).path : null;
  const resolvedPath = rawPath ? resolvePath(rawPath, basePath) : null;
  const initial = resolvedPath ? (Number(surface.dataModel.get(resolvedPath)) || 0) : 0;
  const [value, setValue] = useState(initial);
  return (
    <RatingComponent
      max={(p.max as number) ?? 5}
      value={value}
      onChange={(val) => { setValue(val); if (resolvedPath) surface.dataModel.set(resolvedPath, val); }}
    />
  );
}

// In the switch:
case "Rating":
  return <ControlledRating surface={surface} basePath={basePath} properties={p} />;
```

### Step 3 — AI team: use it

```json
{ "id": "review_stars", "component": "Rating", "max": 5, "value": { "path": "/review/stars" } }
```

The `default` case in `ComponentDispatcher` renders `[Rating]` as a dashed placeholder if the renderer hasn't been updated yet — useful for catching mismatches during development.

---

## Schema Checklist for the AI Team

Before sending a new step to the frontend:

- [ ] `createSurface` is the first message in the array
- [ ] One component has `id: "root"`
- [ ] Every component referenced in `children` / `child` is defined in the same `updateComponents` message
- [ ] Every `{ "path": "..." }` binding has a matching key in `updateDataModel`
- [ ] Repeating elements use `List` template binding, not one-component-per-item
- [ ] Event names and context keys are documented and added to `buildUserMessage()`
- [ ] Only agreed component types are used (unknown types show as `[TypeName]` placeholder)
