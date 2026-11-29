import clsx from "clsx";
import { TextareaHTMLAttributes } from "react";
export default function TextArea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={clsx("ui-input min-h-32 resize-y", className)}
    />
  );
}
