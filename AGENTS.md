<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Session Continuity & Handover Rule

1. At the start of every new conversation/session, read `HANDOVER.md` in the repository root to load full Bazar Mauritius architecture, design rules, and recent changes.
2. At the end of every task that modifies code, UX, or architecture, update `HANDOVER.md` (specifically **Latest Changes Completed** and any new files/state keys) so the user can start a fresh session for the next task at any time without losing context.
3. **Always Commit & Push**: At the end of every task that modifies files, stage, commit with a clear descriptive message, and `git push` to the remote repository (`origin`) after verification passes.
