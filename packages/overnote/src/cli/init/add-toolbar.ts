import { parse, type Expression, type File } from "@babel/parser";
import { MagicString } from "magic-string";
import { walk } from "zimmerframe";

type Program = File["program"];
type JsxElement = Extract<Expression, { type: "JSXElement" }>;

const TOOLBAR = "<OvernoteToolbar overnote={overnote} />";

const parseLayout = (source: string) => {
  try {
    return parse(source, {
      sourceType: "module",
      plugins: ["typescript", "jsx"],
    }).program;
  } catch {
    return null;
  }
};

const isBody = ({ openingElement: { name } }: JsxElement): boolean =>
  name.type === "JSXIdentifier" && name.name === "body";

const findBodies = (program: Program): JsxElement[] => {
  const bodies: JsxElement[] = [];
  walk<Program | JsxElement, null>(program, null, {
    JSXElement(node, { next }) {
      if (isBody(node)) bodies.push(node);
      next();
    },
  });
  return bodies;
};

/** The spaces or tabs before a position, or `null` if other code is there. */
const indentAt = (source: string, position: number): string | null => {
  const line = source.slice(
    source.lastIndexOf("\n", position - 1) + 1,
    position,
  );
  return line.trim() === "" ? line : null;
};

const insertToolbar = (
  edit: MagicString,
  { openingElement, closingElement }: JsxElement,
  newline: string,
): boolean => {
  const open = openingElement.start;
  const contentStart = openingElement.end;
  const close = closingElement?.start;
  if (open == null || contentStart == null || close == null) return false;

  const source = edit.original;
  const closeIndent = indentAt(source, close);
  const outer = closeIndent ?? indentAt(source, open);
  const inner = `${outer}${outer?.startsWith("\t") ? "\t" : "  "}`;
  const isOneLine = !source.slice(contentStart, close).includes("\n");

  if (closeIndent !== null) {
    edit.appendLeft(close - closeIndent.length, `${inner}${TOOLBAR}${newline}`);
  } else if (isOneLine && outer !== null) {
    // <body>{children}</body> is opened up, one child to a line.
    edit.appendLeft(contentStart, `${newline}${inner}`);
    edit.appendLeft(close, `${newline}${inner}${TOOLBAR}${newline}${outer}`);
  } else {
    edit.appendLeft(close, TOOLBAR);
  }
  return true;
};

/**
 * Adds the toolbar to the end of a layout's `<body>`, leaving the rest as it
 * was. Answers `null` when it isn't sure where the toolbar goes.
 */
export const addToolbar = (
  source: string,
  configPath: string,
): string | null => {
  const program = parseLayout(source);
  if (!program) return null;

  const [body, ...others] = findBodies(program);
  if (!body || others.length > 0) return null;

  // The toolbar reads the config on the server, so a client layout can't show it.
  const isClient = program.directives.some(
    ({ value }) => value.value === "use client",
  );
  // The file already uses the name for something, maybe an unfinished setup.
  if (isClient || /\bovernote\b/.test(source)) return null;

  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  const edit = new MagicString(source);
  if (!insertToolbar(edit, body, newline)) return null;

  const imports = program.body.filter(
    ({ type }) => type === "ImportDeclaration",
  );
  const last = imports.at(-1) ?? program.directives.at(-1);
  const lastText = last ? source.slice(last.start ?? 0, last.end ?? 0) : "";
  const quote = lastText.includes("'") ? "'" : '"';
  const end = last && !lastText.endsWith(";") ? "" : ";";
  const lines = [
    `import { OvernoteToolbar } from ${quote}overnote/next${quote}${end}`,
    `import { overnote } from ${quote}${configPath}${quote}${end}`,
  ].join(newline);

  const lineEnd = last ? source.indexOf("\n", last.end ?? 0) + 1 : 0;
  edit.appendLeft(lineEnd, `${lines}${newline}`);

  // A comment or odd line break around the imports could swallow the new ones.
  const result = edit.toString();
  const added = parseLayout(result)?.body.filter(
    ({ type }) => type === "ImportDeclaration",
  );
  return added?.length === imports.length + 2 ? result : null;
};
