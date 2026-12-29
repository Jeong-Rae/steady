export function restoreFocus(trigger: HTMLElement) {
  return (event: Event) => {
    event.preventDefault()
    trigger.focus()
  }
}
