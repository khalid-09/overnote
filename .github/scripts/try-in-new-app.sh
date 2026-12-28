#!/usr/bin/env bash
# Sets up a packed Overnote in a new Next.js app, builds it and calls its API.
# Usage: DATABASE_URL=... try-in-new-app.sh <overnote.tgz> <next version> <react version>
set -euo pipefail

tarball=$(realpath "$1")
port=3299
app=$(mktemp -d)
cd "$app"

mkdir app
cat > app/layout.tsx <<'TSX'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
TSX
echo 'export default function Page() { return <h1>Hello</h1>; }' > app/page.tsx
echo '{ "compilerOptions": { "strict": true, "skipLibCheck": true, "jsx": "preserve", "module": "esnext", "moduleResolution": "bundler", "paths": { "@/*": ["./*"] } } }' > tsconfig.json
echo '{ "private": true }' > package.json
printf 'DATABASE_URL="%s"\n' "$DATABASE_URL" > .env.local

npm install --no-audit --no-fund "next@$2" "react@$3" "react-dom@$3" "$tarball"
npm install --no-audit --no-fund -D typescript@5 @types/node@22 "@types/react@${3%%.*}"

node node_modules/overnote/dist/cli.js init --yes
grep -q "<OvernoteToolbar" app/layout.tsx
node node_modules/next/dist/bin/next build

node node_modules/next/dist/bin/next dev -p "$port" &
server=$!
trap 'kill "$server"' EXIT
curl --silent --show-error --fail --retry 30 --retry-delay 1 --retry-connrefused \
  "http://localhost:$port/api/overnote/setup"
