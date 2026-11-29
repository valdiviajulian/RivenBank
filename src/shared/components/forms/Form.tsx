import clsx from "clsx";
import { FormHTMLAttributes } from "react";
export default function Form({
  className,
  children,
  ...props
}: FormHTMLAttributes<HTMLFormElement>) {
  return (
    <form {...props} className={clsx("ui-form", className)}>
      {children}
    </form>
  );
}
