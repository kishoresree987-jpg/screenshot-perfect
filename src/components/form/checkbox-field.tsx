import { Check } from "lucide-react";
import { forwardRef, type ComponentProps } from "react";

interface CheckboxFieldProps extends Omit<ComponentProps<"input">, "type" | "id"> {
  id: string;
  label: string;
}

/** Native checkbox with its label, styled to the design system. */
export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(
  ({ id, label, ...inputProps }, ref) => (
    <div className="flex items-center gap-3">
      <span className="relative grid size-5 shrink-0 place-content-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-[6px] border border-input bg-card transition-colors checked:border-primary checked:bg-primary hover:border-primary/60 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/20"
          {...inputProps}
        />
        <Check
          className="pointer-events-none relative size-3.5 text-primary-foreground opacity-0 peer-checked:opacity-100"
          strokeWidth={3}
          aria-hidden="true"
        />
      </span>
      <label htmlFor={id} className="cursor-pointer text-sm text-foreground">
        {label}
      </label>
    </div>
  ),
);
CheckboxField.displayName = "CheckboxField";
