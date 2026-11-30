# Changesets

Run `pnpm changeset` after a change that users of `overnote` should know about.
It asks for the bump type (patch, minor, major) and a one-line summary, and
writes a small markdown file here. `pnpm version-packages` turns those files
into a version bump and a CHANGELOG entry.
