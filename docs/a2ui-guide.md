# A2UI Protocol Guide

## What is A2UI?

**A2UI (Agent-to-User Interface)** is an open protocol by Google that enables AI agents to send rich, interactive UI descriptions to client applications — without executing arbitrary code.

Instead of returning text or HTML, an agent returns **declarative JSON messages** describing a component tree. The client renders them using its own native components, so the UI automatically fits your design system and is safe by design.

## Protocol Version

This project uses **v0.9.1** (current production release).

## Message Types

Every A2UI session is built from four message types sent by the server (agent):

### 1. `createSurface`

Initializes a named UI surface. Must be sent first.

```json
{
  "version": "v0.9.1",
  "createSurface": {
    "surfaceId": "crm_intro",
    "catalogId": "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json"
  }
}
```

### 2. `updateComponents`

Sends component definitions as a **flat adjacency list**. Components reference each other by ID — the client reconstructs the tree.

```json
{
  "version": "v0.9.1",
  "updateComponents": {
    "surfaceId": "crm_intro",
    "components": [
      { "id": "root",  "component": "Column", "children": ["title", "btn"] },
      { "id": "title", "component": "Text",   "text": "Hello, CRM!", "variant": "h2" },
      { "id": "btn",   "component": "Button", "child": "btn_lbl",
        "action": { "event": { "name": "greet" } } },
      { "id": "btn_lbl", "component": "Text", "text": "Get Started" }
    ]
  }
}
```

**Key rule:** One component must have `id: "root"` — it becomes the tree root.

### 3. `updateDataModel`

Provides or updates data that components bind to via JSON Pointer paths.

```json
{
  "version": "v0.9.1",
  "updateDataModel": {
    "surfaceId": "crm_intro",
    "path": "/user",
    "value": { "name": "Alice", "tier": "Gold" }
  }
}
```

### 4. `deleteSurface`

Removes a surface when it's no longer needed.

## Data Binding

A property value can be:
- **Literal string**: `"text": "Hello World"`
- **Data path**: `"text": { "path": "/user/name" }` — resolves against the data model
- **Function call**: `"text": { "call": "formatCurrency", "args": { "value": { "path": "/product/price" } } }`

## Component Catalog (Basic)

| Component | Description | Key Props |
|---|---|---|
| `Text` | Display text, supports Markdown | `text`, `variant` (h1–h5, caption, body) |
| `Button` | Clickable action trigger | `child`, `variant` (primary, outline, borderless), `action` |
| `Card` | Styled container | `child` |
| `Row` | Horizontal layout | `children`, `justify`, `align` |
| `Column` | Vertical layout | `children`, `align` |
| `Image` | Image display | `url`, `fit`, `variant` |
| `Icon` | System icon (lucide-react) | `name` |
| `Divider` | Separator line | `axis` |
| `List` | Repeated template over a data array | `children` (`{path, componentId}`) |
| `Tabs` | Tabbed navigation | `tabs` (array of `{label, child}`) |
| `TextField` | Text input | `label`, `value`, `variant` (shortText, longText, password) |
| `CheckBox` | Boolean toggle | `label`, `value` |
| `ChoicePicker` | Single/multi selection | `options`, `variant`, `value` |
| `Slider` | Numeric range | `min`, `max`, `value` |

## Actions

When a user clicks a `Button`, an action is dispatched to the agent. The `action` property on `Button` defines the event name and context. All `path` references in `context` are resolved at click time:

```json
{
  "id": "btn_submit",
  "component": "Button",
  "child": "btn_lbl",
  "variant": "primary",
  "action": {
    "event": {
      "name": "submit_order",
      "context": {
        "productId": { "path": "/product/id" },
        "quantity":  { "path": "/selection/quantity" },
        "color":     { "path": "/selection/color" }
      }
    }
  }
}
```

The client calls `surface.dispatchAction({ event: { name, context } }, componentId)`, which advances the conversation turn in this demo.

## List Template Binding

The most powerful A2UI pattern — `List` renders a template component once for each item in a data array:

```json
{ "id": "item_list", "component": "List",
  "children": { "path": "/cart/items", "componentId": "item_card" } },
{ "id": "item_card",  "component": "Card", "child": "item_row" },
{ "id": "item_row",   "component": "Row",  "children": ["item_name", "item_price"] },
{ "id": "item_name",  "component": "Text", "text": { "path": "name" } },
{ "id": "item_price", "component": "Text", "text": { "path": "price" } }
```

Inside the template, **relative paths** (no leading `/`) resolve against each array element. So `{ "path": "name" }` reads `/cart/items/0/name`, `/cart/items/1/name`, etc.

## How This Project Uses A2UI

### CRM Chatbot Flow

This demo simulates a 3-step looping AI conversation:

```
ChatProvider mounts
  → auto-starts CRM_CHATBOT_STEPS[0]
  → MessageProcessor.processMessages(step.messages)
  → SurfaceModel created (components + data model)
  → RightPanel renders a new ChatTurn
  → User clicks a Button
  → surface.dispatchAction() called
  → step advances (0 → 1 → 2 → 0 → …)
```

Each step creates a **new surface** with its own `surfaceId` — previous turns remain visible in the chat scrollback.

### The Three Steps

| Step | Surface ID | Components used | Event dispatched |
|---|---|---|---|
| 0 — CRM Actions | `crm_intro` | Column, Divider, Text, Button (outline) | `select_action` |
| 1 — Scope Picker | `crm_scope` | Column, Divider, Text, CheckBox, Button | `choose_scope` |
| 2 — Carat Weight | `crm_carat` | Column, Row, Text, Button, Divider, TextField | `select_carat` |

### Native vs shadcn Renderer

Both renderers receive the **same** `SurfaceModel`. The toggle in the left panel switches between them without re-processing messages:

| Mode | Renderer | Styling |
|---|---|---|
| **Native** | `<A2uiSurface>` from `@a2ui/react` | A2UI bundled CSS |
| **shadcn** | Custom recursive `ComponentDispatcher` | Tailwind + shadcn/ui |

This demonstrates A2UI's core promise: **one protocol, multiple renderers**.

### shadcn Renderer Implementation

`ComponentDispatcher` reads `ComponentModel.type` and `ComponentModel.properties` from the surface, resolves data bindings via `surface.dataModel.get(path)`, and renders the corresponding shadcn-styled React component. Interactive components (`TextField`, `CheckBox`, `Slider`, `ChoicePicker`) keep local `useState` for responsiveness and write back to the data model on change.

### Protocol Inspector

The center panel displays the raw A2UI messages for the active step as formatted JSON, letting you see exactly what the agent sent before the renderer interprets it.

## Further Reading

- [A2UI Documentation](https://a2ui.org/)
- [v0.9.1 Protocol Spec](https://a2ui.org/specification/v0.9.1-a2ui/)
- [GitHub Repository](https://github.com/a2ui-project/a2ui)
- [Integration Guide](./integration-guide.md) — CRM scenario walkthrough, team ownership, and how to extend components
