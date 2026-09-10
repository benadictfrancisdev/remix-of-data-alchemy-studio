import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:translate-y-px",
  {
    variants: {
      variant: {
        default: "rounded-md bg-primary text-primary-foreground hover:bg-primary/90 shadow-button",
        destructive: "rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "rounded-md border border-border bg-transparent hover:bg-secondary hover:text-secondary-foreground hover:border-accent-cool/40",
        secondary: "rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "rounded-md hover:bg-secondary hover:text-secondary-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        hero: "rounded-md bg-primary text-primary-foreground font-semibold hover:bg-primary/90 shadow-button",
        glass: "rounded-md border border-border bg-card/80 text-foreground hover:bg-secondary hover:border-accent-cool/40",
        accent: "rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-button",
        glow: "rounded-md bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 hover:border-primary/50",
        // ASTERU variants — 10px radius
        plasma: "rounded-md bg-accent text-accent-foreground font-semibold hover:bg-accent/90",
        forge: "rounded-md bg-primary text-primary-foreground font-semibold hover:bg-primary/90",
        ion: "rounded-md border border-accent-cool/35 bg-transparent text-accent hover:bg-accent/10",
        "ghost-sf": "rounded-md border border-border bg-secondary/40 text-foreground hover:bg-secondary",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-3.5",
        lg: "h-12 px-8 text-base",
        xl: "h-14 px-10 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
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
  ({ className, variant, size, asChild = false, style, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        style={style}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };