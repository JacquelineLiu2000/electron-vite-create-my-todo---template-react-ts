# my-todo

A small **Electron + Vite + React + TypeScript + tRPC** todo app.  
The goal is to learn the stack—not to build something impressive.

---

## Quick start

```bash
git clone https://github.com/JacquelineLiu2000/electron-vite-create-my-todo---template-react-ts.git
cd electron-vite-create-my-todo---template-react-ts
npm ci
npm run dev
```

An Electron window opens. Add, check off, and delete todos. The terminal logs tRPC calls like `[tRPC] mutation todos.add`.

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev mode (Electron + Vite HMR) |
| `npm test` | Run Vitest unit tests |
| `npm run typecheck` | TypeScript check (main + renderer) |
| `npm run build` | Production build |

> **Important:** Run the app via `npm run dev` (Electron window). Opening `http://localhost:5173` in a browser will not work—tRPC needs Electron IPC.

---

## Tech stack

| Layer | Technology | Role |
|-------|------------|------|
| Desktop | Electron | Cross-platform shell |
| Build | electron-vite | Main / preload / renderer bundling |
| UI | React 19 + TypeScript | Renderer |
| Styling | Tailwind CSS v4 | Utility CSS (PostCSS) |
| Components | shadcn-style UI | Button, Input, Checkbox |
| API | tRPC v11 | Type-safe procedures |
| IPC | Custom handler + `electron-trpc` preload | Renderer ↔ Main |
| Server state | TanStack Query | Queries & mutations |
| Client state | Zustand | Filter: All / Active / Completed |
| Animation | Framer Motion | Enter animation on new todos |
| Tests | Vitest | `filterTodos` unit tests |
| Auth | Hardcoded user | `demo-user` (no magic link) |

---

## What I built (by day)

### Day 1 — June 1, 2026

**Goal:** Scaffold the app and lay out UI + project structure.

| Done | Details |
|------|---------|
| GitHub repo | Created `electron-vite-create-my-todo---template-react-ts` |
| Project scaffold | electron-vite **react-ts** template (main / preload / renderer) |
| Dependencies | React, TypeScript, Vite, Electron, pinned versions + `package-lock.json` |
| Tailwind v4 | PostCSS + `@tailwindcss/postcss` (Vite 7–compatible setup) |
| shadcn-style UI | `Button`, `Input`, `Checkbox` + `cn()` helper (`clsx` + `tailwind-merge`) |
| App shell | English UI: title, input, filter bar, todo list layout |
| Shared types | `Todo`, `TodoFilter`, `filterTodos()`, hardcoded `USER_ID` |
| Docs (draft) | Initial README with stack overview and learning goals |

**Day 1 outcome:** Runnable Electron window with styled UI; business logic not wired yet.

---

### Day 2 — June 2, 2026

**Goal:** Wire tRPC over IPC, state management, animations, tests, and fix runtime issues.

| Done | Details |
|------|---------|
| tRPC router | `todos.list`, `todos.add`, `todos.toggle`, `todos.delete` in Main (in-memory store) |
| Logging middleware | Terminal prints `[tRPC] query/mutation …` on every call |
| tRPC + IPC (renderer) | Custom `ipcLink` compatible with **tRPC v11** (replaces broken `electron-trpc` renderer link) |
| tRPC + IPC (main) | Custom `registerTrpcIpcHandler` using `callTRPCProcedure` + `getErrorShape` (tRPC v11) |
| Preload | `exposeElectronTRPC()` for IPC bridge |
| TanStack Query | `trpc.Provider` + `useQuery` / `useMutation` in components |
| Zustand | `useUIStore` for `all` \| `active` \| `completed` filter |
| Framer Motion | Spring animation when a todo is added |
| Vitest | `tests/filterTodos.test.ts` (3 cases) |
| Bug fixes | `serialize` error (tRPC v10 vs v11), infinite loading (`getErrorShape is not a function`), preload timing, English copy |
| README | This document |

**Day 2 outcome:** End-to-end flow works—add, toggle, delete todos; terminal shows tRPC logs; tests pass.

---

## Project structure

```
src/
├── main/
│   ├── index.ts              # Electron app + window
│   └── ipc/handler.ts        # tRPC v11 IPC handler (Main process)
├── preload/
│   └── index.ts              # exposeElectronTRPC()
├── shared/
│   ├── types.ts              # Todo, filter helpers
│   └── trpc/
│       ├── router.ts         # tRPC procedures + in-memory DB
│       └── constants.ts      # IPC channel name
└── renderer/src/
    ├── App.tsx
    ├── main.tsx              # Providers (tRPC + React Query)
    ├── lib/
    │   ├── trpc.ts           # createTRPCReact client
    │   └── ipcLink.ts        # tRPC v11 IPC link
    ├── stores/uiStore.ts     # Zustand filter state
    └── components/           # TodoInput, TodoList, TodoItem, FilterBar, ui/*
tests/
└── filterTodos.test.ts
```

---

## tRPC procedures

| Procedure | Type | Description |
|-----------|------|-------------|
| `todos.list` | query | List todos for `demo-user` |
| `todos.add` | mutation | `{ text: string }` → new todo |
| `todos.toggle` | mutation | `{ id: string }` → flip `done` |
| `todos.delete` | mutation | `{ id: string }` → remove todo |

Data lives in a `Map` in the Main process (resets on app restart).

---

## Architecture (tRPC over IPC)

```
┌─────────────────────┐         IPC          ┌─────────────────────┐
│  Renderer (React)   │  ◄────────────────►  │  Main (Node.js)     │
│  trpc + ipcLink     │   electron-trpc      │  appRouter          │
│  TanStack Query     │                      │  in-memory todos    │
└─────────────────────┘                      └─────────────────────┘
```

**Why tRPC over IPC?**

- The renderer is sandboxed and cannot access Node APIs directly.
- Todo CRUD runs in Main; the UI calls typed procedures over IPC.
- Types flow from server router to client—no hand-written REST DTOs.

**Why pin dependencies?**

- Reproducible installs via `package-lock.json` and `npm ci`.
- Electron + Vite + native tooling are sensitive to version drift.
- `.npmrc` uses `save-exact=true`.

---

## Done checklist

- [x] `npm run dev` opens window; add / toggle / delete todos
- [x] Terminal shows tRPC call logs
- [x] Add animation (Framer Motion)
- [x] At least one Vitest test
- [x] English UI
- [x] Pinned dependencies + lockfile

---

## License

MIT
