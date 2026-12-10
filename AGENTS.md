# Project Notes

- This portfolio uses TanStack Start, React, TypeScript, and Tailwind CSS.
- Keep public profile facts and project details in `src/lib/portfolio.ts`.
- Keep each public page in its own TanStack file route under `src/routes/`.
- Keep project descriptions accurate and limited to work represented in the portfolio.
- Run `bun run test`, `bun run lint`, and `bun run build` before publishing changes.

## Portfolio architecture
- Use shared portfolio components and semantic styles from the global stylesheet.
- Keep the CV action as an availability dialog until the owner supplies a PDF; then serve it from the configured same-origin CV URL.
