import * as React from "react"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface SpinnerProps extends React.ComponentProps<"svg"> {
  size?: "xs" | "sm" | "default" | "lg" | "xl"
  variant?: "default" | "primary" | "secondary" | "white" | "muted"
}

const sizeClasses = {
  xs: "size-3.5",
  sm: "size-4",
  default: "size-5",
  lg: "size-8",
  xl: "size-12",
}

const variantClasses = {
  default: "text-foreground",
  primary: "text-primary",
  secondary: "text-secondary-foreground",
  white: "text-white",
  muted: "text-muted-foreground",
}

function Spinner({
  className,
  size = "sm",
  variant = "default",
  ...props
}: SpinnerProps) {
  return (
    <Loader2
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn(
        "animate-spin shrink-0",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}

interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "xs" | "sm" | "default" | "lg" | "xl"
  variant?: "default" | "primary" | "secondary" | "white" | "muted"
  text?: string
}

function Loader({
  className,
  size = "default",
  variant = "primary",
  text,
  ...props
}: LoaderProps) {
  return (
    <div
      className={cn("flex flex-col items-center justify-center gap-2 text-center p-4", className)}
      {...props}
    >
      <Spinner size={size} variant={variant} />
      {text && (
        <p className="text-xs sm:text-sm font-medium text-muted-foreground animate-pulse">
          {text}
        </p>
      )}
    </div>
  )
}

function PageLoader({ text = "Loading data..." }: { text?: string }) {
  return (
    <div className="min-h-[400px] w-full flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative flex items-center justify-center">
        <div className="absolute size-14 rounded-full border-4 border-primary/20 animate-ping" />
        <div className="p-3 bg-primary/10 rounded-2xl">
          <Spinner size="lg" variant="primary" />
        </div>
      </div>
      <p className="text-sm font-medium text-muted-foreground animate-pulse tracking-wide">
        {text}
      </p>
    </div>
  )
}

function LoaderOverlay({ text }: { text?: string }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-xs rounded-2xl transition-all">
      <Loader size="lg" variant="primary" text={text} />
    </div>
  )
}

export { Spinner, Loader, PageLoader, LoaderOverlay }

