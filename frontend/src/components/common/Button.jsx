import { forwardRef } from "react";

const Button = forwardRef(({ className, variant = "primary", children, ...props }, ref) => {
  const base =
    "inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-sm border-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-signal text-paper hover:bg-green-600 focus-visible:ring-signal",
    secondary: "bg-dim text-paper hover:bg-gray-700 focus-visible:ring-mute",
    danger: "bg-alert text-paper hover:bg-red-600 focus-visible:ring-alert",
    ghost: "text-paper hover:bg-gray-700 focus-visible:ring-mute",
  };
  return (
    <button ref={ref} className={`${base} ${variants[variant]} ${className || ""}`} {...props}>
      {children}
    </button>
  );
});

Button.displayName = "Button";

export default Button;
