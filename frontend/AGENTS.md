<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ATS Project Instructions

## Project Context

This project is an Applicant Tracking System (ATS).
Read `prd.md` before implementing features.

## Development Rules

- Use Next.js App Router.
- Use TypeScript.
- Use Tailwind CSS.
- Use reusable components.
- Follow the existing folder structure.
- Keep API logic separate from UI components.
- Do not modify backend code unless explicitly requested.
- Never expose backend secrets or Gemini API keys.
- Follow actual backend API contracts.
- Do not create dummy data when real API data is available.

## Agent Workflow

1. Inspect existing files before modifying them.
2. Read relevant Next.js documentation from node_modules.
3. Implement only the requested task.
4. Run TypeScript checks and ESLint.
5. Update `history/update.md` after completing a task.
6. Do not overwrite previous history entries.
