# Overnote

[![npm](https://img.shields.io/npm/v/overnote)](https://www.npmjs.com/package/overnote) [![CI](https://github.com/khalid-09/overnote/actions/workflows/ci.yml/badge.svg)](https://github.com/khalid-09/overnote/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Website](https://overnote.khalidansari.me) · [Documentation](https://overnote.khalidansari.me/docs)

Figma-style comments on your live website, installed into your own Next.js app.

Press `C`, click anywhere on the page and leave a note. It stays pinned to that spot, and it's saved in your own Postgres database.

> [!NOTE]
> Overnote is in early development, so expect changes before 1.0.

## Features

- Comment on any element or blank space
- Pins that overlap group into one, with a list and previous/next navigation
- Reply, edit and delete, with a message when saving fails
- Resolve a comment to move it to the inbox, and reopen it from there
- Invite people with a link. Clients comment from theirs without a password
- Only people you've let in can see or write comments
- Keyboard shortcuts: `C` to comment, `Esc` to go back
- Runs in a shadow root, so its styles and your site's don't collide
- Self-hosted: the API is a route in your app and the data stays in your database

## Setup

Overnote needs Next.js 15 or newer with the App Router, React 18.2 or newer, Node.js 22.12 or newer and a Postgres database.

Run this in your app's folder:

```sh
npx overnote init
```

It asks for your Postgres database URL if `DATABASE_URL` isn't set, shows every change and asks before making any. Then it installs `overnote`, creates the config and the API route, adds the toolbar to your root layout and saves a random `OVERNOTE_SECRET` in `.env.local`.

Running it again only adds what's missing. To skip the questions, set `DATABASE_URL` first and add `--yes`.

### Set it up by hand

Install `overnote`, then set `DATABASE_URL` and `OVERNOTE_SECRET` in `.env.local`. Make the secret with `openssl rand -base64 32`.

Configure it once:

```ts
// overnote.config.ts
import { createOvernote, postgresAdapter } from "overnote";

export const overnote = createOvernote({
  db: postgresAdapter({ url: process.env.DATABASE_URL! }),
  // Signs login cookies and client links, so changing it ends them all.
  secret: process.env.OVERNOTE_SECRET!,
});
```

Add the API route:

```ts
// app/api/overnote/[[...path]]/route.ts
import { toNextJsHandler } from "overnote/next";
import { overnote } from "@/overnote.config";

export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
```

Render the toolbar in your root layout:

```tsx
// app/layout.tsx
import { OvernoteToolbar } from "overnote/next";
import { overnote } from "@/overnote.config";

function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <OvernoteToolbar overnote={overnote} />
      </body>
    </html>
  );
}

export default RootLayout;
```

The tables are created on the first request, under an `overnote` schema.

### First login

In development, open your site and create the first admin. On a deployed site, open it with `#overnote` at the end of the address, then follow the setup link printed in the server log.

On a deployed site the **Log In** button only shows in browsers that have logged in before. Anywhere else, add `#overnote` to the address to log in.

### Forgotten passwords

An admin can make a reset link: open **People**, then the menu next to the person.

If the only admin is locked out, run this in your app's folder:

```sh
npx overnote reset-link you@example.com
```

It prints a link that works once, for 1 day. It uses `DATABASE_URL` from the environment, `.env.local` or `.env`, so set that to your live site's database first.

### When it's on

By default Overnote is on in development and on Vercel previews, and off everywhere else. When it's off, the API answers 404 and visitors download none of the toolbar.

To use it on your live site, pass `enabled: true` to `createOvernote`, and set `DATABASE_URL` and a new `OVERNOTE_SECRET` there. The toolbar only downloads in browsers that have used it before, or that open an `#overnote` link.

## Development

The repo uses pnpm workspaces and Turborepo. The pnpm and Node versions are pinned in `package.json`.

```sh
pnpm install
cp apps/demo/.env.example apps/demo/.env.local   # then set both values
pnpm build
pnpm dev                                         # demo on http://localhost:3100
```

| Command          | What it does              |
| ---------------- | ------------------------- |
| `pnpm typecheck` | Type-checks every package |
| `pnpm lint`      | Lints with oxlint         |
| `pnpm format`    | Formats with oxfmt        |

Tests run from the package folder:

```sh
cd packages/overnote
pnpm test
```

They use the database in `apps/demo/.env.local` and write to it, so point it at one you can throw away.

| Folder              | Contents                   |
| ------------------- | -------------------------- |
| `packages/overnote` | The library                |
| `packages/tsconfig` | Shared TypeScript configs  |
| `apps/demo`         | A Next.js app that uses it |
| `apps/website`      | Overnote's own website     |

Built with [Effect](https://effect.website) and [Drizzle](https://orm.drizzle.team) on the server, and [Solid](https://www.solidjs.com) with Tailwind CSS in the widget.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems [privately](SECURITY.md).

## License

[MIT](LICENSE)
