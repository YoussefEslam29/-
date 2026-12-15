# صُنّاع السعادة: project rules

A menu site for a home kitchen in Alexandria that writes the client's order into WhatsApp. Arabic first, phone first.

@../AGENTS.md

That file comes from Next.js and points to its own docs in `node_modules/next/dist/docs/`. It does not exist until the app is scaffolded. Read the matching guide there before writing Next.js code.

## Read before you build

| File | What it decides |
|---|---|
| `Plans/technical.md` | Tools, folders, data, sign-in, safety |
| `Plans/idea.md` | What the site does, and the wording |
| `Plans/design/DESIGN.md` | Colours, fonts, shapes, motion |
| `Plans/phase-*.md` | The steps for the current phase |

Each phase gets its own plan file before its code is written. Build only what the current phase plan lists.

## Already decided

`Plans/technical.md` wins over `D:\4) projects\inst.md` and over any skill. In particular:

- Sign-in is **Better Auth**, not NextAuth / Auth.js.
- Code lives in `src/`, grouped by feature in `src/features/`.
- Language routing is in `src/proxy.ts`, not `middleware.ts`.
- Cache Components are on: use `'use cache'` with `cacheLife` and `cacheTag`, not `export const revalidate` or `export const dynamic`.
- Changes go through Server Actions that return `{ success, message, data }`. Each one checks the session and the role itself.
- Animation comes from `motion/react`.
- No Vercel-only services or packages, so the site can move to another host.

## Rules that are easy to break

- Arabic is the default, with `lang="ar" dir="rtl"`. English is under `/en`. Ignore the browser's language.
- Use only start and end classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`), never left and right. Arrows and slide directions flip in Arabic.
- Visible words go in `src/messages/ar.json` and `en.json`, not in components.
- Arabic is warm, simple Egyptian. Command verbs on buttons are correct here: «ابعت الطلب على واتساب». Do not change them to formal Arabic, and never add letter spacing to Arabic.
- Tap targets are at least 44 px.
- Tailwind also scans `.claude/` and `Plans/` and ships classes it finds there. Right after `@import "tailwindcss";` in `src/app/globals.css`, keep `@source not "../../.claude";` and `@source not "../../Plans";`.
- Money is whole piastres. Dates follow Cairo time.
- Never invent a price, a review or a product photo. A missing price shows «السعر على واتساب».
- Never store a client's name, phone or address on the server.

## Skills

| Job | Use |
|---|---|
| Follow a phase plan | `superpowers:subagent-driven-development` or `superpowers:executing-plans` |
| Interface parts | `shadcn` |
| Models and indexes | `mongodb-schema-design` |
| Database connection | `mongodb-connection` |
| next-intl, Mongoose, motion and other library questions | Context7 |

- **Do not use `nextjs-fullstack-builder` here.** It sets up NextAuth, no `src` folder, older caching, and another project's colours and corners.
- `DESIGN.md` is the approved look. A design skill may help carry it out, not replace its colours, fonts or layout.
- Skip the Cloudinary skills version check.
- `.claude/skills/shadcn` was edited on purpose: no command runs when it loads, no commands are pre-approved, and the CLI is pinned to 4.24.1. Updating it or running `npx skills install --force` would undo that, so reapply it afterwards.
- Add components only from the official shadcn registry unless the user names another one.

## Finishing a task

- Run the checks the phase plan lists for that task and report the real output.
- Look at interface changes at 375 px wide, in Arabic and English, light and dark.
- Commit at the end of each plan task. Push or deploy only when the user says so.
