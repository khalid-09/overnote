// `import css from "./styles.css?inline"` gives the compiled stylesheet as a
// string (see build/inline-tailwind.ts).
declare module "*.css?inline" {
  const css: string;
  export default css;
}
