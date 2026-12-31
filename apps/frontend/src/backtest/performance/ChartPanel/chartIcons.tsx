import { mapValues } from 'es-toolkit'

const up = 'var(--s3d-comp-chart-up-stroke)'
const down = 'var(--s3d-comp-chart-down-stroke)'
const line = 'var(--s3d-comp-chart-line-stroke)'

const shapes = {
  range: (
    <g strokeWidth="4" strokeLinecap="butt">
      <path stroke={up} d="M4 16V8 M14 12V2" />
      <path stroke={down} d="M9 8V12" />
    </g>
  ),
  candle: (
    <>
      <path stroke={up} d="M4 7V16 M14 2V12" />
      <path stroke={down} d="M9 5V14" />
      <path stroke={up} strokeWidth="4" strokeLinecap="butt" d="M4 10V14 M14 4V10" />
      <path stroke={down} strokeWidth="4" strokeLinecap="butt" d="M9 7V12" />
    </>
  ),
  area: (
    <>
      <path fill={line} fillOpacity="0.25" d="M2 12L7 6L11 9L16 3V15H2Z" />
      <path stroke={line} d="M2 12L7 6L11 9L16 3" />
    </>
  ),
  baseline: (
    <>
      <path stroke="var(--s3d-comp-chart-label-fg)" strokeDasharray="2 2" d="M2 9H16" />
      <path stroke={down} d="M2 9L5 14L9 9" />
      <path stroke={up} d="M9 9L13 4L16 7" />
    </>
  ),
}

export const chartIcons = mapValues(shapes, shape => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none"
    strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    {shape}
  </svg>
))
