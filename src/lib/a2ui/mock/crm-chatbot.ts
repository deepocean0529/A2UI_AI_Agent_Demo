/**
 * CRM Chatbot Flow — 3-step looping conversation
 *
 * All three steps use List template binding to separate structure from data.
 * The AI only needs to change the data model array to vary options — the
 * component tree (template) is defined once per step and never changes.
 *
 * Step 0 (Intro):  List of action buttons  → dispatches select_action
 * Step 1 (Scope):  List of checkboxes      → dispatches choose_scope
 * Step 2 (Carat):  List of preset buttons  → dispatches select_carat
 */

const CATALOG_ID =
  "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json";

export const CRM_INTRO_SURFACE_ID = "crm_intro";
export const CRM_SCOPE_SURFACE_ID = "crm_scope";
export const CRM_CARAT_SURFACE_ID = "crm_carat";

// ── Step 0: CRM Intro ─────────────────────────────────────────────────────────
// Template: one Button + Text pair, repeated per item in /actions
// Data:     array of { key, label, display }

export const crmIntroMessages = [
  {
    version: "v0.9.1",
    createSurface: { surfaceId: CRM_INTRO_SURFACE_ID, catalogId: CATALOG_ID },
  },
  {
    version: "v0.9.1",
    updateComponents: {
      surfaceId: CRM_INTRO_SURFACE_ID,
      components: [
        {
          id: "root",
          component: "Column",
          children: ["intro_txt", "divider_1", "actions_lbl", "actions_list"],
        },
        {
          id: "intro_txt",
          component: "Text",
          text: "Let's get started with your CRM. I can help you add new leads, check team performance, view dead leads, and more.",
          variant: "body",
        },
        { id: "divider_1",   component: "Divider", axis: "horizontal" },
        { id: "actions_lbl", component: "Text",    text: "Proposed Actions:", variant: "h5" },
        {
          id: "actions_list",
          component: "List",
          children: { path: "/actions", componentId: "action_btn" },
        },
        // Template — defined once, rendered once per item in /actions
        {
          id: "action_btn",
          component: "Button",
          child: "action_btn_txt",
          variant: "outline",
          action: {
            event: {
              name: "select_action",
              context: {
                key:   { path: "key" },
                label: { path: "label" },
              },
            },
          },
        },
        { id: "action_btn_txt", component: "Text", text: { path: "display" } },
      ],
    },
  },
  {
    version: "v0.9.1",
    updateDataModel: {
      surfaceId: CRM_INTRO_SURFACE_ID,
      value: {
        actions: [
          { key: "a", label: "Add new lead",            display: "a   Add new lead" },
          { key: "b", label: "Team Performance Summary",display: "b   Team Performance Summary" },
          { key: "c", label: "Show dead leads",         display: "c   Show dead leads" },
          { key: "d", label: "Send SMS",                display: "d   Send SMS" },
          { key: "e", label: "Send WhatsApp",           display: "e   Send WhatsApp" },
          { key: "f", label: "Send Email",              display: "f   Send Email" },
          { key: "j", label: "Make a Call",             display: "j   Make a Call" },
        ],
      },
    },
  },
];

// ── Step 1: Scope Picker ──────────────────────────────────────────────────────
// Template: one CheckBox, repeated per item in /scope_items
// Data:     array of { label, checked }
// Action:   passes the full /scope_items array — frontend filters checked: true

export const crmScopeMessages = [
  {
    version: "v0.9.1",
    createSurface: { surfaceId: CRM_SCOPE_SURFACE_ID, catalogId: CATALOG_ID },
  },
  {
    version: "v0.9.1",
    updateComponents: {
      surfaceId: CRM_SCOPE_SURFACE_ID,
      components: [
        {
          id: "root",
          component: "Column",
          children: ["scope_lbl", "divider_1", "scope_list", "divider_2", "btn_choose"],
        },
        { id: "scope_lbl",  component: "Text",    text: "Choose scope", variant: "h4" },
        { id: "divider_1",  component: "Divider", axis: "horizontal" },
        {
          id: "scope_list",
          component: "List",
          children: { path: "/scope_items", componentId: "scope_chk" },
        },
        // Template — label and checked state both come from each array item
        {
          id: "scope_chk",
          component: "CheckBox",
          label: { path: "label" },
          value: { path: "checked" },
        },
        { id: "divider_2",  component: "Divider", axis: "horizontal" },
        {
          id: "btn_choose",
          component: "Button",
          child: "btn_choose_txt",
          action: {
            event: {
              name: "choose_scope",
              // Passes the full array — frontend reads which items have checked: true
              context: { selected: { path: "/scope_items" } },
            },
          },
        },
        { id: "btn_choose_txt", component: "Text", text: "Choose" },
      ],
    },
  },
  {
    version: "v0.9.1",
    updateDataModel: {
      surfaceId: CRM_SCOPE_SURFACE_ID,
      value: {
        scope_items: [
          { label: "All Products", checked: false },
          { label: "Gold",         checked: false },
          { label: "Platinum",     checked: false },
          { label: "Silver",       checked: false },
          { label: "Diamond",      checked: false },
          { label: "Emerald",      checked: false },
        ],
      },
    },
  },
];

