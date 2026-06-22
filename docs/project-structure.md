# Project Structure

```
src/
├── app/
│   ├── page.tsx                        # Root page — renders DemoShell
│   ├── layout.tsx                      # App layout with fonts
│   └── globals.css                     # Tailwind + base styles
│
├── lib/
│   └── a2ui/
│       ├── chat-context.tsx            # ChatProvider: MessageProcessor, turns, renderer mode
│       └── mock/
│           └── crm-chatbot.ts          # 3-step looping CRM conversation (active demo)
│
└── components/
    ├── ui/                             # shadcn/ui auto-generated primitives
    │   ├── badge.tsx
    │   ├── button.tsx
    │   ├── card.tsx
    │   ├── checkbox.tsx
    │   ├── input.tsx
    │   ├── label.tsx
    │   ├── separator.tsx
    │   ├── slider.tsx
    │   ├── tabs.tsx
    │   └── textarea.tsx
    │
    ├── demo/
    │   ├── DemoShell.tsx               # Root 3-panel layout (wraps ChatProvider)
    │   ├── LeftPanel.tsx               # Step info, renderer toggle, step highlights
    │   ├── CenterPanel.tsx             # A2UI protocol inspector (raw JSON view)
    │   ├── RightPanel.tsx              # Chat scrollback — one ChatTurn per step
    │   └── RendererToggle.tsx          # Switches between 'native' and 'shadcn'
    │
    ├── renderer-native/
    │   └── NativeRenderer.tsx          # Wraps <A2uiSurface> from @a2ui/react
    │
    └── renderer-shadcn/
        ├── ShadcnRenderer.tsx          # Surface entry — starts dispatch at 'root'
        ├── ComponentDispatcher.tsx     # Routes component type → shadcn component
        └── components/
            ├── TextComponent.tsx       # Text (h1–h5, caption, body; auto Markdown)
            ├── ButtonComponent.tsx     # Button (primary, outline, borderless)
            ├── CardComponent.tsx       # Card container
            ├── RowComponent.tsx        # Horizontal flex layout (justify, align)
            ├── ColumnComponent.tsx     # Vertical flex layout (align)
            ├── ImageComponent.tsx      # Image (standard, avatar, hero; fit modes)
            ├── IconComponent.tsx       # System icon (lucide-react, ~20 named icons)
            ├── DividerComponent.tsx    # Horizontal/vertical separator
            ├── ListComponent.tsx       # List wrapper for template-bound items
            ├── TabsComponent.tsx       # Tabbed container
            ├── TextFieldComponent.tsx  # Input (shortText, longText, password)
            ├── CheckBoxComponent.tsx   # Checkbox with label
            ├── ChoicePickerComponent.tsx # Chip-style radio group or multi-select
            └── SliderComponent.tsx     # Range slider (min, max, value)
```

## Key Concepts

### Chat Context (`lib/a2ui/chat-context.tsx`)

Holds the full conversation state. On mount, it auto-starts with the first CRM step. When a `Button` action is dispatched, it advances to the next step (looping 0 → 1 → 2 → 0). Each step creates a new `MessageProcessor`, runs `processMessages()` on the step's message array, and appends a new `ChatTurn` to the scrollback list.

Exports:
- `ChatProvider` — wraps the app
- `useChat()` — access turns, current step, renderer mode, action log
- `RendererMode` — `"shadcn" | "native"`
- `ChatTurn` — one conversation turn with its `SurfaceModel` and metadata

### CRM Mock (`lib/a2ui/mock/crm-chatbot.ts`)

Defines `CRM_CHATBOT_STEPS` — an array of three `CrmStep` objects, each containing a `surfaceId`, a `messages` array (valid A2UI protocol JSON), a `label`, a `description`, and `highlights` (bullet points shown in the left panel).

### Native Renderer

Uses `<A2uiSurface surface={surface} />` from `@a2ui/react/v0_9` with its bundled CSS. This is the reference implementation from Google.

### shadcn Renderer

A custom recursive renderer. `ShadcnRenderer` starts `ComponentDispatcher` at `componentId="root"`. The dispatcher reads each `ComponentModel.type` and `.properties`, resolves data bindings through `surface.dataModel.get(path)`, and renders the appropriate shadcn-styled React component. Stateful inputs (`TextField`, `CheckBox`, `Slider`, `ChoicePicker`) hold local `useState` for immediate responsiveness and write back to the surface data model on every change.

### Dual-Renderer Toggle

Both renderers receive the **same** `SurfaceModel` instance. The toggle in the left panel switches the renderer mode in `ChatProvider` state — no data is re-loaded or re-processed.

### Protocol Inspector

`CenterPanel` reads the raw `messages` array of the currently active step and displays it as pretty-printed JSON. This lets you see the exact A2UI protocol payload before the renderer interprets it.

## A2UI Protocol Packages

| Package | Role |
|---|---|
| `@a2ui/web_core` | `MessageProcessor`, `SurfaceModel`, `DataModel`, Zod schemas |
| `@a2ui/react` | `A2uiSurface` (native renderer), `basicCatalog`, React bindings |

Both packages are imported from their `v0_9` sub-path exports.
