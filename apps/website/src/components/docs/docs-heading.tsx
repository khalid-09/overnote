type DocsHeadingProps = React.ComponentProps<"h2"> & {
  as: "h2" | "h3";
};

function DocsHeading({ as: Tag, id, children, ...props }: DocsHeadingProps) {
  return (
    <Tag id={id} {...props}>
      <a href={`#${id}`} className="group/heading rounded-sm">
        {children}
        <span
          aria-hidden="true"
          className="ms-2 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover/heading:opacity-100"
        >
          #
        </span>
      </a>
    </Tag>
  );
}

export default DocsHeading;
