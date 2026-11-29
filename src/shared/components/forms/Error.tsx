import { ReactNode } from "react";
export default function Error({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="ui-error">
      {children}
    </p>
  );
}
