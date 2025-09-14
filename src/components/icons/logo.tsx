import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 6V3" />
      <path d="M6 12H3" />
      <path d="M18 12h3" />
      <path d="M12 18v3" />
      <path d="M9 15.5a2.5 2.5 0 0 1 0-5" />
      <path d="M15 15.5a2.5 2.5 0 0 0 0-5" />
      <path d="M11.996 21.004A7.5 7.5 0 0 0 20.5 12h-17a7.5 7.5 0 0 0 8.496 9.004Z" />
      <path d="M8.5 3a2.5 2.5 0 0 1 4 2.5" />
    </svg>
  );
}
