import { defaultHeight, narrowMobile, representativeViewports, widths } from '@tests/viewports'

const settingsActionsMax = 380
const settingsWidths = [
  settingsActionsMax - 1, settingsActionsMax, settingsActionsMax + 1,
  widths.mobileMax, widths.tabletMin,
  widths.tabletMax, widths.desktopMin,
  widths.laptop,
] as const
export const settingsViewports = [
  narrowMobile,
  ...settingsWidths.map(width => ({ width, height: defaultHeight })),
  ...representativeViewports,
] as const
