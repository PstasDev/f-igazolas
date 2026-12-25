"use client"

import { Check, Info, Loader2Icon, TriangleAlertIcon, X } from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Solid colours per type, so the outcome is readable at a glance. Colours live in globals.css.
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      closeButton
      icons={{
        success: <Check className="size-5" strokeWidth={2.5} />,
        info: <Info className="size-5" />,
        warning: <TriangleAlertIcon className="size-5" />,
        error: <X className="size-5" strokeWidth={2.5} />,
        loading: <Loader2Icon className="size-5 animate-spin" />,
      }}
      toastOptions={{ classNames: { toast: "app-toast" } }}
      {...props}
    />
  )
}

export { Toaster }