// ── Step 2: Carat Weight ──────────────────────────────────────────────────────
// Template: one Button, repeated per item in /carats
// Data:     array of { value } for presets + custom_carat for the free-text path

export const crmCaratMessages = [
  {
    version: "v0.9.1",
    createSurface: { surfaceId: CRM_CARAT_SURFACE_ID, catalogId: CATALOG_ID },
  },
  {
    version: "v0.9.1",
    updateComponents: {
      surfaceId: CRM_CARAT_SURFACE_ID,
      components: [
        {
          id: "root",
          component: "Column",
          children: ["carat_txt", "carats_list", "divider_1", "custom_lbl", "custom_row"],
        },
        {
          id: "carat_txt",
          component: "Text",
          text: "Excellent choice! What carat weight would you like?",
          variant: "body",
        },
        {
          id: "carats_list",
          component: "List",
          children: { path: "/carats", componentId: "carat_btn" },
        },
        // Template — button label and action context both read from each array item
        {
          id: "carat_btn",
          component: "Button",
          child: "carat_btn_txt",
          variant: "outline",
          action: {
            event: {
              name: "select_carat",
              context: { carat: { path: "value" } },
            },
          },
        },
        { id: "carat_btn_txt", component: "Text", text: { path: "value" } },
        { id: "divider_1",  component: "Divider", axis: "horizontal" },
        { id: "custom_lbl", component: "Text",    text: "Or type your own", variant: "caption" },
        { id: "custom_row", component: "Row",     children: ["custom_input", "btn_custom"] },
        {
          id: "custom_input",
          component: "TextField",
          label: "Carat weight",
          value: { path: "/custom_carat" },
          variant: "shortText",
        },
        {
          id: "btn_custom",
          component: "Button",
          child: "btn_custom_txt",
          action: {
            event: {
              name: "select_carat",
              context: { carat: { path: "/custom_carat" } },
            },
          },
        },
        { id: "btn_custom_txt", component: "Text", text: "Go" },
      ],
    },
  },
  {
    version: "v0.9.1",
    updateDataModel: {
      surfaceId: CRM_CARAT_SURFACE_ID,
      value: {
        carats: [
          { value: "0.5 ct" },
          { value: "1 ct" },
          { value: "1.5 ct" },
          { value: "2 ct" },
          { value: "2.5 ct" },
        ],
        custom_carat: "",
      },
    },
  },
];

// ── Step registry ─────────────────────────────────────────────────────────────

export interface CrmStep {
  surfaceId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  messages: any[];
  label: string;
  description: string;
  highlights: string[];
}

export const CRM_CHATBOT_STEPS: CrmStep[] = [
  {
    surfaceId: CRM_INTRO_SURFACE_ID,
    messages: crmIntroMessages,
    label: "CRM Actions",
    description: "AI offers a menu of action buttons driven by a data array",
    highlights: [
      "List template binding (/actions array)",
      "One Button template, N options from data",
      "Change menu by swapping the array only",
      "select_action event with {key, label} context",
    ],
  },
  {
    surfaceId: CRM_SCOPE_SURFACE_ID,
    messages: crmScopeMessages,
    label: "Scope Picker",
    description: "User selects product scope via checkboxes driven by a data array",
    highlights: [
      "List template binding (/scope_items array)",
      "CheckBox label resolved from data path",
      "checked state per item via relative path",
      "choose_scope passes full /scope_items array",
    ],
  },
  {
    surfaceId: CRM_CARAT_SURFACE_ID,
    messages: crmCaratMessages,
    label: "Carat Weight",
    description: "User picks a preset carat or types a custom value",
    highlights: [
      "List template binding (/carats array)",
      "Preset buttons from data, not hardcoded IDs",
      "TextField + absolute path for free text",
      "select_carat event with {carat} context",
    ],
  },
];
