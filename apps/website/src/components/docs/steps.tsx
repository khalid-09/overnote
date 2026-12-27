type StepsProps = {
  children: React.ReactNode;
};

/** Numbers the h3 headings inside it. */
function Steps({ children }: StepsProps) {
  return (
    <div className="docs-steps relative ms-3.5 border-l ps-7 *:not-first:mt-5 md:ps-9 [&_h3]:not-first:mt-10">
      {children}
    </div>
  );
}

export default Steps;
