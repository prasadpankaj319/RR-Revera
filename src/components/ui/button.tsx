import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] min-h-11 px-5",
  {
    variants: {
      variant: {
        primary:
          "bg-plum text-white hover:bg-plum-hover shadow-sm",
        whatsapp:
          "bg-whatsapp text-white hover:bg-whatsapp-hover shadow-sm",
        secondary:
          "bg-lilac text-plum hover:bg-border-soft border border-border-soft",
        outline:
          "border border-plum/30 bg-white text-plum hover:bg-lilac",
        ghost:
          "text-ink hover:bg-lilac",
        destructive:
          "bg-red-700 text-white hover:bg-red-800",
      },
      size: {
        default: "min-h-11 px-5 py-2.5 text-sm",
        lg: "min-h-12 px-6 py-3 text-base",
        sm: "min-h-11 px-4 py-2 text-sm",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
