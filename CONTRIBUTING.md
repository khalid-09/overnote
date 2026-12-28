# Contributing

Thanks for helping. For anything bigger than a small fix, open an issue first so we can agree on the approach.

## Set up

The pnpm and Node versions are pinned in `package.json`. You also need a Postgres database you can throw away, because the tests write to it.

```sh
pnpm install
cp apps/demo/.env.example apps/demo/.env.local   # then set both values
pnpm build
pnpm dev
```

## Before you open a pull request

```sh
pnpm format
pnpm build
pnpm lint
pnpm --filter overnote test
```

If users of the package will notice your change, run `pnpm changeset` and commit the file it creates. It becomes the changelog entry.

## Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), such as `fix(widget): keep the pin in place on resize`. Keep each commit to one change.

## Releases

Merging to `main` with changesets opens a "version packages" pull request. Merging that one sends the new version to npm, where a maintainer approves it before it goes live.
