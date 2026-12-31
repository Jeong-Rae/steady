const artwork = {
  // [TODO] 오류 그림을 3D 스타일 에셋으로 교체합니다.
  error: (
    <g fill="currentColor">
      <circle cx="24" cy="24" r="24" opacity="0.1" />
      <path d="M24 13.33v13.34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="24" cy="34.67" r="2.4" />
    </g>
  ),
  documents: (
    <g fill="currentColor">
      <rect x="7" y="7" width="29" height="36" rx="5" opacity=".1" transform="rotate(-9 21 25)" />
      <rect x="12" y="4" width="29" height="36" rx="5" opacity=".15" />
      <path d="M19 14h15M19 21h15M19 28h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".5" />
    </g>
  ),
}

type AssetProps = {
  name: keyof typeof artwork
  size: number
}

export function Asset({ name, size }: AssetProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {artwork[name]}
    </svg>
  )
}
