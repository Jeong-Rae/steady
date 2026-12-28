export function portalContainer(trigger: HTMLElement) {
  return trigger.closest<HTMLElement>('[data-s3d-brand]:not(html), [data-s3d-theme]:not(html), [data-market]:not(html)')
    ?? document.body
}
