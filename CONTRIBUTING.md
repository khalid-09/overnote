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

## Branches

`main` is always ready to release. Every push to it deploys the website, so only finished work goes there.

1. Start a branch from `main` for each change. Name it after the kind of change and the topic, such as `feat/site-inbox`, `fix/phone-zoom` or `docs/hosting`.
2. Keep it small and short-lived, and open a pull request into `main`.
3. When the checks pass, merge it with "Rebase and merge", which keeps the commits. Then delete the branch.

Typos and other small docs fixes can go straight to `main`.

### Release branches

Most releases don't need a branch of their own: a release is whatever was merged since the last one. Use `release/x.y.z` only when several changes have to reach `main` together. Start their branches from the release branch, merge them back into it, then open one pull request from it into `main`.

## Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), such as `fix(widget): keep the pin in place on resize`. Keep each commit to one change.

## Releases

Overnote uses [Changesets](https://github.com/changesets/changesets).

1. A change that users of the package will notice comes with a changeset. Changes to the website, the docs or this guide don't need one.
2. Merging changesets to `main` opens a "version packages" pull request, or updates it. It collects the changes, the new version and the changelog.
3. Merging that pull request sends the new version to npm, where a maintainer approves it before it goes live.

The website shows new docs as soon as they're on `main`. If they describe something that isn't on npm yet, release it right after.
