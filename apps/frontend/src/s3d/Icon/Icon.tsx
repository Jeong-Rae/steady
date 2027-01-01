const shapes = {
  zoomIn: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6M7 10h6M10 7v6" />
    </>
  ),
  zoomOut: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6M7 10h6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4m8-4v4M3 10h18M8 15h2" />
    </>
  ),
  close: <path d="M6 6l12 12M6 18L18 6" strokeWidth="2" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  check: <path d="m4 12 5 5L20 6" strokeWidth="2.5" />,
  help: (
    <g transform="scale(1.5)">
      <circle cx="8" cy="8" r="6.8" strokeWidth="1.4" />
      <path d="M6 6a2 2 0 1 1 3 1.7Q8 8.2 8 9M8 11.3v.1" strokeWidth="1.5" />
    </g>
  ),
  star: (
    <path transform="scale(1.2)" fill="currentColor" stroke="none"
      d="m10 1 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4L.8 7.7l6.4-.9Z" />
  ),
}

type IconProps = {
  name: keyof typeof shapes
  size?: number
}

export function Icon({ name, size = 18 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[name]}
    </svg>
  )
}
