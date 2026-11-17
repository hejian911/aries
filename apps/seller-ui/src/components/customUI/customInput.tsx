import * as React from "react"
import { Input as BaseInput } from "@/components/ui/input"
import { cn } from "cn"

type CustomInputProps = React.ComponentProps<typeof BaseInput>;

const CustomInput = React.forwardRef<HTMLInputElement, CustomInputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <BaseInput
        ref={ref}
        type={type}
        className={cn(
          "h-10 w-full min-w-0 rounded-xl border border-input bg-background/80 px-3.5 py-2 text-sm text-foreground shadow-2xs transition-all outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/70 hover:border-muted-foreground/30 focus-visible:border-primary focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
          className
        )}
        {...props}
      />
    )
  }
)
CustomInput.displayName = "CustomInput"

export { CustomInput, CustomInput as Input }
