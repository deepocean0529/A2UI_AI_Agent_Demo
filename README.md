# A2UI Sample — Frontend Renderer

A demo project showcasing **A2UI** (Agent-to-User Interface), Google's open protocol for AI agents to generate rich, interactive UIs through declarative JSON messages.

## What This Demonstrates

- **Dual Renderer**: Switch between the official A2UI native renderer and a custom shadcn/ui renderer — same protocol, same mock data, two different visual implementations.
- **3 Product Scenarios**: Product Detail, Product Review Form, and Order Checkout — each using different A2UI components and data binding patterns.
- **Split Screen UI**: Left panel shows configuration, explanation, and action logs. Right panel mimics a chatbot interface rendering agent-generated UI.
- **No Backend Required**: All AI agent responses are simulated with static mock data.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| A2UI Protocol | `@a2ui/react` + `@a2ui/web_core` |

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scenarios

| # | Name | Key Components |
|---|---|---|
| 1 | Product Detail | Card, Row, Image, ChoicePicker, Slider, Button |
| 2 | Product Review Form | TextField, Slider, CheckBox, Button |
| 3 | Order Checkout | List (template binding), Tabs, TextField, Button |

## Project Structure

See [`docs/project-structure.md`](./docs/project-structure.md) for a full breakdown.

## A2UI Guide

See [`docs/a2ui-guide.md`](./docs/a2ui-guide.md) for how A2UI works and how it's used in this project.

## License

Apache 2.0 — A2UI is created by Google with contributions from CopilotKit and the open source community.
