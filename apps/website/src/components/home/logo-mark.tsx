import { useId } from "react";

type LogoMarkProps = {
  className?: string;
};

function LogoMark({ className }: LogoMarkProps) {
  const mask = useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <mask id={mask}>
        <path fill="#fff" d="M0 0h24v24H0z" />
        <path
          fill="#000"
          stroke="#000"
          strokeWidth="3.5"
          d="M1 1h8a8 8 0 1 1-8 8Z"
        />
      </mask>
      <path className="fill-brand" d="M1 1h8a8 8 0 1 1-8 8Z" />
      <path mask={`url(#${mask})`} d="M7 7h8a8 8 0 1 1-8 8Z" />
    </svg>
  );
}

export default LogoMark;
