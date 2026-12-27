import { describe, expect, it } from "vitest";
import { addToolbar } from "../src/cli/init/add-toolbar";

const add = (source: string) => addToolbar(source, "@/overnote.config");

describe("addToolbar", () => {
  it("opens up a body on one line, like create-next-app's", () => {
    expect(
      add(`import type { Metadata } from "next";
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex">{children}</body>
    </html>
  );
}
`),
    ).toBe(`import type { Metadata } from "next";
import "./globals.css";
import { OvernoteToolbar } from "overnote/next";
import { overnote } from "@/overnote.config";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex">
        {children}
        <OvernoteToolbar overnote={overnote} />
      </body>
    </html>
  );
}
`);
  });

  it("goes last in a longer body, in the file's own style", () => {
    expect(
      add(`import { Providers } from './providers' // app state

// </body> in a comment is not a body
export default ({ children }) => (
\t<html>
\t\t<body>
\t\t\t<Providers>{children}</Providers>
\t\t</body>
\t</html>
)
`),
    ).toBe(`import { Providers } from './providers' // app state
import { OvernoteToolbar } from 'overnote/next'
import { overnote } from '@/overnote.config'

// </body> in a comment is not a body
export default ({ children }) => (
\t<html>
\t\t<body>
\t\t\t<Providers>{children}</Providers>
\t\t\t<OvernoteToolbar overnote={overnote} />
\t\t</body>
\t</html>
)
`);
  });

  it("keeps Windows line endings", () => {
    const result = add(
      'import "./a.css";\r\nexport default ({ children }) => (\r\n  <html>\r\n    <body>{children}</body>\r\n  </html>\r\n);\r\n',
    );

    expect(result).toContain("<OvernoteToolbar");
    expect(result?.replaceAll("\r\n", "")).not.toContain("\n");
  });

  it("puts the imports first in a file without any", () => {
    expect(
      add(
        "export default ({ children }) => <html><body>{children}</body></html>;",
      ),
    ).toBe(`import { OvernoteToolbar } from "overnote/next";
import { overnote } from "@/overnote.config";
export default ({ children }) => <html><body>{children}<OvernoteToolbar overnote={overnote} /></body></html>;`);
  });

  it.each([
    ["no body", "export default ({ children }) => children;"],
    [
      "two bodies",
      "export default ({ a }) => a ? <html><body>1</body></html> : <html><body>2</body></html>;",
    ],
    ["an empty body tag", "export default () => <html><body /></html>;"],
    [
      "a client layout",
      '"use client";\nexport default ({ children }) => <html><body>{children}</body></html>;',
    ],
    [
      "the name overnote in use",
      "const overnote = 1;\nexport default ({ children }) => <html><body>{children}</body></html>;",
    ],
    [
      "a comment that would swallow the imports",
      'import "./a.css"; /* one\ntwo */\nexport default ({ children }) => <html><body>{children}</body></html>;',
    ],
    ["a syntax error", "export default ( => <body></body>"],
  ])("leaves the file alone with %s", (_, source) => {
    expect(add(source)).toBeNull();
  });
});
