import clsx from "clsx";
import { LabelHTMLAttributes } from "react";
type Props = LabelHTMLAttributes<HTMLLabelElement> & { isInvalid?: boolean };
export default function Label({
  children,
  className,
  isInvalid = false,
  ...props
}: Props) {
  return (
    <label
      {...props}
      className={clsx("ui-label", isInvalid && "ui-label-invalid", className)}
    >
      {children}
    </label>
  );
}
