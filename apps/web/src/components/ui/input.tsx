import * as React from "react";

import { fieldControl } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    // Phone numbers and emails read left to right in both languages.
    const isLtrValue = type === "tel" || type === "email";
    return (
      <input
        type={type}
        dir={isLtrValue ? "ltr" : undefined}
        className={cn(
          fieldControl,
          "flex h-11 px-3 py-1 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground",
          isLtrValue && "rtl:text-right",
          // Keeps the groups of a number typed in Arabic digits in order.
          type === "tel" && "[unicode-bidi:bidi-override]",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
