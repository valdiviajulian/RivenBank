"use client";
import clsx from "clsx";
import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
type Props = InputHTMLAttributes<HTMLInputElement> & { isInvalid?: boolean };
export default function Input({
  className,
  isInvalid = false,
  type,
  ...props
}: Props) {
  const [revealed, setRevealed] = useState(false);
  const input = (
    <input
      {...props}
      type={type === "password" && revealed ? "text" : type}
      aria-invalid={isInvalid}
      className={clsx(
        "ui-input",
        type === "password" && "password-input",
        className,
      )}
    />
  );
  if (type !== "password") return input;
  return (
    <div className="password-field">
      {input}
      <button
        type="button"
        className="password-toggle"
        aria-label={revealed ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={revealed}
        aria-controls={props.id}
        onClick={() => setRevealed(!revealed)}
      >
        {revealed ? (
          <EyeOff size={18} aria-hidden="true" />
        ) : (
          <Eye size={18} aria-hidden="true" />
        )}
        <span>{revealed ? "Ocultar" : "Mostrar"}</span>
      </button>
    </div>
  );
}
