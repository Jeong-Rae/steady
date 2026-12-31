const mobileMax = 640
const tabletMax = 960

export const widths = {
  narrowMobile: 320,
  mobile: 390,
  mobileMax,
  tabletMin: mobileMax + 1,
  tablet: 768,
  tabletMax,
  desktopMin: tabletMax + 1,
  desktop: 1280,
  laptop: 1440,
} as const

export const defaultHeight = 720
export const narrowMobile = { width: widths.narrowMobile, height: defaultHeight } as const
export const mobile = { width: widths.mobile, height: defaultHeight } as const
export const shortMobile = { width: 375, height: 440 } as const
export const shortDesktop = { width: widths.desktop, height: 620 } as const

export type Viewport = { readonly width: number; readonly height: number }

export const tablet = { width: widths.tablet, height: 850 } as const
export const desktop = { width: widths.desktop, height: defaultHeight } as const
export const widescreen = { width: 2560, height: 1440 } as const
export const ultrawide = { width: 3440, height: 1440 } as const
export const portrait = { width: 1080, height: 1920 } as const

export const representativeViewports = [
  mobile, tablet, desktop, widescreen, ultrawide, portrait,
] as const
