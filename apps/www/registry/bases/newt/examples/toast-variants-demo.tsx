import {
  Toast,
  ToastContent,
  ToastDescription,
  ToastIcon,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/registry/bases/newt/ui/toast"

/*
 * `variant` picks the icon's glyph and colour, and how a screen reader hears
 * the toast: `danger` interrupts, the others wait. The title says what
 * happened, so the colour is never the only cue. `duration={0}` keeps all
 * four on screen, and without a `ToastClose` only a swipe or Escape
 * dismisses them.
 */
export default function ToastVariantsDemo() {
  return (
    <ToastProvider>
      <ToastViewport className="static items-start" />
      <Toast variant="info" duration={0}>
        <ToastIcon />
        <ToastContent>
          <ToastTitle>New version available</ToastTitle>
          <ToastDescription>Reload to get the latest update.</ToastDescription>
        </ToastContent>
      </Toast>
      <Toast variant="success" duration={0}>
        <ToastIcon />
        <ToastContent>
          <ToastTitle>Changes saved</ToastTitle>
          <ToastDescription>
            Your server settings are up to date.
          </ToastDescription>
        </ToastContent>
      </Toast>
      <Toast variant="warning" duration={0}>
        <ToastIcon />
        <ToastContent>
          <ToastTitle>Almost out of space</ToastTitle>
          <ToastDescription>Uploads stop at 10 MB.</ToastDescription>
        </ToastContent>
      </Toast>
      <Toast variant="danger" duration={0}>
        <ToastIcon />
        <ToastContent>
          <ToastTitle>Message not sent</ToastTitle>
          <ToastDescription>
            You are offline. It will send when you reconnect.
          </ToastDescription>
        </ToastContent>
      </Toast>
    </ToastProvider>
  )
}
