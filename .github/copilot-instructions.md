# Raavan Builder — GitHub Copilot Instructions

## Project Overview
Next.js visual pipeline/workflow editor for the Raavan agent platform.
Drag-and-drop node editor using React Flow for building agent workflows.

## Stack
| Concern | Choice |
|---|---|
| Framework | **Next.js 15** with App Router |
| Language | **TypeScript** (strict) |
| Styling | **Tailwind CSS v4** |
| Package mgr | **pnpm** |
| Flow Editor | **@xyflow/react** (React Flow) |
| State | **Zustand** |
| UI | **shadcn/ui** + Radix primitives |

---

## CI — CRITICAL RULE

Every repo has a `Makefile` with a `make ci` target that runs the full local preflight:
**install → lint → typecheck → build → security-soft**

**After making any code changes, always run `make ci` to verify nothing is broken.**
This is mandatory before committing or considering work complete.

```bash
make ci
```

---

## Conventions
- Every component is a named export function (no default exports for components).
- `"use client"` directive at the top for interactive components.
- No `any` — use `unknown` and narrow.
- Dev server runs on port **3002** (`pnpm dev`).
