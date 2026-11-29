import clsx from "clsx";
import { InputHTMLAttributes } from "react";
export default function Submit({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      type="submit"
      className={clsx("button ui-submit", className)}
    />
  );
}
