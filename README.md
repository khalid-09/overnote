# Overnote

Figma-style comments on your live website, installed into your own Next.js app.

Press `C`, click anywhere on the page and leave a note. It stays pinned to that spot, and it's saved in your own Postgres database.

> [!WARNING]
> Overnote is in early development and not on npm yet. You can create the first admin and log in, but there are no screens for inviting anyone else yet.

## Features

- Comment on any element or blank space
- Pins that overlap group into one, with a list and previous/next navigation
- Edit and delete, with a message when saving fails
- Only people who are logged in can see or write comments
- Keyboard shortcuts: `C` to comment, `Esc` to go back
- Runs in a shadow root, so its styles and your site's don't collide
- Self-hosted: the API is a route in your app and the data stays in your database

Planned: screens for invites, author names, replies and resolving.

## Usage

Overnote needs Next.js 16 or newer, React 19 or newer and a Postgres database.

Configure it once:

```ts
// configs/overnote.config.ts
import { createOvernote, postgresAdapter } from "overnote";

export const overnote = createOvernote({
  db: postgresAdapter({ url: process.env.DATABASE_URL! }),
  // Signs login cookies. Make one with: openssl rand -base64 32
  secret: process.env.OVERNOTE_SECRET!,
});
```

Add the API route:

```ts
// app/api/overnote/[[...path]]/route.ts
import { toNextJsHandler } from "overnote/next";
import { overnote } from "@/configs/overnote.config";

export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
```

Render the toolbar in your root layout:

```tsx
// app/layout.tsx
import { OvernoteToolbar } from "overnote/next";
import { overnote } from "@/configs/overnote.config";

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

In development, open your site and create the first admin. On a deployed site, open it once, then follow the setup link printed in the server log.

On a deployed site the **Log In** button only shows in browsers that have logged in before. Anywhere else, add `#overnote` to the address to log in.

### Forgotten passwords

An admin can make a reset link: open **People**, then the menu next to the person.

If the only admin is locked out, run this in your app's folder:

```sh
npx overnote reset-link you@example.com
```

It prints a link that works once, for 1 day. It uses `DATABASE_URL` from the environment, `.env.local` or `.env`, so set that to your live site's database first.

### When it's on

By default Overnote is on in development and on Vercel previews, and off everywhere else. When it's off, the API answers 404 and visitors download none of the toolbar. Pass `enabled` to `createOvernote` to override this.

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

Built with [Effect](https://effect.website) and [Drizzle](https://orm.drizzle.team) on the server, and [Solid](https://www.solidjs.com) with Tailwind CSS in the widget.

## License

[MIT](LICENSE)
