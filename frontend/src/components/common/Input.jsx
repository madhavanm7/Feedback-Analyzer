import { forwardRef } from "react";

const Input = forwardRef(({ className, label, error, ...props }, ref) => {
  return (
    <div className="mb-4">
      {label && <label className="block text-sm font-semibold text-paper mb-1">{label}</label>}
      <input
        ref={ref}
        className={`block w-full px-3 py-2 text-sm text-paper bg-dim border rounded-sm transition-colors duration-150 ${
          error
            ? "border-alert focus-visible:border-alert focus-visible:ring-1 focus-visible:ring-alert"
            : "border-mute focus-visible:border-signal focus-visible:ring-1 focus-visible:ring-signal"
        } ${className || ""}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-alert">{error}</p>}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
