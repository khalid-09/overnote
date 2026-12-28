# Overnote

Figma-style comments on your live website, installed into your own Next.js app.

Press `C`, click anywhere on the page and leave a note. It stays pinned to that spot, and it's saved in your own Postgres database.

## Setup

Overnote needs Next.js 15 or newer with the App Router, React 18.2 or newer, Node.js 22.12 or newer and a Postgres database.

Run this in your app's folder:

```sh
npx overnote init
```

It shows every change and asks before making any. Then start your app and open it to create the first admin.

Overnote is on in development and on Vercel previews, and off everywhere else until you turn it on.

## Learn more

The [full README](https://github.com/khalid-09/overnote#readme) covers setting it up by hand, inviting people and using it on your live site.

## License

[MIT](https://github.com/khalid-09/overnote/blob/main/LICENSE)
