import {
  Toast,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastIcon,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/registry/bases/newt/ui/toast"

/*
 * A toast is never wider than 280px. Longer text wraps, and a word with no
 * break point breaks anywhere, so the toast stays inside a narrow screen.
 */
export default function ToastLongDemo() {
  return (
    <ToastProvider>
      <ToastViewport className="static items-start" />
      <Toast variant="info" duration={0}>
        <ToastIcon />
        <ToastContent>
          <ToastTitle>
            A long notification title that wraps onto a second line
          </ToastTitle>
          <ToastDescription>
            The invite to https://example.com/invite/a-very-long-invite-code
            expires in seven days. Share it before then.
          </ToastDescription>
        </ToastContent>
        <ToastClose />
      </Toast>
    </ToastProvider>
  )
}
